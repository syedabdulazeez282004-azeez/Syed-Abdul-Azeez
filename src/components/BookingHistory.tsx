import React, { useState } from 'react';
import { History, Plane, Hotel, Train, Bus, ChevronRight, Ticket, Car } from 'lucide-react';
import { motion } from 'motion/react';
import { safeFormat } from '../lib/utils';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Booking } from '../types';
import { BookingDetailsModal } from './BookingDetailsModal';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BookingHistoryProps {
  bookings: Booking[];
  onBack: () => void;
}

export const BookingHistory: React.FC<BookingHistoryProps> = ({ bookings, onBack }) => {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'flight' | 'hotel' | 'train' | 'bus' | 'cab'>('all');

  const getIcon = (type: string) => {
    switch (type) {
      case 'flight': return <Plane className="w-6 h-6 text-primary" />;
      case 'hotel': return <Hotel className="w-6 h-6 text-primary" />;
      case 'train': return <Train className="w-6 h-6 text-primary" />;
      case 'bus': return <Bus className="w-6 h-6 text-primary" />;
      case 'cab': return <Car className="w-6 h-6 text-primary" />;
      default: return <Plane className="w-6 h-6 text-primary" />;
    }
  };

  const filteredBookings = activeFilter === 'all' 
    ? bookings 
    : bookings.filter(b => b.type === activeFilter);

  const tabs = [
    { id: 'all', label: 'All', icon: <History className="w-4 h-4" /> },
    { id: 'flight', label: 'Flights', icon: <Plane className="w-4 h-4" /> },
    { id: 'hotel', label: 'Hotels', icon: <Hotel className="w-4 h-4" /> },
    { id: 'train', label: 'Trains', icon: <Train className="w-4 h-4" /> },
    { id: 'bus', label: 'Buses', icon: <Bus className="w-4 h-4" /> },
    { id: 'cab', label: 'Cabs', icon: <Car className="w-4 h-4" /> },
  ];

  return (
    <motion.section 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-slate-900">My Bookings</h2>
        <button onClick={onBack} className="text-primary font-semibold self-start md:self-auto">Back to Search</button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all whitespace-nowrap",
              activeFilter === tab.id 
                ? "bg-primary text-white shadow-lg shadow-orange-100" 
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            )}
          >
            {tab.icon}
            {tab.label}
            <span className={cn(
              "ml-1 px-2 py-0.5 rounded-lg text-[10px]",
              activeFilter === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
            )}>
              {tab.id === 'all' ? bookings.length : bookings.filter(b => b.type === tab.id).length}
            </span>
          </button>
        ))}
      </div>

      {filteredBookings.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                  {getIcon(booking.type)}
                </div>
                <div>
                  <p className="font-bold text-lg capitalize">{booking.type} Booking</p>
                  <p className="text-xs text-slate-500">PNR: {booking.pnr}</p>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm font-bold text-slate-400 uppercase">Date</p>
                <p className="font-semibold">{safeFormat(booking.bookingDate, 'MMM dd, yyyy')}</p>
              </div>

              <div className="text-center">
                <p className="text-sm font-bold text-slate-400 uppercase">Amount</p>
                <p className="font-bold text-primary">₹{booking.totalAmount.toLocaleString()}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold uppercase",
                    booking.status === 'confirmed' ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
                  )}>
                    {booking.status}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedBooking(booking)}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-primary rounded-xl font-bold hover:bg-orange-100 transition-all text-sm"
                >
                  <Ticket className="w-4 h-4" />
                  View Details
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <History className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">
            {activeFilter === 'all' 
              ? "No bookings found yet." 
              : `No ${activeFilter} bookings found yet.`}
          </p>
        </div>
      )}

      <BookingDetailsModal 
        booking={selectedBooking} 
        onClose={() => setSelectedBooking(null)} 
      />
    </motion.section>
  );
};
