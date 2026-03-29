/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut, 
  signInAnonymously,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';

import { auth, db } from './firebase';
import { BookingType, Flight, Hotel, Train as TrainType, Bus as BusType, Cab as CabType, Booking, SearchParams, UserProfile } from './types';
import { getTravelRecommendations } from './services/geminiService';
import { TRAINS, BUSES } from './constants';

// Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SearchResults } from './components/SearchResults';
import { BookingHistory } from './components/BookingHistory';
import { Recommendations } from './components/Recommendations';
import { Notification } from './components/Notification';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';

// New Screens (Simplified for now, will expand)
import { BookingFlow } from './components/BookingFlow';
import { LoginModal } from './components/LoginModal';
import { DemoLoginPage } from './components/DemoLoginPage';

// Mock Data Generators
const generateMockFlights = (origin: string, destination: string): Flight[] => {
  const airlines = ['IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'Akasa Air'];
  return Array.from({ length: 5 }, (_, i) => ({
    id: `f-${i}`,
    airline: airlines[i % airlines.length],
    flightNumber: `${airlines[i % airlines.length].substring(0, 2)}${100 + i}`,
    origin,
    destination,
    departureTime: new Date(Date.now() + (i + 1) * 3600000).toISOString(),
    arrivalTime: new Date(Date.now() + (i + 3) * 3600000).toISOString(),
    price: 4500 + Math.floor(Math.random() * 5000),
    availableSeats: 10 + Math.floor(Math.random() * 50),
    class: 'Economy',
    stops: i % 2,
    refundable: i % 3 !== 0,
  }));
};

const generateMockHotels = (location: string): Hotel[] => {
  const hotelNames = ['The Grand Palace', 'Ocean View Resort', 'Mountain Retreat', 'City Hub Hotel', 'Heritage Inn'];
  return Array.from({ length: 5 }, (_, i) => ({
    id: `h-${i}`,
    name: `${hotelNames[i % hotelNames.length]} ${location}`,
    location,
    rating: 3 + Math.random() * 2,
    pricePerNight: 2500 + Math.floor(Math.random() * 10000),
    amenities: ['Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Bar', 'Spa', 'Parking', 'Room Service'].slice(0, 3 + Math.floor(Math.random() * 5)),
    images: [
      { type: 'Exterior', url: `https://picsum.photos/seed/hotel${i}-ext/800/600` },
      { type: 'Room', url: `https://picsum.photos/seed/hotel${i}-room/800/600` }
    ],
    description: "A luxurious stay with world-class amenities and breathtaking views.",
    rooms: [
      { type: 'Deluxe Room', price: 3500, capacity: 2, bedType: 'King', images: [`https://picsum.photos/seed/hotel${i}-deluxe/800/600`] },
      { type: 'Suite', price: 7500, capacity: 3, bedType: 'Super King', images: [`https://picsum.photos/seed/hotel${i}-suite/800/600`] }
    ]
  }));
};

const generateMockTrains = (origin: string, destination: string): TrainType[] => {
  const trainNames = ['Express Train', 'Rajdhani Express', 'Shatabdi Express', 'Duronto Express', 'Tejas Express'];
  return Array.from({ length: 5 }, (_, i) => ({
    id: i === 0 ? 'TR001' : `t-${i}`,
    name: i === 0 ? 'Express Train' : trainNames[i % trainNames.length],
    number: i === 0 ? '12345' : `${10000 + Math.floor(Math.random() * 90000)}`,
    origin,
    destination,
    departureTime: new Date(Date.now() + (i + 1) * 3600000).toISOString(),
    arrivalTime: new Date(Date.now() + (i + 12) * 3600000).toISOString(),
    duration: i === 0 ? '12h' : `${10 + i}h 00m`,
    classes: [
      { type: 'SL', price: i === 0 ? 850 : 500 + i * 100, availability: 'Available' },
      { type: '3A', price: 1500 + i * 300, availability: 'Available 12' },
      { type: '2A', price: 2500 + i * 400, availability: 'Available 45' },
    ]
  }));
};

const generateMockBuses = (origin: string, destination: string): BusType[] => {
  const operators = ['VRL Travels', 'SRS Travels', 'Zingbus', 'IntrCity SmartBus', 'Orange Travels'];
  const busTypes: ('AC' | 'Non-AC')[] = ['AC', 'Non-AC'];
  const seatTypes: ('Seater' | 'Sleeper')[] = ['Seater', 'Sleeper'];
  const allAmenities = ["Water Bottle", "Blankets", "Charging Point", "Reading Light", "Bed Sheet", "Pillow", "CCTV", "WiFi", "Waiting Lounge"];
  
  // Dynamic points based on origin and destination
  const originPoints = [
    `${origin} ISBT`,
    `${origin} Main Stand`,
    `${origin} Bypass`,
    `${origin} City Center`,
    `${origin} Railway Station`,
    `${origin} Airport Road`
  ];
  
  const destPoints = [
    `${destination} Bus Stand`,
    `${destination} Central`,
    `${destination} Bypass`,
    `${destination} Mall Road`,
    `${destination} Junction`,
    `${destination} High Street`
  ];

  return Array.from({ length: 15 }, (_, i) => {
    const busType = busTypes[i % 2];
    const seatType = seatTypes[Math.floor(i / 2) % 2];
    const depTime = new Date(Date.now() + (i + 1) * 3600000);
    const arrTime = new Date(depTime.getTime() + (6 + (i % 4)) * 3600000);

    return {
      id: `b-${i}`,
      operator: operators[i % operators.length],
      busType,
      seatType,
      origin,
      destination,
      departureTime: depTime.toISOString(),
      arrivalTime: arrTime.toISOString(),
      duration: `${6 + (i % 4)}h`,
      price: 800 + (i * 100),
      availableSeats: 5 + Math.floor(Math.random() * 30),
      rating: 3.5 + Math.random() * 1.5,
      amenities: allAmenities.slice(0, 3 + Math.floor(Math.random() * 6)),
      boardingPoints: originPoints.slice(0, 2 + Math.floor(Math.random() * 3)),
      droppingPoints: destPoints.slice(0, 2 + Math.floor(Math.random() * 3)),
      singleSeatAvailable: Math.random() > 0.5,
      isPrimo: i % 5 === 0
    };
  });
};

const generateMockCabs = (origin: string, destination: string): CabType[] => {
  const operators = ['Uber', 'Ola', 'Meru', 'Savaari', 'MakeMyTrip Cabs'];
  const types: ('Sedan' | 'SUV' | 'Luxury' | 'Hatchback')[] = ['Sedan', 'SUV', 'Luxury', 'Hatchback'];
  return Array.from({ length: 5 }, (_, i) => ({
    id: `c-${i}`,
    operator: operators[i % operators.length],
    type: types[i % types.length],
    pricePerKm: 12 + i * 2,
    basePrice: 500 + i * 100,
    rating: 4.0 + Math.random(),
    capacity: types[i % types.length] === 'SUV' ? 6 : 4,
    features: ['AC', 'Music System', 'GPS', 'Clean Interior'].slice(0, 2 + Math.floor(Math.random() * 3)),
    image: `https://picsum.photos/seed/cab${i}/400/300`
  }));
};

type AppScreen = 'home' | 'bookings' | 'offers' | 'profile' | 'booking-flow';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [demoUser, setDemoUser] = useState<{ id: string; name: string; email: string; isLoggedIn: boolean } | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<BookingType>('flight');
  const [searchParams, setSearchParams] = useState<SearchParams>({ type: 'flight' });
  const [searchResults, setSearchResults] = useState<{ 
    flights: Flight[], 
    returnFlights: Flight[],
    multiCityFlights?: Flight[][],
    hotels: Hotel[], 
    trains: TrainType[], 
    buses: BusType[], 
    cabs: CabType[] 
  }>({ flights: [], returnFlights: [], hotels: [], trains: [], buses: [], cabs: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [showBookings, setShowBookings] = useState(false);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [selectedItem, setSelectedItem] = useState<Flight | Hotel | TrainType | BusType | CabType | null>(null);
  const [selectedReturnItem, setSelectedReturnItem] = useState<Flight | null>(null);
  const [selectedMultiCityItems, setSelectedMultiCityItems] = useState<Flight[] | null>(null);
  const [showDemoLogin, setShowDemoLogin] = useState(false);

  // Check for demo user on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('gotravel_demo_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setDemoUser(parsed);
        setProfile({
          uid: parsed.id,
          displayName: parsed.name,
          email: parsed.email,
          role: 'user',
          createdAt: new Date().toISOString(),
          photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${parsed.name}`
        });
      } catch (e) {
        localStorage.removeItem('gotravel_demo_user');
      }
    } else {
      // If no stored user, show demo login initially
      setShowDemoLogin(true);
    }
  }, []);

  // Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Traveler',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || '',
            role: 'user',
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
    });
    return unsubscribe;
  }, []);

  // Redirect to booking flow after login if an item was selected
  useEffect(() => {
    if (user && selectedItem && activeScreen === 'home') {
      setActiveScreen('booking-flow');
    }
  }, [user, selectedItem, activeScreen]);

  // Bookings Listener
  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'bookings'), where('userId', '==', user.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const bks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        setBookings(bks.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()));
      });
      return unsubscribe;
    } else if (demoUser || isGuest) {
      const storedBookings = localStorage.getItem(`gotravel_bookings_${profile?.uid}`);
      if (storedBookings) {
        try {
          setBookings(JSON.parse(storedBookings));
        } catch (e) {
          setBookings([]);
        }
      } else {
        setBookings([]);
      }
    } else {
      setBookings([]);
    }
  }, [user, demoUser, isGuest, profile?.uid]);

  // Initial Recommendations
  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const recs = await getTravelRecommendations("Beach destinations, luxury hotels, budget flights");
        setRecommendations(recs);
      } catch (error) {
        console.error("Failed to fetch recommendations", error);
      }
    };
    fetchRecs();
  }, []);

  const handleLogin = async (method: 'google' | 'anonymous' = 'google') => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      if (method === 'google') {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } else {
        await signInAnonymously(auth);
      }
      setShowLoginModal(false);
      setNotification({ message: "Successfully logged in!", type: 'success' });
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        setNotification({ message: "Popup blocked! Please allow popups.", type: 'error' });
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Ignore user cancellation
      } else if (error.code === 'auth/admin-restricted-operation') {
        setNotification({ 
          message: "Guest login is not enabled. Please use Google login or enable Anonymous Auth in Firebase Console.", 
          type: 'error' 
        });
      } else {
        setNotification({ message: "Login failed. Please try again.", type: 'error' });
      }
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (user) {
      await signOut(auth);
    }
    setDemoUser(null);
    setIsGuest(false);
    setProfile(null);
    localStorage.removeItem('gotravel_demo_user');
    setShowProfile(false);
    setShowBookings(false);
    setActiveScreen('home');
    setShowDemoLogin(true);
  };

  const handleDemoLogin = (user: { id: string; name: string; email: string; isLoggedIn: boolean }) => {
    setDemoUser(user);
    setProfile({
      uid: user.id,
      displayName: user.name,
      email: user.email,
      role: 'user',
      createdAt: new Date().toISOString(),
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`
    });
    setShowDemoLogin(false);
    setNotification({ message: "Welcome back, Demo User!", type: 'success' });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSkipLogin = () => {
    setIsGuest(true);
    setProfile({
      uid: 'guest-' + Math.random().toString(36).substring(2, 7),
      displayName: 'Guest User',
      email: 'guest@gotravel.com',
      role: 'user',
      createdAt: new Date().toISOString(),
    });
    setShowDemoLogin(false);
    setNotification({ message: "Exploring as Guest", type: 'success' });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSearch = async () => {
    if ((activeTab === 'flight' || activeTab === 'train' || activeTab === 'bus' || activeTab === 'cab') && (!searchParams.origin || !searchParams.destination)) {
      setNotification({ message: "Please select origin and destination", type: 'error' });
      return;
    }
    if (activeTab === 'hotel') {
      if (!searchParams.destination) {
        setNotification({ message: "Please select a destination", type: 'error' });
        return;
      }
      if (!searchParams.date || !searchParams.checkOutDate) {
        setNotification({ message: "Please select check-in and check-out dates", type: 'error' });
        return;
      }
      if (new Date(searchParams.checkOutDate) <= new Date(searchParams.date)) {
        setNotification({ message: "Check-out date must be after check-in date", type: 'error' });
        return;
      }
      if ((searchParams.adults || 1) < 1) {
        setNotification({ message: "At least 1 adult is required", type: 'error' });
        return;
      }
    }

    setIsSearching(true);
    setHasSearched(true);
    await new Promise(r => setTimeout(r, 1000));

    if (activeTab === 'flight') {
      if (searchParams.tripType === 'multi_city' && searchParams.multiCitySegments) {
        const multiCityFlights = searchParams.multiCitySegments.map(seg => 
          generateMockFlights(seg.from, seg.to)
        );
        setSearchResults({ 
          flights: [], 
          returnFlights: [],
          multiCityFlights,
          hotels: [], 
          trains: [], 
          buses: [], 
          cabs: [] 
        });
      } else {
        const flights = generateMockFlights(searchParams.origin!, searchParams.destination!);
        const returnFlights = searchParams.returnDate ? generateMockFlights(searchParams.destination!, searchParams.origin!) : [];
        setSearchResults({ 
          flights, 
          returnFlights,
          hotels: [], 
          trains: [], 
          buses: [], 
          cabs: [] 
        });
      }
    } else if (activeTab === 'hotel') {
      setSearchResults({ flights: [], returnFlights: [], hotels: generateMockHotels(searchParams.destination!), trains: [], buses: [], cabs: [] });
    } else if (activeTab === 'train') {
      const filteredTrains = TRAINS.filter(t => t.origin === searchParams.origin && t.destination === searchParams.destination);
      setSearchResults({ 
        flights: [], 
        returnFlights: [],
        hotels: [], 
        trains: filteredTrains.length > 0 ? filteredTrains : generateMockTrains(searchParams.origin!, searchParams.destination!), 
        buses: [],
        cabs: []
      });
    } else if (activeTab === 'bus') {
      const filteredBuses = BUSES.filter(b => b.origin === searchParams.origin && b.destination === searchParams.destination);
      setSearchResults({ 
        flights: [], 
        returnFlights: [],
        hotels: [], 
        trains: [], 
        buses: filteredBuses.length > 0 ? filteredBuses : generateMockBuses(searchParams.origin!, searchParams.destination!),
        cabs: []
      });
    } else if (activeTab === 'cab') {
      setSearchResults({
        flights: [],
        returnFlights: [],
        hotels: [],
        trains: [],
        buses: [],
        cabs: generateMockCabs(searchParams.origin!, searchParams.destination!)
      });
    }
    setIsSearching(false);
  };

  const handleSelectItem = (item: Flight | Hotel | TrainType | BusType | CabType, returnFlight?: Flight, multiCityFlights?: Flight[]) => {
    if (!user && !demoUser && !isGuest) {
      setSelectedItem(item);
      setSelectedReturnItem(returnFlight || null);
      setSelectedMultiCityItems(multiCityFlights || null);
      setShowDemoLogin(true);
      setNotification({ message: "Please login to continue booking", type: 'error' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }
    setSelectedItem(item);
    setSelectedReturnItem(returnFlight || null);
    setSelectedMultiCityItems(multiCityFlights || null);
    setActiveScreen('booking-flow');
  };

  const handleBookingComplete = async (bookingData: Partial<Booking>) => {
    try {
      if (demoUser || isGuest) {
        const newBooking = {
          ...bookingData,
          id: 'bk-' + Math.random().toString(36).substring(2, 9),
        } as Booking;
        
        const currentBookings = [...bookings, newBooking].sort((a, b) => 
          new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
        );
        
        setBookings(currentBookings);
        localStorage.setItem(`gotravel_bookings_${profile?.uid}`, JSON.stringify(currentBookings));
        
        setNotification({ message: "Demo Booking successful!", type: 'success' });
        setTimeout(() => setNotification(null), 3000);
        setActiveScreen('bookings');
        setSearchResults({ flights: [], returnFlights: [], hotels: [], trains: [], buses: [], cabs: [] });
        setSelectedItem(null);
        return;
      }
      await addDoc(collection(db, 'bookings'), bookingData);
      setNotification({ message: "Booking successful!", type: 'success' });
      setTimeout(() => setNotification(null), 3000);
      setActiveScreen('bookings');
      setSearchResults({ flights: [], returnFlights: [], hotels: [], trains: [], buses: [], cabs: [] });
      setSelectedItem(null);
    } catch (error) {
      setNotification({ message: "Booking failed", type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-slate-900">
      <Navbar 
        user={profile}
        bookingsCount={bookings.length}
        showProfile={showProfile}
        setShowProfile={setShowProfile}
        showBookings={showBookings}
        setShowBookings={(show) => { setShowBookings(show); if(show) setActiveScreen('bookings'); else setActiveScreen('home'); }}
        onLogin={() => setShowDemoLogin(true)}
        onLogout={handleLogout}
        onHome={() => { 
          setActiveScreen('home'); 
          setShowBookings(false); 
          setShowProfile(false); 
          setSearchResults({ flights: [], returnFlights: [], hotels: [], trains: [], buses: [], cabs: [] }); 
          setSearchParams({ type: 'flight', tripType: 'multi_city', multiCitySegments: [
            { from: 'Delhi (DEL)', to: 'Mumbai (BOM)', date: new Date().toISOString() },
            { from: 'Mumbai (BOM)', to: 'Bangalore (BLR)', date: new Date(Date.now() + 86400000).toISOString() }
          ]});
        }}
        isLoggingIn={isLoggingIn}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {activeScreen === 'home' && (
            <div key="home">
              <Hero 
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                onSearch={handleSearch}
                isSearching={isSearching}
                user={user || (demoUser as any)}
                onLogin={() => setShowDemoLogin(true)}
              />

              {hasSearched ? (
                <SearchResults 
                  activeTab={activeTab}
                  results={searchResults}
                  searchParams={searchParams}
                  onBook={handleSelectItem}
                  onClear={() => {
                    setSearchResults({ flights: [], returnFlights: [], hotels: [], trains: [], buses: [], cabs: [] });
                    setHasSearched(false);
                  }}
                  onRetry={handleSearch}
                  isSearching={isSearching}
                />
              ) : (
                <Recommendations recommendations={recommendations} />
              )}
            </div>
          )}

          {activeScreen === 'bookings' && (
            <BookingHistory 
              key="bookings"
              bookings={bookings}
              onBack={() => setActiveScreen('home')}
            />
          )}

          {activeScreen === 'booking-flow' && selectedItem && (
            <BookingFlow 
              key="booking-flow"
              item={selectedItem}
              returnItem={selectedReturnItem}
              multiCityFlights={selectedMultiCityItems}
              user={(user || profile) as any}
              searchParams={searchParams}
              onComplete={handleBookingComplete}
              onCancel={() => setActiveScreen('home')}
            />
          )}
        </AnimatePresence>
      </main>

      <BottomNav activeScreen={activeScreen === 'booking-flow' ? 'home' : activeScreen as any} setActiveScreen={setActiveScreen as any} />
      
      {showDemoLogin && (
        <DemoLoginPage 
          onLogin={handleDemoLogin}
          onSkip={handleSkipLogin}
        />
      )}

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
        onLogin={handleLogin} 
        isLoggingIn={isLoggingIn} 
      />
      <Notification notification={notification} />
      <Footer />
    </div>
  );
}
