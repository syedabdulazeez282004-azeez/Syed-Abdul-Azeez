export type BookingType = 'flight' | 'hotel' | 'train' | 'bus' | 'cab';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phoneNumber?: string;
  photoURL?: string;
  role: 'user' | 'admin';
  createdAt: string;
  preferences?: {
    currency: string;
    language: string;
  };
}

export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  availableSeats: number;
  class: 'Economy' | 'Business';
  stops: number;
  refundable: boolean;
}

export interface Train {
  id: string;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  classes: {
    type: string;
    price: number;
    availability: string;
  }[];
}

export interface Bus {
  id: string;
  operator: string;
  busType: 'AC' | 'Non-AC';
  seatType: 'Seater' | 'Sleeper';
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  rating: number;
  amenities: string[];
  boardingPoints: string[];
  droppingPoints: string[];
  singleSeatAvailable: boolean;
  isPrimo?: boolean;
}

export interface Cab {
  id: string;
  operator: string;
  type: 'Sedan' | 'SUV' | 'Luxury' | 'Hatchback';
  pricePerKm: number;
  basePrice: number;
  rating: number;
  capacity: number;
  features: string[];
  image: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  rating: number;
  pricePerNight: number;
  amenities: string[];
  images: { type: string; url: string }[];
  description: string;
  rooms: {
    type: string;
    price: number;
    capacity: number;
    bedType: string;
    images: string[];
  }[];
}

export interface Booking {
  id: string;
  userId: string;
  type: BookingType;
  status: BookingStatus;
  totalAmount: number;
  currency: string;
  bookingDate: string;
  details: any;
  pnr?: string;
  travelers: { name: string; age: number; gender: string; seatNumber?: string }[];
  seatNumber?: string;
  mealPreference?: string;
}

export interface MultiCitySegment {
  from: string;
  to: string;
  date: string;
}

export interface SearchParams {
  type: BookingType;
  tripType?: 'one_way' | 'round_trip' | 'multi_city';
  origin?: string;
  destination?: string;
  date?: string; // Check-in date for hotels, pickup date for cabs
  returnDate?: string;
  multiCitySegments?: MultiCitySegment[];
  checkOutDate?: string;
  rooms?: number;
  adults?: number;
  children?: number;
  infants?: number;
  travelClass?: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  guests?: number;
  pickupTime?: string;
}
