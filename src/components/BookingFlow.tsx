import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Plane, 
  Hotel as HotelIcon, 
  Train as TrainIcon,
  Bus as BusIcon,
  Car as CabIcon,
  MapPin, 
  Calendar, 
  Users, 
  Star, 
  CreditCard, 
  CheckCircle2, 
  ShieldCheck,
  ChevronRight,
  Plus,
  Circle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeFormat } from '../lib/utils';
import { User as FirebaseUser } from 'firebase/auth';
import { Flight, Hotel, Train as TrainType, Bus as BusType, Cab as CabType, Booking, BookingType, SearchParams } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BookingFlowProps {
  item: Flight | Hotel | TrainType | BusType | CabType;
  returnItem?: Flight | null;
  multiCityFlights?: Flight[] | null;
  user: FirebaseUser;
  searchParams?: SearchParams;
  onComplete: (booking: Partial<Booking>) => void;
  onCancel: () => void;
}

type FlowStep = 'details' | 'travelers' | 'seats' | 'payment' | 'confirmation';

export const BookingFlow: React.FC<BookingFlowProps> = ({ item, returnItem, multiCityFlights, user, searchParams, onComplete, onCancel }) => {
  const [step, setStep] = useState<FlowStep>('details');
  const [travelers, setTravelers] = useState(() => {
    const count = searchParams?.type === 'hotel' 
      ? (searchParams.adults || 1) + (searchParams.children || 0)
      : 1;
    return Array.from({ length: count }, () => ({ name: user?.displayName || '', age: '', gender: 'male', seat: '' }));
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [activeTravelerIndex, setActiveTravelerIndex] = useState(0);
  
  const isFlight = 'airline' in item;
  const isHotel = 'rooms' in item;
  const isTrain = 'classes' in item;
  const isBus = 'operator' in item && 'availableSeats' in item;
  const isCab = 'operator' in item && 'pricePerKm' in item;

  const getNights = () => {
    if (!isHotel || !searchParams?.date || !searchParams?.checkOutDate) return 1;
    const start = new Date(searchParams.date);
    const end = new Date(searchParams.checkOutDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getPrice = () => {
    let basePrice = 0;
    if (isFlight) {
      if (multiCityFlights && multiCityFlights.length > 0) {
        basePrice = multiCityFlights.reduce((sum, f) => sum + f.price, 0);
      } else {
        basePrice = (item as Flight).price + (returnItem ? returnItem.price : 0);
      }
    }
    else if (isHotel) {
      basePrice = selectedRoom ? selectedRoom.price : (item as Hotel).pricePerNight;
      const nights = getNights();
      const rooms = searchParams?.rooms || 1;
      return basePrice * nights * rooms;
    }
    else if (isTrain) basePrice = (item as TrainType).classes[0].price;
    else if (isBus) basePrice = (item as BusType).price;
    else if (isCab) basePrice = (item as CabType).basePrice;
    
    return basePrice * (isCab ? 1 : travelers.length);
  };

  const getType = (): BookingType => {
    if (isFlight) return 'flight';
    if (isHotel) return 'hotel';
    if (isTrain) return 'train';
    if (isBus) return 'bus';
    if (isCab) return 'cab';
    return 'flight';
  };

  const handleNext = () => {
    if (step === 'details') {
      if (isHotel && !selectedRoom) {
        setSelectedRoom((item as Hotel).rooms[0]);
      }
      setStep('travelers');
    }
    else if (step === 'travelers') {
      if (isFlight || isBus || isTrain) {
        setStep('seats');
      } else {
        setStep('payment');
      }
    }
    else if (step === 'seats') setStep('payment');
    else if (step === 'payment') {
      const bookingData: Partial<Booking> = {
        userId: user?.uid || 'guest',
        type: getType(),
        status: 'confirmed',
        totalAmount: getPrice(),
        currency: 'INR',
        bookingDate: new Date().toISOString(),
        details: { ...item, selectedRoom, multiCityFlights },
        pnr: Math.random().toString(36).substring(2, 8).toUpperCase(),
        travelers: travelers.map(t => ({ 
          name: t.name, 
          age: parseInt(t.age) || 0, 
          gender: t.gender,
          seatNumber: t.seat || undefined
        })),
        seatNumber: travelers[0].seat || undefined,
      };
      onComplete(bookingData);
    }
  };

  const handleBack = () => {
    if (step === 'details') onCancel();
    else if (step === 'travelers') setStep('details');
    else if (step === 'seats') setStep('travelers');
    else if (step === 'payment') {
      if (isFlight || isBus || isTrain) {
        setStep('seats');
      } else {
        setStep('travelers');
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={handleBack} className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-semibold">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        <div className="flex items-center gap-2">
          {['details', 'travelers', 'payment'].map((s, i) => (
            <React.Fragment key={s}>
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                step === s ? "bg-primary text-white scale-110 shadow-lg shadow-orange-100" : 
                (i < ['details', 'travelers', 'payment'].indexOf(step) ? "bg-green-500 text-white" : "bg-slate-200 text-slate-500")
              )}>
                {i < ['details', 'travelers', 'payment'].indexOf(step) ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              {i < 2 && <div className="w-8 h-[2px] bg-slate-200" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {step === 'details' && (
              <motion.div 
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                  {isFlight ? (
                    <div className="p-6">
                      {multiCityFlights && multiCityFlights.length > 0 ? (
                        <div className="space-y-8">
                          {multiCityFlights.map((flight, idx) => (
                            <div key={flight.id} className={cn("space-y-4", idx > 0 && "pt-8 border-t border-slate-100")}>
                              <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                                <Plane className="w-4 h-4" /> Flight {idx + 1}
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                                  <Plane className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                  <h2 className="text-2xl font-bold">{flight.airline}</h2>
                                  <p className="text-slate-500">{flight.flightNumber} • Economy</p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                                <div className="text-center">
                                  <p className="text-3xl font-bold">{safeFormat(flight.departureTime, 'HH:mm')}</p>
                                  <p className="text-sm font-bold text-slate-400">{flight.origin}</p>
                                </div>
                                <div className="flex flex-col items-center gap-1 flex-1 px-8">
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">2h 30m</p>
                                  <div className="w-full h-[2px] bg-slate-200 relative">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Non-stop</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-3xl font-bold">{safeFormat(flight.arrivalTime, 'HH:mm')}</p>
                                  <p className="text-sm font-bold text-slate-400">{flight.destination}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-8">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                              <Plane className="w-4 h-4" /> Departure Flight
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                                <Plane className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <h2 className="text-2xl font-bold">{(item as Flight).airline}</h2>
                                <p className="text-slate-500">{(item as Flight).flightNumber} • Economy</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                              <div className="text-center">
                                <p className="text-3xl font-bold">{safeFormat((item as Flight).departureTime, 'HH:mm')}</p>
                                <p className="text-sm font-bold text-slate-400">{(item as Flight).origin}</p>
                              </div>
                              <div className="flex flex-col items-center gap-1 flex-1 px-8">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">2h 30m</p>
                                <div className="w-full h-[2px] bg-slate-200 relative">
                                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Non-stop</p>
                              </div>
                              <div className="text-center">
                                <p className="text-3xl font-bold">{safeFormat((item as Flight).arrivalTime, 'HH:mm')}</p>
                                <p className="text-sm font-bold text-slate-400">{(item as Flight).destination}</p>
                              </div>
                            </div>
                          </div>

                          {returnItem && (
                            <div className="space-y-4 pt-8 border-t border-slate-100">
                              <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                                <Plane className="w-4 h-4 rotate-180" /> Return Flight
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                                  <Plane className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                  <h2 className="text-2xl font-bold">{returnItem.airline}</h2>
                                  <p className="text-slate-500">{returnItem.flightNumber} • Economy</p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                                <div className="text-center">
                                  <p className="text-3xl font-bold">{safeFormat(returnItem.departureTime, 'HH:mm')}</p>
                                  <p className="text-sm font-bold text-slate-400">{returnItem.origin}</p>
                                </div>
                                <div className="flex flex-col items-center gap-1 flex-1 px-8">
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">2h 30m</p>
                                  <div className="w-full h-[2px] bg-slate-200 relative">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Non-stop</p>
                                </div>
                                <div className="text-center">
                                  <p className="text-3xl font-bold">{safeFormat(returnItem.arrivalTime, 'HH:mm')}</p>
                                  <p className="text-sm font-bold text-slate-400">{returnItem.destination}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : isHotel ? (
                    <div>
                      <div className="h-64 overflow-hidden">
                        <img src={(item as Hotel).images[0].url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-2xl font-bold">{(item as Hotel).name}</h2>
                          <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-bold">
                            <Star className="w-4 h-4 fill-current" /> {(item as Hotel).rating.toFixed(1)}
                          </div>
                        </div>
                        <p className="text-slate-500 flex items-center gap-1 mb-6">
                          <MapPin className="w-4 h-4" /> {(item as Hotel).location}
                        </p>

                        {searchParams?.date && searchParams?.checkOutDate && (
                          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl mb-6 border border-slate-100">
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Check-in</p>
                              <p className="font-bold">{safeFormat(searchParams.date, 'EEE, dd MMM yyyy')}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Check-out</p>
                              <p className="font-bold">{safeFormat(searchParams.checkOutDate, 'EEE, dd MMM yyyy')}</p>
                            </div>
                            <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between items-center">
                              <p className="text-xs text-slate-500">
                                {getNights()} Night{getNights() > 1 ? 's' : ''} • {searchParams.rooms || 1} Room{ (searchParams.rooms || 1) > 1 ? 's' : ''}
                              </p>
                              <p className="text-xs text-slate-500">
                                {searchParams.adults || 1} Adult{ (searchParams.adults || 1) > 1 ? 's' : ''} {searchParams.children ? `• ${searchParams.children} Child${searchParams.children > 1 ? 'ren' : ''}` : ''}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          {(item as Hotel).amenities.map(a => (
                            <div key={a} className="flex items-center gap-2 text-sm text-slate-600">
                              <CheckCircle2 className="w-4 h-4 text-green-500" /> {a}
                            </div>
                          ))}
                        </div>

                        <div className="space-y-4">
                          <h3 className="font-bold text-slate-900">Select Room Type</h3>
                          <div className="grid grid-cols-1 gap-3">
                            {(item as Hotel).rooms.map((room) => (
                              <button 
                                key={room.type}
                                onClick={() => setSelectedRoom(room)}
                                className={cn(
                                  "p-4 border rounded-2xl text-left transition-all",
                                  selectedRoom?.type === room.type ? "border-primary bg-orange-50" : "border-slate-100 hover:border-slate-200"
                                )}
                              >
                                <div className="flex justify-between items-center mb-1">
                                  <span className="font-bold">{room.type}</span>
                                  <span className="text-primary font-bold">₹{room.price}</span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                  <span>{room.bedType} Bed</span>
                                  <span>Up to {room.capacity} Guests</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : isTrain ? (
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                          <TrainIcon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">{(item as TrainType).name}</h2>
                          <p className="text-slate-500">#{(item as TrainType).number} • {(item as TrainType).classes[0].type}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                        <div className="text-center">
                          <p className="text-3xl font-bold">{safeFormat((item as TrainType).departureTime, 'HH:mm')}</p>
                          <p className="text-sm font-bold text-slate-400">{(item as TrainType).origin}</p>
                        </div>
                        <div className="flex flex-col items-center gap-1 flex-1 px-8">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{(item as TrainType).duration}</p>
                          <div className="w-full h-[2px] bg-slate-200 relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-3xl font-bold">{safeFormat((item as TrainType).arrivalTime, 'HH:mm')}</p>
                          <p className="text-sm font-bold text-slate-400">{(item as TrainType).destination}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                          <BusIcon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">{(item as BusType).operator}</h2>
                          <p className="text-slate-500">{(item as BusType).busType} {(item as BusType).seatType}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                        <div className="text-center">
                          <p className="text-3xl font-bold">{safeFormat((item as BusType).departureTime, 'HH:mm')}</p>
                          <p className="text-sm font-bold text-slate-400">{(item as BusType).origin}</p>
                        </div>
                        <div className="flex flex-col items-center gap-1 flex-1 px-8">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{(item as BusType).duration}</p>
                          <div className="w-full h-[2px] bg-slate-200 relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-3xl font-bold">{safeFormat((item as BusType).arrivalTime, 'HH:mm')}</p>
                          <p className="text-sm font-bold text-slate-400">{(item as BusType).destination}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Fare Rules & Cancellation</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                      <p className="text-xs font-bold text-orange-800 uppercase mb-1">Cancellation Policy</p>
                      <p className="text-sm text-orange-700">Cancellation charges of ₹1,500 per traveler apply if cancelled before 24 hours of departure. Non-refundable if cancelled within 24 hours.</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                      <p className="text-xs font-bold text-orange-800 uppercase mb-1">Rescheduling Policy</p>
                      <p className="text-sm text-orange-700">Rescheduling allowed with a fee of ₹1,000 plus fare difference. Must be done at least 12 hours before departure.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Important Information</h3>
                  <ul className="space-y-3 text-sm text-slate-500">
                    <li className="flex gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      Check-in starts 2 hours before departure.
                    </li>
                    <li className="flex gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      Carry a valid government-issued photo ID.
                    </li>
                    <li className="flex gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      Cancellation charges may apply as per airline policy.
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}

            {step === 'travelers' && (
              <motion.div 
                key="travelers"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h2 className="text-2xl font-bold mb-6">{isHotel ? 'Guest Details' : isCab ? 'Passenger Details' : 'Traveler Details'}</h2>
                  <div className="space-y-6">
                    {travelers.map((t, i) => (
                      <div key={i} className="p-6 bg-slate-50 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-slate-700">{isHotel ? 'Guest' : isCab ? 'Passenger' : 'Traveler'} {i + 1}</h3>
                          {i > 0 && !isHotel && (
                            <button 
                              onClick={() => setTravelers(travelers.filter((_, idx) => idx !== i))}
                              className="text-red-500 text-xs font-bold uppercase"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                            <input 
                              type="text" 
                              value={t.name}
                              onChange={(e) => {
                                const newT = [...travelers];
                                newT[i].name = e.target.value;
                                setTravelers(newT);
                              }}
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                              placeholder="As per ID"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase">Age</label>
                            <input 
                              type="number" 
                              value={t.age}
                              onChange={(e) => {
                                const newT = [...travelers];
                                newT[i].age = e.target.value;
                                setTravelers(newT);
                              }}
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                              placeholder="Years"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase">Gender</label>
                            <div className="flex gap-2">
                              {['male', 'female', 'other'].map((g) => (
                                <button
                                  key={g}
                                  onClick={() => {
                                    const newT = [...travelers];
                                    newT[i].gender = g;
                                    setTravelers(newT);
                                  }}
                                  className={cn(
                                    "flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all border-2",
                                    t.gender === g 
                                      ? "border-primary bg-orange-50 text-primary" 
                                      : "border-slate-100 text-slate-400 hover:border-slate-200"
                                  )}
                                >
                                  {g}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={() => setTravelers([...travelers, { name: '', age: '', gender: 'male', seat: '' }])}
                      className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5" /> Add Another Traveler
                    </button>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                      <input type="email" defaultValue={user?.email || ''} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none" disabled />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase">Phone Number</label>
                      <input type="tel" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" placeholder="+91" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'seats' && (
              <motion.div 
                key="seats"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h2 className="text-2xl font-bold mb-2">Select {isTrain ? 'Berths' : 'Seats'}</h2>
                  <p className="text-slate-500 text-sm mb-6">Choose preferred positions for all travelers</p>
                  
                  <div className="flex flex-wrap gap-2 mb-8">
                    {travelers.map((t, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveTravelerIndex(i)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-sm font-bold transition-all border-2 flex items-center gap-2",
                          activeTravelerIndex === i 
                            ? "border-primary bg-orange-50 text-primary" 
                            : "border-slate-100 text-slate-400 hover:border-slate-200"
                        )}
                      >
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          t.seat ? "bg-green-500" : "bg-slate-300"
                        )} />
                        {t.name || `Traveler ${i + 1}`}
                        {t.seat && <span className="ml-1 bg-primary text-white px-1.5 py-0.5 rounded text-[10px]">{t.seat}</span>}
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
                    <div className="max-w-md mx-auto">
                      {isFlight && (
                        <div className="w-full h-12 bg-slate-200 rounded-t-full mb-8 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Front / Cockpit</span>
                        </div>
                      )}

                      <div className={cn(
                        "grid gap-3",
                        isFlight ? "grid-cols-7" : isBus ? "grid-cols-5" : "grid-cols-4"
                      )}>
                        {isFlight ? (
                          <>
                            <div className="col-span-1"></div>
                            {['A', 'B', 'C', '', 'D', 'E', 'F'].map((col, i) => (
                              <div key={i} className="text-center text-[10px] font-bold text-slate-400">{col}</div>
                            ))}
                            {Array.from({ length: 8 }, (_, rowIdx) => (
                              <React.Fragment key={rowIdx}>
                                <div className="flex items-center justify-center text-[10px] font-bold text-slate-400">{rowIdx + 1}</div>
                                {['A', 'B', 'C', 'aisle', 'D', 'E', 'F'].map((col, colIdx) => {
                                  if (col === 'aisle') return <div key={colIdx} className="w-4"></div>;
                                  const seatNum = `${rowIdx + 1}${col}`;
                                  const isSelectedByCurrent = travelers[activeTravelerIndex].seat === seatNum;
                                  const isSelectedByOther = travelers.some((t, idx) => idx !== activeTravelerIndex && t.seat === seatNum);
                                  return (
                                    <button
                                      key={colIdx}
                                      disabled={isSelectedByOther}
                                      onClick={() => {
                                        const newT = [...travelers];
                                        if (newT[activeTravelerIndex].seat === seatNum) {
                                          newT[activeTravelerIndex].seat = '';
                                        } else {
                                          newT[activeTravelerIndex].seat = seatNum;
                                          if (activeTravelerIndex < travelers.length - 1) setActiveTravelerIndex(activeTravelerIndex + 1);
                                        }
                                        setTravelers(newT);
                                      }}
                                      className={cn(
                                        "aspect-square rounded-lg border-2 transition-all flex items-center justify-center text-[10px] font-bold",
                                        isSelectedByCurrent 
                                          ? "bg-primary border-primary text-white shadow-lg shadow-orange-100 scale-110" 
                                          : isSelectedByOther
                                            ? "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed"
                                            : "bg-white border-slate-200 text-slate-400 hover:border-primary hover:text-primary"
                                      )}
                                    >
                                      {isSelectedByCurrent ? <CheckCircle2 className="w-4 h-4" /> : seatNum}
                                    </button>
                                  );
                                })}
                              </React.Fragment>
                            ))}
                          </>
                        ) : isBus ? (
                          <div className="relative col-span-full">
                            {/* Front Indicator */}
                            <div className="flex items-center justify-between mb-4 px-4">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Front</span>
                              <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center text-slate-400" title="Driver">
                                <Circle className="w-6 h-6" />
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-5 gap-3">
                              {/* Column Labels */}
                              <div className="col-span-1"></div>
                              {['A', 'B', '', 'C', 'D'].map((col, i) => (
                                <div key={i} className="text-center text-[10px] font-bold text-slate-400">{col}</div>
                              ))}
                              
                              {/* Seat Rows */}
                              {Array.from({ length: 10 }, (_, rowIdx) => (
                                <React.Fragment key={rowIdx}>
                                  <div className="flex items-center justify-center text-[10px] font-bold text-slate-400">{rowIdx + 1}</div>
                                  {['A', 'B', 'aisle', 'C', 'D'].map((col, colIdx) => {
                                    if (col === 'aisle') return <div key={colIdx} className="w-4"></div>;
                                    const seatNum = `${rowIdx + 1}${col}`;
                                    const isSelectedByCurrent = travelers[activeTravelerIndex].seat === seatNum;
                                    const isSelectedByOther = travelers.some((t, idx) => idx !== activeTravelerIndex && t.seat === seatNum);
                                    
                                    // Goibibo colors:
                                    // Selected: Green (#1DBF73)
                                    // Available: White with border
                                    // Occupied: Gray
                                    return (
                                      <button
                                        key={colIdx}
                                        disabled={isSelectedByOther}
                                        onClick={() => {
                                          const newT = [...travelers];
                                          if (newT[activeTravelerIndex].seat === seatNum) {
                                            newT[activeTravelerIndex].seat = '';
                                          } else {
                                            newT[activeTravelerIndex].seat = seatNum;
                                            if (activeTravelerIndex < travelers.length - 1) setActiveTravelerIndex(activeTravelerIndex + 1);
                                          }
                                          setTravelers(newT);
                                        }}
                                        className={cn(
                                          "aspect-square rounded-md border-2 transition-all flex items-center justify-center text-[10px] font-bold relative",
                                          isSelectedByCurrent 
                                            ? "bg-[#1DBF73] border-[#1DBF73] text-white shadow-md scale-105" 
                                            : isSelectedByOther
                                              ? "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed"
                                              : "bg-white border-slate-300 text-slate-600 hover:border-[#1DBF73] hover:text-[#1DBF73]"
                                        )}
                                      >
                                        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-current opacity-20 rounded-full" />
                                        {isSelectedByCurrent ? <CheckCircle2 className="w-4 h-4" /> : seatNum}
                                      </button>
                                    );
                                  })}
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        ) : isCab ? (
                      <div className="p-6">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
                            <CabIcon className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold">{(item as CabType).operator}</h2>
                            <p className="text-slate-500">{(item as CabType).type} • {(item as CabType).capacity} Seater</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                          <div className="text-center">
                            <p className="text-sm font-bold text-slate-400 uppercase">Pickup</p>
                            <p className="text-xl font-bold">{searchParams?.origin}</p>
                          </div>
                          <div className="flex flex-col items-center gap-1 flex-1 px-8">
                            <div className="w-full h-[2px] bg-slate-200 relative">
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary" />
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-slate-400 uppercase">Drop</p>
                            <p className="text-xl font-bold">{searchParams?.destination}</p>
                          </div>
                        </div>
                        <div className="mt-6 p-4 bg-orange-50 rounded-2xl border border-orange-100 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-primary" />
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase">Pickup Date & Time</p>
                              <p className="font-bold">{safeFormat(searchParams?.date, 'EEE, dd MMM yyyy')} at {searchParams?.pickupTime}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                          <>
                            {Array.from({ length: 12 }, (_, idx) => {
                              const seatNum = `${Math.floor(idx / 2) + 1}${idx % 2 === 0 ? 'L' : 'U'}`;
                              const isSelectedByCurrent = travelers[activeTravelerIndex].seat === seatNum;
                              const isSelectedByOther = travelers.some((t, idx) => idx !== activeTravelerIndex && t.seat === seatNum);
                              return (
                                <button
                                  key={idx}
                                  disabled={isSelectedByOther}
                                  onClick={() => {
                                    const newT = [...travelers];
                                    if (newT[activeTravelerIndex].seat === seatNum) {
                                      newT[activeTravelerIndex].seat = '';
                                    } else {
                                      newT[activeTravelerIndex].seat = seatNum;
                                      if (activeTravelerIndex < travelers.length - 1) setActiveTravelerIndex(activeTravelerIndex + 1);
                                    }
                                    setTravelers(newT);
                                  }}
                                  className={cn(
                                    "p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1",
                                    isSelectedByCurrent 
                                      ? "bg-primary border-primary text-white shadow-lg shadow-orange-100" 
                                      : isSelectedByOther
                                        ? "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed"
                                        : "bg-white border-slate-200 text-slate-400 hover:border-primary hover:text-primary"
                                  )}
                                >
                                  <span className="text-[10px] font-bold">{seatNum}</span>
                                  <span className="text-[8px] uppercase opacity-60">{idx % 2 === 0 ? 'Lower' : 'Upper'}</span>
                                </button>
                              );
                            })}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-white border-2 border-slate-300 rounded"></div>
                      <span className="text-xs text-slate-600">Available</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-slate-200 rounded"></div>
                      <span className="text-xs text-slate-600">Booked</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-[#1DBF73] rounded shadow-sm"></div>
                      <span className="text-xs text-slate-600">Selected</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div 
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                  <h2 className="text-2xl font-bold mb-6">Payment Method</h2>
                  
                  {/* Traveler Summary */}
                  <div className="mb-6 space-y-3">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{isHotel ? 'Guest Summary' : isCab ? 'Passenger Summary' : 'Traveler Summary'}</h3>
                    <div className="grid grid-cols-1 gap-2">
                      {travelers.map((t, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-xs font-bold text-primary border border-slate-200">
                              {i + 1}
                            </div>
                            <div>
                              <p className="text-sm font-bold">{t.name || (isHotel ? 'Unnamed Guest' : isCab ? 'Unnamed Passenger' : 'Unnamed Traveler')}</p>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">{t.gender} • {t.age} years</p>
                            </div>
                          </div>
                          {(isFlight || isBus || isTrain) && (
                            <div className="text-right">
                              <p className="text-[10px] text-slate-400 uppercase font-bold">Seat</p>
                              <p className="text-sm font-bold text-primary">{t.seat || 'Not selected'}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      { id: 'upi', label: 'UPI (Google Pay, PhonePe)', icon: CreditCard },
                      { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                      { id: 'net', label: 'Net Banking', icon: CreditCard },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id)}
                        className={cn(
                          "w-full p-4 rounded-2xl border-2 flex items-center justify-between transition-all",
                          paymentMethod === m.id ? "border-primary bg-orange-50/50" : "border-slate-100 hover:border-slate-200"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <m.icon className={cn("w-6 h-6", paymentMethod === m.id ? "text-primary" : "text-slate-400")} />
                          <span className="font-bold">{m.label}</span>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                          paymentMethod === m.id ? "border-primary bg-primary" : "border-slate-200"
                        )}>
                          {paymentMethod === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-orange-600 p-6 rounded-3xl text-white shadow-xl shadow-orange-100">
                  <div className="flex items-center gap-3 mb-4">
                    <ShieldCheck className="w-8 h-8" />
                    <div>
                      <h3 className="font-bold">Secure Payment</h3>
                      <p className="text-xs text-orange-100">Your transaction is protected by 256-bit SSL encryption</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar / Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden sticky top-24">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-slate-400 uppercase text-xs tracking-widest mb-4">Fare Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">{isHotel ? 'Room Rate' : isCab ? 'Base Fare' : 'Base Fare'}</span>
                  <span className="font-bold">₹{getPrice().toLocaleString()}</span>
                </div>
                {isHotel && (
                  <div className="flex justify-between text-xs text-slate-400 pl-4">
                    <span>{getNights()} Night{getNights() > 1 ? 's' : ''} × {searchParams?.rooms || 1} Room{(searchParams?.rooms || 1) > 1 ? 's' : ''}</span>
                    <span>₹{(selectedRoom ? selectedRoom.price : (item as Hotel).pricePerNight).toLocaleString()}/night</span>
                  </div>
                )}
                {isCab && (
                  <div className="flex justify-between text-xs text-slate-400 pl-4">
                    <span>Rate per km</span>
                    <span>₹{(item as CabType).pricePerKm}/km</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Taxes & Fees</span>
                  <span className="font-bold">₹450</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Convenience Fee</span>
                  <span className="font-bold">₹150</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-bold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">₹{(getPrice() + 600).toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50">
              <button 
                onClick={handleNext}
                className={cn(
                  "w-full py-4 text-white rounded-2xl font-bold transition-all shadow-lg flex items-center justify-center gap-2",
                  step === 'payment' 
                    ? "bg-primary hover:bg-orange-600 shadow-orange-100" 
                    : "bg-primary hover:bg-orange-600 shadow-orange-100"
                )}
              >
                {step === 'payment' ? 'Pay Now' : 'Continue'}
                <ChevronRight className="w-5 h-5" />
              </button>
              <p className="text-[10px] text-center text-slate-400 mt-4 px-4">
                By clicking continue, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
