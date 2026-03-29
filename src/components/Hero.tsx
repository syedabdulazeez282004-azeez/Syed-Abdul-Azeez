import React, { useState, useRef, useEffect } from 'react';
import { Plane, Hotel as HotelIcon, Train, Bus, Car, MapPin, Calendar, Clock, Search, Sparkles, Users, Minus, Plus, BedDouble, ChevronDown, Ticket } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BookingType, SearchParams, MultiCitySegment } from '../types';
import { AIRPORTS, CITIES } from '../constants';
import { TravellerClassSelector } from './TravellerClassSelector';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HeroProps {
  activeTab: BookingType;
  setActiveTab: (tab: BookingType) => void;
  searchParams: SearchParams;
  setSearchParams: (params: SearchParams) => void;
  onSearch: () => void;
  isSearching: boolean;
  user: any;
  onLogin: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  activeTab,
  setActiveTab,
  searchParams,
  setSearchParams,
  onSearch,
  isSearching,
  user,
  onLogin
}) => {
  const [isGuestPickerOpen, setIsGuestPickerOpen] = useState(false);
  const [tripType, setTripType] = useState<'one_way' | 'round_trip' | 'multi_city'>('multi_city');
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'flight') {
      setSearchParams({ ...searchParams, tripType });
      if (tripType === 'multi_city' && (!searchParams.multiCitySegments || searchParams.multiCitySegments.length === 0)) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dayAfter = new Date();
        dayAfter.setDate(dayAfter.getDate() + 2);
        
        setSearchParams({
          ...searchParams,
          tripType: 'multi_city',
          multiCitySegments: [
            { from: 'DEL', to: 'BLR', date: tomorrow.toISOString().split('T')[0] },
            { from: 'BLR', to: 'BOM', date: dayAfter.toISOString().split('T')[0] }
          ]
        });
      }
    }
  }, [tripType, activeTab]);

  const addSegment = () => {
    const segments = [...(searchParams.multiCitySegments || [])];
    if (segments.length >= 5) return;
    
    const lastSegment = segments[segments.length - 1];
    const nextDate = new Date(lastSegment.date);
    nextDate.setDate(nextDate.getDate() + 1);
    
    segments.push({
      from: lastSegment.to,
      to: '',
      date: nextDate.toISOString().split('T')[0]
    });
    
    setSearchParams({ ...searchParams, multiCitySegments: segments });
  };

  const removeSegment = (index: number) => {
    const segments = [...(searchParams.multiCitySegments || [])];
    if (segments.length <= 2) return;
    segments.splice(index, 1);
    setSearchParams({ ...searchParams, multiCitySegments: segments });
  };

  const updateSegment = (index: number, field: keyof MultiCitySegment, value: string) => {
    const segments = [...(searchParams.multiCitySegments || [])];
    segments[index] = { ...segments[index], [field]: value };
    
    // Auto-fill next segment's "From" if "To" changes
    if (field === 'to' && index < segments.length - 1) {
      segments[index + 1].from = value;
    }
    
    // Ensure sequential dates
    if (field === 'date') {
      for (let i = index + 1; i < segments.length; i++) {
        const prevDate = new Date(segments[i-1].date);
        const currDate = new Date(segments[i].date);
        if (currDate < prevDate) {
          const nextDate = new Date(prevDate);
          nextDate.setDate(nextDate.getDate() + 1);
          segments[i].date = nextDate.toISOString().split('T')[0];
        }
      }
    }
    
    setSearchParams({ ...searchParams, multiCitySegments: segments });
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
  };

  const getDayName = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { weekday: 'long' });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsGuestPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getGuestSummary = () => {
    const adults = searchParams.adults || 1;
    const children = searchParams.children || 0;
    const infants = searchParams.infants || 0;
    const travelClass = searchParams.travelClass || 'Economy';
    
    if (activeTab === 'flight') {
      const total = adults + children + infants;
      return `${total} Traveller${total !== 1 ? 's' : ''} • ${travelClass}`;
    }

    const rooms = searchParams.rooms || 1;
    const roomsText = `${rooms} Room${rooms !== 1 ? 's' : ''}`;
    const adultsText = `${adults} Adult${adults !== 1 ? 's' : ''}`;
    const childrenText = `${children} Child${children !== 1 ? 'ren' : ''}`;
    
    return `${roomsText} • ${adultsText} • ${childrenText}`;
  };

  return (
    <section className="mb-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-4 tracking-tight">
          Where to <span className="text-primary">next?</span>
        </h1>
        <p className="text-slate-500 text-lg mb-6">Book flights, hotels, and more at the best prices.</p>
        {!user && (
          <button 
            onClick={onLogin}
            className="inline-flex items-center gap-2 px-6 py-3 bg-orange-50 text-primary rounded-2xl font-bold hover:bg-orange-100 transition-all"
          >
            <Sparkles className="w-5 h-5" />
            Login to unlock exclusive deals
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100">
        <div className="flex border-b border-slate-100 rounded-t-3xl overflow-hidden">
          {[
            { id: 'flight', icon: Plane, label: 'Flights' },
            { id: 'hotel', icon: HotelIcon, label: 'Hotels' },
            { id: 'train', icon: Train, label: 'Trains' },
            { id: 'bus', icon: Bus, label: 'Buses' },
            { id: 'cab', icon: Car, label: 'Cabs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as BookingType); setSearchParams({ ...searchParams, type: tab.id as BookingType }); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-5 font-semibold transition-all",
                activeTab === tab.id ? "text-primary bg-orange-50/50 border-b-2 border-primary" : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              )}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8">
          {activeTab === 'flight' && (
            <div className="flex flex-wrap gap-4 mb-6">
              <button
                onClick={() => { setTripType('one_way'); setSearchParams({ ...searchParams, tripType: 'one_way', returnDate: undefined, multiCitySegments: undefined }); }}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                  tripType === 'one_way' ? "bg-primary text-white shadow-lg shadow-orange-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                One Way
              </button>
              <button
                onClick={() => { setTripType('round_trip'); setSearchParams({ ...searchParams, tripType: 'round_trip', returnDate: searchParams.date || new Date().toISOString().split('T')[0], multiCitySegments: undefined }); }}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                  tripType === 'round_trip' ? "bg-primary text-white shadow-lg shadow-orange-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                Round Trip
              </button>
              <button
                onClick={() => { setTripType('multi_city'); }}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                  tripType === 'multi_city' ? "bg-primary text-white shadow-lg shadow-orange-100" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                Multi City
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {activeTab === 'flight' && tripType === 'multi_city' ? (
              <div className="md:col-span-2 lg:col-span-5 space-y-4">
                {(searchParams.multiCitySegments || []).map((segment, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-slate-50/50 border border-slate-100 rounded-3xl relative group">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">From City</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select 
                          className="w-full pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none appearance-none text-sm font-bold"
                          onChange={(e) => updateSegment(idx, 'from', e.target.value)}
                          value={segment.from}
                        >
                          {AIRPORTS.map(a => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">To City</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select 
                          className="w-full pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none appearance-none text-sm font-bold"
                          onChange={(e) => updateSegment(idx, 'to', e.target.value)}
                          value={segment.to}
                        >
                          <option value="">Select Destination</option>
                          {AIRPORTS.map(a => (
                            <option key={a.code} value={a.code} disabled={a.code === segment.from}>
                              {a.city} ({a.code})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Departure Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <div className="relative">
                          <input 
                            type="date" 
                            className="w-full pl-9 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none text-sm font-bold"
                            onChange={(e) => updateSegment(idx, 'date', e.target.value)}
                            value={segment.date}
                            min={idx === 0 ? new Date().toISOString().split('T')[0] : (searchParams.multiCitySegments?.[idx-1].date)}
                          />
                          <div className="absolute right-10 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:block">
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                              {getDayName(segment.date)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-end pb-1">
                      {idx > 0 && (
                        <button 
                          onClick={() => removeSegment(idx)}
                          className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={addSegment}
                      disabled={(searchParams.multiCitySegments || []).length >= 5}
                      className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-bold hover:bg-orange-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                      ADD ANOTHER CITY
                    </button>
                    <p className="text-xs font-bold text-slate-400">Max 5 segments</p>
                  </div>

                  <div className="w-full md:w-72">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1 block mb-2">Travellers & Class</label>
                    <TravellerClassSelector 
                      adults={searchParams.adults || 1}
                      childrenCount={searchParams.children || 0}
                      infants={searchParams.infants || 0}
                      travelClass={searchParams.travelClass || 'Economy'}
                      onApply={(data) => setSearchParams({ ...searchParams, ...data })}
                    />
                  </div>
                </div>
              </div>
            ) : activeTab === 'flight' ? (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, origin: e.target.value })}
                      value={searchParams.origin || ''}
                    >
                      <option value="">Select Origin</option>
                      {AIRPORTS.map(a => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                      value={searchParams.destination || ''}
                    >
                      <option value="">Select Destination</option>
                      {AIRPORTS.map(a => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Travellers & Class</label>
                  <TravellerClassSelector 
                    adults={searchParams.adults || 1}
                    childrenCount={searchParams.children || 0}
                    infants={searchParams.infants || 0}
                    travelClass={searchParams.travelClass || 'Economy'}
                    onApply={(data) => setSearchParams({ ...searchParams, ...data })}
                  />
                </div>
              </>
            ) : activeTab === 'cab' ? (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pickup</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, origin: e.target.value })}
                      value={searchParams.origin || ''}
                    >
                      <option value="">Select Pickup City</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Drop</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                      value={searchParams.destination || ''}
                    >
                      <option value="">Select Drop City</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </>
            ) : activeTab === 'hotel' ? (
              <div className="md:col-span-2 lg:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Destination</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                      value={searchParams.destination || ''}
                    >
                      <option value="">Where are you going?</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="date" 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      onChange={(e) => setSearchParams({ ...searchParams, date: e.target.value })}
                      value={searchParams.date || ''}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="date" 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                      onChange={(e) => setSearchParams({ ...searchParams, checkOutDate: e.target.value })}
                      value={searchParams.checkOutDate || ''}
                      min={searchParams.date || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rooms & Guests</label>
                  <div className="relative" ref={pickerRef}>
                    <div 
                      onClick={() => setIsGuestPickerOpen(!isGuestPickerOpen)}
                      className={cn(
                        "w-full pl-10 pr-10 py-3 bg-slate-50 border rounded-xl cursor-pointer transition-all flex items-center justify-between min-h-[50px]",
                        isGuestPickerOpen ? "border-primary ring-2 ring-orange-100" : "border-slate-200 hover:border-slate-300"
                      )}
                    >
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <span className="text-sm font-semibold text-slate-700">
                        {getGuestSummary()}
                      </span>
                      <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform shrink-0 ml-2", isGuestPickerOpen && "rotate-180")} />
                    </div>
                    
                    {/* Popover for Rooms & Guests */}
                    {isGuestPickerOpen && (
                      <div className="absolute top-full right-0 md:left-0 mt-2 p-6 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 min-w-[320px] animate-in fade-in zoom-in duration-200">
                        <div className="space-y-6">
                          {/* Rooms Section */}
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <BedDouble className="w-4 h-4 text-slate-400" />
                                <p className="text-sm font-bold text-slate-900">Rooms</p>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium">Total rooms to book</p>
                            </div>
                            <div className="flex items-center gap-4 bg-slate-50 p-1 rounded-xl border border-slate-100">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, rooms: Math.max(1, (searchParams.rooms || 1) - 1) }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm disabled:opacity-30"
                                disabled={(searchParams.rooms || 1) <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-6 text-center font-bold text-slate-900 text-sm">{searchParams.rooms || 1}</span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, rooms: (searchParams.rooms || 1) + 1 }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Adults Section */}
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <Users className="w-4 h-4 text-slate-400" />
                                <p className="text-sm font-bold text-slate-900">Adults</p>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium">Ages 17 years or above</p>
                            </div>
                            <div className="flex items-center gap-4 bg-slate-50 p-1 rounded-xl border border-slate-100">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, adults: Math.max(1, (searchParams.adults || 1) - 1) }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm disabled:opacity-30"
                                disabled={(searchParams.adults || 1) <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-6 text-center font-bold text-slate-900 text-sm">{searchParams.adults || 1}</span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, adults: (searchParams.adults || 1) + 1 }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Children Section */}
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <Users className="w-4 h-4 text-slate-400" />
                                <p className="text-sm font-bold text-slate-900">Children</p>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium">Ages 0 to 16 years</p>
                            </div>
                            <div className="flex items-center gap-4 bg-slate-50 p-1 rounded-xl border border-slate-100">
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, children: Math.max(0, (searchParams.children || 0) - 1) }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm disabled:opacity-30"
                                disabled={(searchParams.children || 0) <= 0}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-6 text-center font-bold text-slate-900 text-sm">{searchParams.children || 0}</span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setSearchParams({ ...searchParams, children: (searchParams.children || 0) + 1 }); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <button 
                            onClick={() => setIsGuestPickerOpen(false)}
                            className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, origin: e.target.value })}
                      value={searchParams.origin || ''}
                    >
                      <option value="">Select Origin</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <select 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
                      onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                      value={searchParams.destination || ''}
                    >
                      <option value="">Select Destination</option>
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {activeTab !== 'hotel' && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {activeTab === 'flight' ? 'Departure' : 'Date'}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="date" 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    onChange={(e) => setSearchParams({ ...searchParams, date: e.target.value })}
                    value={searchParams.date || ''}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            )}

            {activeTab === 'flight' && searchParams.returnDate !== undefined && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Return</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="date" 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    onChange={(e) => setSearchParams({ ...searchParams, returnDate: e.target.value })}
                    value={searchParams.returnDate || ''}
                    min={searchParams.date || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            )}

            {activeTab === 'cab' && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="time" 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    onChange={(e) => setSearchParams({ ...searchParams, pickupTime: e.target.value })}
                    value={searchParams.pickupTime || ''}
                  />
                </div>
              </div>
            )}

            <div className={cn(
              "flex items-end", 
              activeTab === 'hotel' ? "md:col-span-2 lg:col-span-1" : 
              (activeTab === 'flight' || activeTab === 'cab') ? "md:col-span-2 lg:col-span-1" : 
              "md:col-span-2 lg:col-span-2"
            )}>
              <button 
                onClick={onSearch}
                disabled={isSearching}
                className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-100 disabled:opacity-50"
              >
                {isSearching ? <Sparkles className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                {activeTab === 'hotel' ? 'Search Hotels' : 'Search'}
              </button>
            </div>
          </div>

          {activeTab === 'hotel' && searchParams.destination && searchParams.date && searchParams.checkOutDate && (
            <div className="mt-6 p-4 bg-orange-50/50 border border-orange-100 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm">
                  <HotelIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Booking Summary</h3>
                  <p className="text-sm text-slate-500">
                    Stay in <span className="text-slate-900 font-semibold">{searchParams.destination}</span> from <span className="text-slate-900 font-semibold">{searchParams.date}</span> to <span className="text-slate-900 font-semibold">{searchParams.checkOutDate}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {getGuestSummary()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Rooms</p>
                  <p className="font-bold text-slate-900">{searchParams.rooms || 1}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Adults</p>
                  <p className="font-bold text-slate-900">{searchParams.adults || 1}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Children</p>
                  <p className="font-bold text-slate-900">{searchParams.children || 0}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'flight' && searchParams.origin && searchParams.destination && searchParams.date && (
            <div className="mt-6 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                  <Plane className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Flight Summary</h3>
                  <p className="text-sm text-slate-500">
                    Flying from <span className="text-slate-900 font-semibold">{searchParams.origin}</span> to <span className="text-slate-900 font-semibold">{searchParams.destination}</span> on <span className="text-slate-900 font-semibold">{searchParams.date}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {getGuestSummary()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Adults</p>
                  <p className="font-bold text-slate-900">{searchParams.adults || 1}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Children</p>
                  <p className="font-bold text-slate-900">{searchParams.children || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Infants</p>
                  <p className="font-bold text-slate-900">{searchParams.infants || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Class</p>
                  <p className="font-bold text-blue-600">{searchParams.travelClass || 'Economy'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
