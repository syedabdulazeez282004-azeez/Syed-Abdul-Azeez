import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, ChevronDown, ChevronUp, Star, Coffee, Wifi, Battery, Monitor, Shield, Wind, MapPin } from 'lucide-react';
import { Bus } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface BusFiltersState {
  busType: string[];
  seatType: string[];
  departureTime: string[];
  arrivalTime: string[];
  boardingPoints: string[];
  droppingPoints: string[];
  operators: string[];
  amenities: string[];
  singleSeat: boolean;
  isPrimo: boolean;
}

interface BusFiltersProps {
  buses: Bus[];
  filters: BusFiltersState;
  origin?: string;
  destination?: string;
  onFilterChange: (filters: BusFiltersState) => void;
  onClearAll: () => void;
}

const TIME_SLOTS = [
  { id: 'early_morning', label: '12 AM - 6 AM', range: [0, 6] },
  { id: 'morning', label: '6 AM - 12 PM', range: [6, 12] },
  { id: 'afternoon', label: '12 PM - 6 PM', range: [12, 18] },
  { id: 'night', label: '6 PM - 12 AM', range: [18, 24] },
];

const AMENITY_ICONS: Record<string, any> = {
  'WiFi': Wifi,
  'Charging Point': Battery,
  'Water Bottle': Coffee,
  'Blankets': Wind,
  'Reading Light': Monitor,
  'CCTV': Shield,
};

// Custom hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

