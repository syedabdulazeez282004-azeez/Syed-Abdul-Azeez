import React, { useRef } from 'react';
import { X, Download, Plane, Hotel, Train, Bus, MapPin, Calendar, User, CreditCard, Ticket, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeFormat } from '../lib/utils';
import jsPDF from 'jspdf';
import domtoimage from 'dom-to-image-more';
import { Booking } from '../types';

interface BookingDetailsModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({ booking, onClose }) => {
  const ticketRef = useRef<HTMLDivElement>(null);

  if (!booking) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'flight': return <Plane className="w-6 h-6" />;
      case 'hotel': return <Hotel className="w-6 h-6" />;
      case 'train': return <Train className="w-6 h-6" />;
      case 'bus': return <Bus className="w-6 h-6" />;
      case 'cab': return <Car className="w-6 h-6" />;
      default: return <Plane className="w-6 h-6" />;
    }
  };

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    
    try {
      // Use dom-to-image-more which handles modern CSS (like oklch) better than html2canvas
      const dataUrl = await domtoimage.toPng(ticketRef.current, {
        bgcolor: '#ffffff',
        width: ticketRef.current.offsetWidth * 2,
        height: ticketRef.current.offsetHeight * 2,
        style: {
          transform: 'scale(2)',
          transformOrigin: 'top left',
          width: ticketRef.current.offsetWidth + 'px',
          height: ticketRef.current.offsetHeight + 'px',
          fontFamily: 'Inter, sans-serif',
        }
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`GoTravel_Ticket_${booking.pnr || booking.id}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF', error);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Ticket className="w-5 h-5 text-primary" />
              Booking Details
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Ticket Preview */}
            <div ref={ticketRef} id="ticket-preview" className="bg-[#ffffff] border-2 border-[#f1f5f9] rounded-3xl overflow-hidden">
              {/* Ticket Header */}
              <div className="bg-primary p-6 text-[#ffffff] flex justify-between items-center">
                <div className="flex items-center gap-2">
                  {booking.type === 'cab' ? <Car className="w-6 h-6" color="#ffffff" /> : <Plane className="w-6 h-6" color="#ffffff" />}
                  <span className="text-xl font-bold">GoTravel</span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase opacity-80 tracking-widest">E-Ticket / Voucher</p>
                  <p className="text-lg font-mono font-bold tracking-tighter">{booking.pnr || 'N/A'}</p>
                </div>
              </div>

              {/* Ticket Body */}
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-primary">
                      {getIcon(booking.type)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold capitalize">{booking.type} Booking</h3>
                      <p className="text-[#64748b] text-sm">Confirmed on {safeFormat(booking.bookingDate, 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="px-4 py-1.5 bg-[#dcfce7] text-[#15803d] rounded-full text-xs font-bold uppercase">
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 py-8 border-y border-[#f1f5f9] border-dashed">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Traveler Details</p>
                      <div className="space-y-2">
                        {booking.travelers.map((t, i) => (
                          <div key={i} className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2 text-[#334155]">
                              <User className="w-4 h-4" color="#94a3b8" />
                              <span className="font-semibold text-sm">{t.name}</span>
                              <span className="text-[10px] text-[#94a3b8] uppercase font-bold">({t.gender}, {t.age}y)</span>
                            </div>
                            {t.seatNumber && (
                              <div className="ml-6 flex items-center gap-1">
                                <span className="text-[10px] text-[#94a3b8] uppercase font-bold">Seat:</span>
                                <span className="text-xs font-bold text-primary">{t.seatNumber}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Accommodation / Vehicle Info</p>
                      <p className="font-semibold text-[#334155] text-sm">
                        {booking.type === 'hotel' 
                          ? (booking.details?.selectedRoom?.type || 'Standard Room')
                          : booking.type === 'cab'
                            ? (booking.details?.cab?.type || 'Standard Cab')
                            : (booking.travelers.length > 1 ? `${booking.travelers.length} Seats Booked` : (booking.seatNumber || 'Standard'))
                        }
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 text-right">
                    <div>
                      <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Payment Summary</p>
                      <p className="text-2xl font-bold text-primary">₹{booking.totalAmount.toLocaleString()}</p>
                      <p className="text-xs text-[#94a3b8]">Paid via {booking.details?.paymentMethod || 'Credit Card'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-1">Booking ID</p>
                      <p className="text-xs font-mono text-[#64748b]">{booking.id}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest">Journey Details</p>
                  <div className="bg-[#f8fafc] p-4 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5" color="var(--color-primary)" />
                      <div>
                        <p className="text-xs text-[#64748b]">Origin / Location</p>
                        <p className="font-bold">{booking.details?.origin || booking.details?.location || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="w-12 h-px bg-[#e2e8f0] border-t border-dashed border-[#94a3b8]"></div>
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <p className="text-xs text-[#64748b]">Destination</p>
                        <p className="font-bold">{booking.details?.destination || booking.details?.name || 'N/A'}</p>
                      </div>
                      <MapPin className="w-5 h-5" color="var(--color-primary)" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Footer */}
              <div className="bg-[#f8fafc] p-6 border-t border-[#f1f5f9] flex justify-between items-center">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-[#ffffff] rounded-lg border border-[#e2e8f0] flex items-center justify-center">
                    <CreditCard className="w-5 h-5" color="#94a3b8" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#94a3b8] uppercase">Support</p>
                    <p className="text-xs font-semibold">1800-GOTRAVEL</p>
                  </div>
                </div>
                <div className="text-[10px] text-[#94a3b8] text-right max-w-[200px]">
                  This is a computer generated document. No signature required. Subject to GoTravel terms and conditions.
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-4">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
            >
              <Download className="w-5 h-5" />
              Download Ticket (PDF)
            </button>
            <button
              onClick={() => window.print()}
              className="px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all"
            >
              Print
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
