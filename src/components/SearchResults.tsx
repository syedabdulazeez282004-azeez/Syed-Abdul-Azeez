import React, { useState, useMemo, useEffect } from 'react';
import { Plane, Star, MapPin, Train, Bus, Car, Shield, Clock, Users, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeFormat } from '../lib/utils';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Flight, Hotel, Train as TrainType, Bus as BusType, Cab as CabType, BookingType, SearchParams } from '../types';
import { BusFilters, BusFiltersState } from './BusFilters';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TIME_SLOTS = [
  { id: 'early_morning', label: '12 AM - 6 AM', range: [0, 6] },
  { id: 'morning', label: '6 AM - 12 PM', range: [6, 12] },
  { id: 'afternoon', label: '12 PM - 6 PM', range: [12, 18] },
  { id: 'night', label: '6 PM - 12 AM', range: [18, 24] },
];

const INITIAL_BUS_FILTERS: BusFiltersState = {
  busType: [],
  seatType: [],
  departureTime: [],
  arrivalTime: [],
  boardingPoints: [],
  droppingPoints: [],
  operators: [],
  amenities: [],
  singleSeat: false,
  isPrimo: false,
};

interface SearchResultsProps {
  activeTab: BookingType;
  results: { 
    flights: Flight[], 
    returnFlights: Flight[],
    multiCityFlights?: Flight[][],
    hotels: Hotel[], 
    trains: TrainType[], 
    buses: BusType[], 
    cabs: CabType[] 
  };
  searchParams: SearchParams;
  onBook: (item: Flight | Hotel | TrainType | BusType | CabType, returnFlight?: Flight, multiCityFlights?: Flight[]) => void;
  onClear: () => void;
  onRetry: () => void;
  isSearching?: boolean;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  activeTab,
  results,
  searchParams,
  onBook,
  onClear,
  onRetry,
  isSearching
}) => {
  const [busFilters, setBusFilters] = useState<BusFiltersState>(() => {
    const saved = localStorage.getItem('bus_filters');
    return saved ? JSON.parse(saved) : INITIAL_BUS_FILTERS;
  });
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [selectedMultiCityFlights, setSelectedMultiCityFlights] = useState<(Flight | null)[]>([]);
  const [flightTab, setFlightTab] = useState<'departure' | 'return' | number>('departure');

  useEffect(() => {
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
    setSelectedMultiCityFlights(new Array(results.multiCityFlights?.length || 0).fill(null));
    setFlightTab(searchParams.tripType === 'multi_city' ? 0 : 'departure');
  }, [results.flights, results.returnFlights, results.multiCityFlights, searchParams.tripType]);

  useEffect(() => {
    localStorage.setItem('bus_filters', JSON.stringify(busFilters));
  }, [busFilters]);

  // Reset filters when search params change (new route)
  useEffect(() => {
    if (activeTab === 'bus') {
      setBusFilters(INITIAL_BUS_FILTERS);
    }
  }, [searchParams.origin, searchParams.destination, activeTab]);

  const filteredBuses = useMemo(() => {
    return results.buses.filter(bus => {
      // Bus Type (AC/Non-AC)
      if (busFilters.busType.length > 0 && !busFilters.busType.includes(bus.busType)) return false;
      
      // Seat Type (Seater/Sleeper)
      if (busFilters.seatType.length > 0 && !busFilters.seatType.includes(bus.seatType)) return false;
      
      // Single Seat
      if (busFilters.singleSeat && !bus.singleSeatAvailable) return false;
      
      // Primo
      if (busFilters.isPrimo && !bus.isPrimo) return false;
      
      // Departure Time
      if (busFilters.departureTime.length > 0) {
        const depHour = new Date(bus.departureTime).getHours();
        const matches = busFilters.departureTime.some(slotId => {
          const slot = TIME_SLOTS.find(s => s.id === slotId);
          return slot && depHour >= slot.range[0] && depHour < slot.range[1];
        });
        if (!matches) return false;
      }
      
      // Arrival Time
      if (busFilters.arrivalTime.length > 0) {
        const arrHour = new Date(bus.arrivalTime).getHours();
        const matches = busFilters.arrivalTime.some(slotId => {
          const slot = TIME_SLOTS.find(s => s.id === slotId);
          return slot && arrHour >= slot.range[0] && arrHour < slot.range[1];
        });
        if (!matches) return false;
      }
      
      // Boarding Points
      if (busFilters.boardingPoints.length > 0 && !busFilters.boardingPoints.some(p => bus.boardingPoints.includes(p))) return false;
      
      // Dropping Points
      if (busFilters.droppingPoints.length > 0 && !busFilters.droppingPoints.some(p => bus.droppingPoints.includes(p))) return false;
      
      // Operators
      if (busFilters.operators.length > 0 && !busFilters.operators.includes(bus.operator)) return false;
      
      // Amenities
      if (busFilters.amenities.length > 0 && !busFilters.amenities.every(a => bus.amenities.includes(a))) return false;
      
      return true;
    });
  }, [results.buses, busFilters]);

  const hasResults = (activeTab === 'flight' && (results.flights.length > 0 || (results.multiCityFlights?.some(seg => seg.length > 0)))) ||
                    (activeTab === 'hotel' && results.hotels.length > 0) ||
                    (activeTab === 'train' && results.trains.length > 0) ||
                    (activeTab === 'bus' && results.buses.length > 0) ||
                    (activeTab === 'cab' && results.cabs.length > 0);

  if (isSearching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Searching for best deals...</p>
      </div>
    );
  }

  if (!hasResults) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No results found</h3>
        <p className="text-slate-500 mb-6">We couldn't find any {activeTab}s for your search. Try different dates or locations.</p>
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={onRetry}
            className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-orange-600 transition-all"
          >
            Retry Search
          </button>
          <button 
            onClick={onClear}
            className="px-8 py-3 bg-slate-100 text-slate-900 rounded-xl font-bold hover:bg-slate-200 transition-all"
          >
            Modify Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 mb-12 min-h-[800px]"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Search Results</h2>
        <div className="flex items-center gap-4">
          {activeTab === 'bus' && (
            <button 
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
          )}
          <button onClick={onClear} className="text-sm text-primary font-semibold hover:underline">Clear</button>
        </div>
      </div>

      <div className={cn(
        "grid grid-cols-1 gap-6",
        activeTab === 'bus' && "lg:grid-cols-[300px_1fr]"
      )}>
        {activeTab === 'bus' && (
          <div className="hidden lg:block">
            <BusFilters 
              buses={results.buses}
              filters={busFilters}
              origin={searchParams.origin}
              destination={searchParams.destination}
              onFilterChange={setBusFilters}
              onClearAll={() => setBusFilters(INITIAL_BUS_FILTERS)}
            />
          </div>
        )}

        <div className="space-y-4">
          {activeTab === 'bus' && filteredBuses.length === 0 && (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
              <Filter className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">No buses match your filters</h3>
              <p className="text-slate-500 mb-6">Try clearing some filters to see more results.</p>
              <button 
                onClick={() => setBusFilters(INITIAL_BUS_FILTERS)}
                className="px-6 py-2 bg-primary text-white rounded-lg font-bold hover:bg-orange-600 transition-all"
              >
                Clear All Filters
              </button>
            </div>
          )}
          {activeTab === 'flight' && results.returnFlights.length > 0 && (
            <div className="flex gap-4 mb-6 bg-slate-100 p-1 rounded-2xl w-fit">
              <button
                onClick={() => setFlightTab('departure')}
                className={cn(
                  "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                  flightTab === 'departure' ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                Departure Flights
              </button>
              <button
                onClick={() => setFlightTab('return')}
                className={cn(
                  "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                  flightTab === 'return' ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:text-slate-900"
                )}
              >
                Return Flights
              </button>
            </div>
          )}

          {activeTab === 'flight' && searchParams.tripType === 'multi_city' && results.multiCityFlights && (
            <div className="flex flex-wrap gap-4 mb-6 bg-slate-100 p-1 rounded-2xl w-fit">
              {results.multiCityFlights.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setFlightTab(idx)}
                  className={cn(
                    "px-6 py-2 rounded-xl text-sm font-bold transition-all",
                    flightTab === idx ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  Flight {idx + 1}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'flight' && searchParams.tripType === 'multi_city' && results.multiCityFlights && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
              {results.multiCityFlights.map((_, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden group",
                    selectedMultiCityFlights[idx] ? "border-primary bg-orange-50" : "border-slate-200 bg-white",
                    flightTab === idx && "ring-2 ring-primary ring-offset-2"
                  )} 
                  onClick={() => setFlightTab(idx)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Flight {idx + 1}</p>
                    {selectedMultiCityFlights[idx] && (
                      <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <Clock className="w-2 h-2 text-white" />
                      </div>
                    )}
                  </div>
                  {selectedMultiCityFlights[idx] ? (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Plane className="w-3 h-3 text-primary" />
                        <p className="font-bold text-xs truncate">{selectedMultiCityFlights[idx]?.airline}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold text-slate-500">
                          {selectedMultiCityFlights[idx]?.origin.split('(')[1].split(')')[0]} → {selectedMultiCityFlights[idx]?.destination.split('(')[1].split(')')[0]}
                        </p>
                        <p className="font-bold text-primary text-xs">₹{selectedMultiCityFlights[idx]?.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-2">
                      <p className="text-slate-400 italic text-[11px]">Select flight</p>
                    </div>
                  )}
                  {flightTab === idx && (
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-primary" />
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'flight' && results.returnFlights.length > 0 && (
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className={cn(
                "flex-1 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                selectedDepartureFlight ? "border-primary bg-orange-50" : "border-slate-200 bg-white"
              )} onClick={() => setFlightTab('departure')}>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Departure Flight</p>
                {selectedDepartureFlight ? (
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">{selectedDepartureFlight.airline}</p>
                      <p className="text-sm text-slate-500">{selectedDepartureFlight.origin} → {selectedDepartureFlight.destination}</p>
                    </div>
                    <p className="font-bold text-primary">₹{selectedDepartureFlight.price.toLocaleString()}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">Select a departure flight</p>
                )}
              </div>
              <div className={cn(
                "flex-1 p-4 rounded-2xl border-2 transition-all cursor-pointer",
                selectedReturnFlight ? "border-primary bg-orange-50" : "border-slate-200 bg-white"
              )} onClick={() => setFlightTab('return')}>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Return Flight</p>
                {selectedReturnFlight ? (
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">{selectedReturnFlight.airline}</p>
                      <p className="text-sm text-slate-500">{selectedReturnFlight.origin} → {selectedReturnFlight.destination}</p>
                    </div>
                    <p className="font-bold text-primary">₹{selectedReturnFlight.price.toLocaleString()}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">Select a return flight</p>
                )}
              </div>
              {selectedDepartureFlight && selectedReturnFlight && (
                <div className="flex items-center">
                  <button
                    onClick={() => onBook(selectedDepartureFlight, selectedReturnFlight)}
                    className="w-full md:w-auto px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
                  >
                    Book Round Trip • ₹{(selectedDepartureFlight.price + selectedReturnFlight.price).toLocaleString()}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'flight' && (
            flightTab === 'departure' ? results.flights : 
            flightTab === 'return' ? results.returnFlights : 
            results.multiCityFlights?.[flightTab as number] || []
          ).map((flight) => (
          <motion.div 
            key={flight.id}
            whileHover={{ scale: 1.01 }}
            className={cn(
              "bg-white p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 transition-all",
              (
                flightTab === 'departure' ? selectedDepartureFlight?.id === flight.id : 
                flightTab === 'return' ? selectedReturnFlight?.id === flight.id : 
                selectedMultiCityFlights[flightTab as number]?.id === flight.id
              ) 
                ? "border-primary ring-2 ring-orange-100" 
                : "border-slate-200 shadow-md"
            )}
          >
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                <Plane className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-lg">{flight.airline}</p>
                <p className="text-xs text-slate-500">{flight.flightNumber}</p>
              </div>
            </div>

            <div className="flex items-center gap-8 text-center">
              <div>
                <p className="text-2xl font-bold">{safeFormat(flight.departureTime, 'HH:mm')}</p>
                <p className="text-xs font-bold text-slate-400">{flight.origin}</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Direct</p>
                <div className="w-24 h-[1px] bg-slate-200 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-300" />
                </div>
                <p className="text-[10px] font-bold text-slate-400">2h 30m</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{safeFormat(flight.arrivalTime, 'HH:mm')}</p>
                <p className="text-xs font-bold text-slate-400">{flight.destination}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">₹{flight.price.toLocaleString()}</p>
                <p className="text-[10px] font-bold text-green-600 uppercase">Refundable</p>
              </div>
              <button 
                onClick={() => {
                  if (searchParams.tripType === 'multi_city') {
                    const newSelected = [...selectedMultiCityFlights];
                    newSelected[flightTab as number] = flight;
                    setSelectedMultiCityFlights(newSelected);
                    // Auto-advance to next tab if available
                    if (flightTab as number < (results.multiCityFlights?.length || 0) - 1) {
                      setFlightTab((flightTab as number) + 1);
                    }
                  } else if (results.returnFlights.length > 0) {
                    if (flightTab === 'departure') {
                      setSelectedDepartureFlight(flight);
                      setFlightTab('return');
                    } else {
                      setSelectedReturnFlight(flight);
                    }
                  } else {
                    onBook(flight);
                  }
                }}
                className={cn(
                  "px-8 py-3 rounded-xl font-bold transition-all",
                  (
                    flightTab === 'departure' ? selectedDepartureFlight?.id === flight.id : 
                    flightTab === 'return' ? selectedReturnFlight?.id === flight.id : 
                    selectedMultiCityFlights[flightTab as number]?.id === flight.id
                  )
                    ? "bg-slate-100 text-slate-400 cursor-default"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                )}
              >
                {(
                  flightTab === 'departure' ? selectedDepartureFlight?.id === flight.id : 
                  flightTab === 'return' ? selectedReturnFlight?.id === flight.id : 
                  selectedMultiCityFlights[flightTab as number]?.id === flight.id
                ) 
                  ? 'Selected' 
                  : (results.returnFlights.length > 0 || searchParams.tripType === 'multi_city') ? 'Select' : 'Book Now'}
              </button>
            </div>
          </motion.div>
        ))}

        {activeTab === 'hotel' && results.hotels.map((hotel) => (
          <motion.div 
            key={hotel.id}
            whileHover={{ scale: 1.01 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row"
          >
            <div className="md:w-64 h-48 md:h-auto overflow-hidden">
              <img src={hotel.images[0].url} alt={hotel.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold">{hotel.name}</h3>
                  <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-bold">
                    <Star className="w-4 h-4 fill-current" /> {hotel.rating.toFixed(1)}
                  </div>
                </div>
                <p className="text-slate-500 flex items-center gap-1 text-sm mb-4">
                  <MapPin className="w-4 h-4" /> {hotel.location}
                </p>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities.map(a => (
                    <span key={a} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase">{a}</span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between mt-6">
                <div>
                  <p className="text-2xl font-bold text-primary">₹{hotel.pricePerNight.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">+ ₹450 taxes & fees</p>
                </div>
                <button 
                  onClick={() => onBook(hotel)}
                  className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  View Deal
                </button>
              </div>
            </div>
          </motion.div>
        ))}

        {activeTab === 'train' && results.trains.map((train) => (
          <motion.div 
            key={train.id}
            whileHover={{ scale: 1.01 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                  <Train className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-lg">{train.name}</p>
                  <p className="text-xs text-slate-500">#{train.number}</p>
                </div>
              </div>

              <div className="flex items-center gap-8 text-center">
                <div>
                  <p className="text-2xl font-bold">{safeFormat(train.departureTime, 'HH:mm')}</p>
                  <p className="text-xs font-bold text-slate-400">{train.origin}</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-300" />
                  <div className="w-24 h-[1px] bg-slate-200" />
                  <p className="text-[10px] font-bold text-slate-400">{train.duration}</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{safeFormat(train.arrivalTime, 'HH:mm')}</p>
                  <p className="text-xs font-bold text-slate-400">{train.destination}</p>
                </div>
              </div>

              <div className="text-right hidden md:block">
                <p className="text-xs font-bold text-slate-400 uppercase">Starting from</p>
                <p className="text-2xl font-bold text-primary">₹{Math.min(...train.classes.map(c => c.price)).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {train.classes.map((cls) => (
                <button 
                  key={cls.type}
                  onClick={() => onBook(train)}
                  className="p-3 border border-slate-200 rounded-xl hover:border-primary hover:bg-orange-50 transition-all text-left"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-900">{cls.type}</span>
                    <span className="text-primary font-bold">₹{cls.price}</span>
                  </div>
                  <p className={cn(
                    "text-[10px] font-bold uppercase",
                    cls.availability.includes('Available') ? "text-green-600" : "text-orange-600"
                  )}>
                    {cls.availability}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        ))}

        {activeTab === 'bus' && filteredBuses.map((bus) => (
          <motion.div 
            key={bus.id}
            whileHover={{ scale: 1.01 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
          >
            {bus.isPrimo && (
              <div className="absolute top-0 left-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-br-xl uppercase tracking-wider shadow-sm">
                Primo
              </div>
            )}
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                <Bus className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-lg">{bus.operator}</p>
                <p className="text-xs text-slate-500">{bus.busType} {bus.seatType}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs font-bold">{bus.rating}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-8 text-center">
              <div>
                <p className="text-2xl font-bold">{safeFormat(bus.departureTime, 'HH:mm')}</p>
                <p className="text-xs font-bold text-slate-400">{bus.origin}</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <p className="text-[10px] font-bold text-slate-400">{bus.duration}</p>
                <div className="w-24 h-[1px] bg-slate-200" />
              </div>
              <div>
                <p className="text-2xl font-bold">{safeFormat(bus.arrivalTime, 'HH:mm')}</p>
                <p className="text-xs font-bold text-slate-400">{bus.destination}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">₹{bus.price.toLocaleString()}</p>
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase justify-end">
                  <Users className="w-3 h-3" /> {bus.availableSeats} Seats Left
                </div>
              </div>
              <button 
                onClick={() => onBook(bus)}
                className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
              >
                Select Seat
              </button>
            </div>
          </motion.div>
        ))}

        {activeTab === 'cab' && results.cabs.map((cab) => (
          <motion.div 
            key={cab.id}
            whileHover={{ scale: 1.01 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row"
          >
            <div className="md:w-64 h-48 md:h-auto overflow-hidden">
              <img src={cab.image} alt={cab.operator} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold">{cab.operator}</h3>
                  <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-bold">
                    <Star className="w-4 h-4 fill-current" /> {cab.rating.toFixed(1)}
                  </div>
                </div>
                <p className="text-slate-500 flex items-center gap-1 text-sm mb-4">
                  <Car className="w-4 h-4" /> {cab.type} • {cab.capacity} Seater
                </p>
                <div className="flex flex-wrap gap-2">
                  {cab.features.map(f => (
                    <span key={f} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase">{f}</span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between mt-6">
                <div>
                  <p className="text-2xl font-bold text-primary">₹{cab.basePrice.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">₹{cab.pricePerKm}/km onwards</p>
                </div>
                <button 
                  onClick={() => onBook(cab)}
                  className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Book Cab
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>

    {/* Mobile Filters Modal */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 bg-white rounded-t-[32px] z-[70] max-h-[90vh] overflow-hidden lg:hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                <h3 className="text-xl font-bold text-slate-900">Filters</h3>
                <button 
                  onClick={() => setShowMobileFilters(false)}
                  className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 pt-0">
                <BusFilters 
                  buses={results.buses}
                  filters={busFilters}
                  onFilterChange={setBusFilters}
                  onClearAll={() => setBusFilters(INITIAL_BUS_FILTERS)}
                />
              </div>
              <div className="p-6 border-t border-slate-100 shrink-0">
                <button 
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
                >
                  Show {filteredBuses.length} Buses
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Floating Selection Summary Bar */}
      <AnimatePresence>
        {((activeTab === 'flight' && (
          (searchParams.tripType === 'multi_city' && selectedMultiCityFlights.some(f => f !== null)) ||
          (searchParams.tripType === 'round_trip' && (selectedDepartureFlight || selectedReturnFlight)) ||
          (searchParams.tripType === 'one_way' && selectedDepartureFlight)
        )) || (activeTab !== 'flight' && hasResults)) && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-5xl px-4 z-50"
          >
            <div className="bg-slate-900/90 backdrop-blur-xl rounded-[32px] p-4 shadow-2xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-6 px-4 overflow-x-auto no-scrollbar w-full md:w-auto">
                {activeTab === 'flight' ? (
                  searchParams.tripType === 'multi_city' ? (
                    <div className="flex gap-6 shrink-0">
                      {selectedMultiCityFlights.map((f, i) => (
                        <div key={i} className={cn("flex flex-col min-w-[100px]", i > 0 && "border-l border-white/10 pl-6")}>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Flight {i+1}</span>
                          <span className="text-white font-bold text-xs truncate max-w-[120px]">
                            {f ? `${f.origin.split('(')[1].split(')')[0]} → ${f.destination.split('(')[1].split(')')[0]}` : 'Pending...'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-6 shrink-0">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Departure</span>
                        <span className="text-white font-bold text-xs">
                          {selectedDepartureFlight ? `${selectedDepartureFlight.origin.split('(')[1].split(')')[0]} → ${selectedDepartureFlight.destination.split('(')[1].split(')')[0]}` : 'Select Flight'}
                        </span>
                      </div>
                      {searchParams.returnDate && (
                        <div className="flex flex-col border-l border-white/10 pl-6">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Return</span>
                          <span className="text-white font-bold text-xs">
                            {selectedReturnFlight ? `${selectedReturnFlight.origin.split('(')[1].split(')')[0]} → ${selectedReturnFlight.destination.split('(')[1].split(')')[0]}` : 'Select Flight'}
                          </span>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Selected {activeTab}</span>
                    <span className="text-white font-bold text-xs">
                      {activeTab === 'hotel' ? results.hotels[0]?.name : 
                       activeTab === 'train' ? results.trains[0]?.name :
                       activeTab === 'bus' ? results.buses[0]?.operator :
                       results.cabs[0]?.operator}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total Price</p>
                  <p className="text-white text-2xl font-bold">
                    ₹{activeTab === 'flight' 
                      ? searchParams.tripType === 'multi_city'
                        ? selectedMultiCityFlights.reduce((sum, f) => sum + (f?.price || 0), 0).toLocaleString()
                        : ((selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0)).toLocaleString()
                      : activeTab === 'hotel' ? results.hotels[0]?.pricePerNight.toLocaleString()
                      : activeTab === 'train' ? results.trains[0]?.classes[0].price.toLocaleString()
                      : activeTab === 'bus' ? results.buses[0]?.price.toLocaleString()
                      : results.cabs[0]?.basePrice.toLocaleString()
                    }
                  </p>
                </div>
                <button 
                  onClick={() => {
                    if (activeTab === 'flight') {
                      if (searchParams.tripType === 'multi_city') {
                        if (selectedMultiCityFlights.every(f => f !== null)) {
                          onBook(selectedMultiCityFlights[0]!, undefined, selectedMultiCityFlights as Flight[]);
                        }
                      } else if (searchParams.returnDate) {
                        if (selectedDepartureFlight && selectedReturnFlight) {
                          onBook(selectedDepartureFlight, selectedReturnFlight);
                        }
                      } else {
                        if (selectedDepartureFlight) {
                          onBook(selectedDepartureFlight);
                        }
                      }
                    } else {
                      onBook(
                        activeTab === 'hotel' ? results.hotels[0] :
                        activeTab === 'train' ? results.trains[0] :
                        activeTab === 'bus' ? results.buses[0] :
                        results.cabs[0]
                      );
                    }
                  }}
                  disabled={activeTab === 'flight' && (
                    searchParams.tripType === 'multi_city' 
                      ? selectedMultiCityFlights.some(f => f === null)
                      : (searchParams.returnDate ? (!selectedDepartureFlight || !selectedReturnFlight) : !selectedDepartureFlight)
                  )}
                  className="bg-primary hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-4 rounded-2xl font-bold transition-all duration-300 shadow-xl shadow-primary/20 flex items-center gap-2"
                >
                  Continue <Plane className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