const FilterSection = ({ title, children, isOpen = true }: { title: string; children: React.ReactNode; isOpen?: boolean }) => {
  const [open, setOpen] = useState(isOpen);
  return (
    <div className="border-b border-slate-100 py-4 last:border-0">
      <button 
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full mb-3 group"
      >
        <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const BusFilters: React.FC<BusFiltersProps> = ({ buses, filters, origin, destination, onFilterChange, onClearAll }) => {
  const [boardingSearch, setBoardingSearch] = useState('');
  const [droppingSearch, setDroppingSearch] = useState('');
  const [operatorSearch, setOperatorSearch] = useState('');

  const debouncedBoardingSearch = useDebounce(boardingSearch, 100);
  const debouncedDroppingSearch = useDebounce(droppingSearch, 100);
  const debouncedOperatorSearch = useDebounce(operatorSearch, 100);

  // Calculate counts for each filter option
  const counts = useMemo(() => {
    const res = {
      busType: { 'AC': 0, 'Non-AC': 0 },
      seatType: { 'Seater': 0, 'Sleeper': 0 },
      departureTime: { 'early_morning': 0, 'morning': 0, 'afternoon': 0, 'night': 0 },
      arrivalTime: { 'early_morning': 0, 'morning': 0, 'afternoon': 0, 'night': 0 },
      boardingPoints: {} as Record<string, number>,
      droppingPoints: {} as Record<string, number>,
      operators: {} as Record<string, number>,
      amenities: {} as Record<string, number>,
      singleSeat: 0,
      isPrimo: 0,
    };

    buses.forEach(bus => {
      if (bus.busType === 'AC') res.busType['AC']++;
      if (bus.busType === 'Non-AC') res.busType['Non-AC']++;
      
      if (bus.seatType === 'Seater') res.seatType['Seater']++;
      if (bus.seatType === 'Sleeper') res.seatType['Sleeper']++;

      const depHour = new Date(bus.departureTime).getHours();
      const arrHour = new Date(bus.arrivalTime).getHours();

      TIME_SLOTS.forEach(slot => {
        if (depHour >= slot.range[0] && depHour < slot.range[1]) res.departureTime[slot.id as keyof typeof res.departureTime]++;
        if (arrHour >= slot.range[0] && arrHour < slot.range[1]) res.arrivalTime[slot.id as keyof typeof res.arrivalTime]++;
      });

      bus.boardingPoints.forEach(p => res.boardingPoints[p] = (res.boardingPoints[p] || 0) + 1);
      bus.droppingPoints.forEach(p => res.droppingPoints[p] = (res.droppingPoints[p] || 0) + 1);
      res.operators[bus.operator] = (res.operators[bus.operator] || 0) + 1;
      bus.amenities.forEach(a => res.amenities[a] = (res.amenities[a] || 0) + 1);

      if (bus.singleSeatAvailable) res.singleSeat++;
      if (bus.isPrimo) res.isPrimo++;
    });

    return res;
  }, [buses]);

  useEffect(() => {
    setBoardingSearch('');
    setDroppingSearch('');
    setOperatorSearch('');
  }, [buses]);

  const boardingPoints = useMemo(() => {
    const points = Array.from(new Set([...buses.flatMap(b => b.boardingPoints), ...filters.boardingPoints]));
    return points.filter(p => p.toLowerCase().includes(debouncedBoardingSearch.toLowerCase())).sort();
  }, [buses, debouncedBoardingSearch, filters.boardingPoints]);

  const droppingPoints = useMemo(() => {
    const points = Array.from(new Set([...buses.flatMap(b => b.droppingPoints), ...filters.droppingPoints]));
    return points.filter(p => p.toLowerCase().includes(debouncedDroppingSearch.toLowerCase())).sort();
  }, [buses, debouncedDroppingSearch, filters.droppingPoints]);

  const operators = useMemo(() => {
    const ops = Array.from(new Set([...buses.map(b => b.operator), ...filters.operators]));
    return ops.filter(o => o.toLowerCase().includes(debouncedOperatorSearch.toLowerCase())).sort();
  }, [buses, debouncedOperatorSearch, filters.operators]);

  const amenities = useMemo(() => {
    return Array.from(new Set([...buses.flatMap(b => b.amenities), ...filters.amenities])).sort();
  }, [buses, filters.amenities]);

  const toggleFilter = (key: keyof BusFiltersState, value: string) => {
    const current = filters[key] as string[];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: updated });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden sticky top-24">
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          FILTERS
        </h2>
        <button 
          type="button"
          onClick={onClearAll}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider"
        >
          Clear All
        </button>
      </div>

      <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
        {/* Popular Filters */}
        <FilterSection title="Popular Filters">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'AC', label: 'AC', key: 'busType' },
              { id: 'Non-AC', label: 'Non-AC', key: 'busType' },
              { id: 'Sleeper', label: 'Sleeper', key: 'seatType' },
              { id: 'Seater', label: 'Seater', key: 'seatType' },
              { id: 'Primo', label: 'Primo', key: 'isPrimo' },
              { id: 'night', label: '6PM - 12AM', key: 'departureTime' },
            ].map((f) => {
              const isActive = f.key === 'isPrimo' 
                ? filters.isPrimo 
                : (filters[f.key as keyof BusFiltersState] as string[]).includes(f.id);
              
              const count = f.key === 'isPrimo' 
                ? counts.isPrimo 
                : (counts[f.key as keyof typeof counts] as any)[f.id];

              return (
                <button
                  type="button"
                  key={f.id}
                  disabled={count === 0}
                  onClick={() => {
                    if (f.key === 'isPrimo') {
                      onFilterChange({ ...filters, isPrimo: !filters.isPrimo });
                    } else {
                      toggleFilter(f.key as any, f.id);
                    }
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all flex items-center gap-1.5",
                    isActive
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100"
                      : "bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600",
                    count === 0 && "opacity-40 cursor-not-allowed grayscale"
                  )}
                >
                  {f.label}
                  <span className={cn(
                    "text-[8px] opacity-60",
                    isActive ? "text-white" : "text-slate-400"
                  )}>({count})</span>
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* Departure Time */}
        <FilterSection title="Departure Time">
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => {
              const isActive = filters.departureTime.includes(slot.id);
              const count = counts.departureTime[slot.id as keyof typeof counts.departureTime];
              return (
                <button
                  type="button"
                  key={slot.id}
                  disabled={count === 0}
                  onClick={() => toggleFilter('departureTime', slot.id)}
                  className={cn(
                    "p-2 rounded-xl text-[10px] font-bold border transition-all text-center flex flex-col items-center",
                    isActive
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100"
                      : "bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600",
                    count === 0 && "opacity-40 cursor-not-allowed grayscale"
                  )}
                >
                  <span>{slot.label}</span>
                  <span className={cn("text-[8px] opacity-60", isActive ? "text-white" : "text-slate-400")}>({count})</span>
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* Arrival Time */}
        <FilterSection title="Arrival Time">
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => {
              const isActive = filters.arrivalTime.includes(slot.id);
              const count = counts.arrivalTime[slot.id as keyof typeof counts.arrivalTime];
              return (
                <button
                  type="button"
                  key={slot.id}
                  disabled={count === 0}
                  onClick={() => toggleFilter('arrivalTime', slot.id)}
                  className={cn(
                    "p-2 rounded-xl text-[10px] font-bold border transition-all text-center flex flex-col items-center",
                    isActive
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100"
                      : "bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600",
                    count === 0 && "opacity-40 cursor-not-allowed grayscale"
                  )}
                >
                  <span>{slot.label}</span>
                  <span className={cn("text-[8px] opacity-60", isActive ? "text-white" : "text-slate-400")}>({count})</span>
                </button>
              );
            })}
          </div>
        </FilterSection>

        {/* Bus Type */}
        <FilterSection title="Bus Type">
          <div className="space-y-2">
            {['AC', 'Non-AC'].map((type) => {
              const count = counts.busType[type as keyof typeof counts.busType];
              return (
                <label key={type} className={cn("flex items-center justify-between cursor-pointer group", count === 0 && "opacity-40 cursor-not-allowed grayscale")}>
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      disabled={count === 0}
                      checked={filters.busType.includes(type)}
                      onChange={() => toggleFilter('busType', type)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">{type}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({count})</span>
                </label>
              );
            })}
          </div>
        </FilterSection>

        {/* Seat Type */}
        <FilterSection title="Seat Type">
          <div className="space-y-2">
            {['Seater', 'Sleeper'].map((type) => {
              const count = counts.seatType[type as keyof typeof counts.seatType];
              return (
                <label key={type} className={cn("flex items-center justify-between cursor-pointer group", count === 0 && "opacity-40 cursor-not-allowed grayscale")}>
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      disabled={count === 0}
                      checked={filters.seatType.includes(type)}
                      onChange={() => toggleFilter('seatType', type)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">{type}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({count})</span>
                </label>
              );
            })}
          </div>
        </FilterSection>

        {/* Single Seat */}
        <FilterSection title="Availability">
          <label className={cn("flex items-center justify-between cursor-pointer group", counts.singleSeat === 0 && "opacity-40 cursor-not-allowed grayscale")}>
            <div className="flex items-center gap-3">
              <input 
                type="checkbox"
                disabled={counts.singleSeat === 0}
                checked={filters.singleSeat}
                onChange={() => onFilterChange({ ...filters, singleSeat: !filters.singleSeat })}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">Single Seat Available</span>
            </div>
            <span className="text-[10px] font-bold text-slate-400">({counts.singleSeat})</span>
          </label>
        </FilterSection>

        {/* Boarding Point */}
        <FilterSection title="Boarding Point">
          <div className="space-y-3">
            {origin && (
              <div className="flex items-center justify-between px-3 py-2 bg-blue-50 rounded-xl border border-blue-100 mb-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-xs font-bold text-blue-900">{origin}</span>
                </div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Origin</span>
              </div>
            )}
            <div className="relative group/search flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                <input 
                  type="text"
                  placeholder="Search Boarding Point"
                  value={boardingSearch}
                  onChange={(e) => setBoardingSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      // Search is already live, but we can trigger any additional logic here
                    }
                  }}
                  className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                {boardingSearch && (
                  <button 
                    type="button"
                    onClick={() => setBoardingSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="px-3 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold hover:bg-blue-700 transition-colors shrink-0"
              >
                Search
              </button>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {boardingPoints.map((point) => (
                <label key={point} className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      checked={filters.boardingPoints.includes(point)}
                      onChange={() => toggleFilter('boardingPoints', point)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">{point}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({counts.boardingPoints[point] || 0})</span>
                </label>
              ))}
            </div>
          </div>
        </FilterSection>

        {/* Dropping Point */}
        <FilterSection title="Dropping Point">
          <div className="space-y-3">
            {destination && (
              <div className="flex items-center justify-between px-3 py-2 bg-blue-50 rounded-xl border border-blue-100 mb-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-xs font-bold text-blue-900">{destination}</span>
                </div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Destination</span>
              </div>
            )}
            <div className="relative group/search flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                <input 
                  type="text"
                  placeholder="Search Dropping Point"
                  value={droppingSearch}
                  onChange={(e) => setDroppingSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                  }}
                  className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                {droppingSearch && (
                  <button 
                    type="button"
                    onClick={() => setDroppingSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="px-3 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold hover:bg-blue-700 transition-colors shrink-0"
              >
                Search
              </button>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {droppingPoints.map((point) => (
                <label key={point} className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      checked={filters.droppingPoints.includes(point)}
                      onChange={() => toggleFilter('droppingPoints', point)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">{point}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({counts.droppingPoints[point] || 0})</span>
                </label>
              ))}
            </div>
          </div>
        </FilterSection>

        {/* Operators */}
        <FilterSection title="Operators">
          <div className="space-y-3">
            <div className="relative group/search flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                <input 
                  type="text"
                  placeholder="Search Operator"
                  value={operatorSearch}
                  onChange={(e) => setOperatorSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                    }
                  }}
                  className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                {operatorSearch && (
                  <button 
                    type="button"
                    onClick={() => setOperatorSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="px-3 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold hover:bg-blue-700 transition-colors shrink-0"
              >
                Search
              </button>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 custom-scrollbar pr-2">
              {operators.map((op) => (
                <label key={op} className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      checked={filters.operators.includes(op)}
                      onChange={() => toggleFilter('operators', op)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">{op}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({counts.operators[op] || 0})</span>
                </label>
              ))}
            </div>
          </div>
        </FilterSection>

        {/* Amenities */}
        <FilterSection title="Amenities">
          <div className="space-y-2">
            {amenities.map((amenity) => {
              const Icon = AMENITY_ICONS[amenity] || Wifi;
              const count = counts.amenities[amenity] || 0;
              return (
                <label key={amenity} className={cn("flex items-center justify-between cursor-pointer group", count === 0 && !filters.amenities.includes(amenity) && "opacity-40 cursor-not-allowed grayscale")}>
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      disabled={count === 0 && !filters.amenities.includes(amenity)}
                      checked={filters.amenities.includes(amenity)}
                      onChange={() => toggleFilter('amenities', amenity)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                      <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">{amenity}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">({count})</span>
                </label>
              );
            })}
          </div>
        </FilterSection>
      </div>
    </div>
  );
};
