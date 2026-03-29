import React, { useState, useRef, useEffect } from 'react';
import { Users, Minus, Plus, ChevronDown, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TravellerClassSelectorProps {
  adults: number;
  childrenCount: number;
  infants: number;
  travelClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  onApply: (data: { adults: number; children: number; infants: number; travelClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class' }) => void;
}

export const TravellerClassSelector: React.FC<TravellerClassSelectorProps> = ({
  adults: initialAdults,
  childrenCount: initialChildren,
  infants: initialInfants,
  travelClass: initialClass,
  onApply
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [adults, setAdults] = useState(initialAdults || 1);
  const [children, setChildren] = useState(initialChildren || 0);
  const [infants, setInfants] = useState(initialInfants || 0);
  const [selectedClass, setSelectedClass] = useState(initialClass || 'Economy');
  const [error, setError] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const validate = () => {
    if (infants > adults) {
      setError("Number of infants cannot exceed number of adults");
      return false;
    }
    if (adults < 1) {
      setError("At least 1 adult is required");
      return false;
    }
    if (adults > 9) {
      setError("Maximum 9 adults allowed");
      return false;
    }
    if (children > 6) {
      setError("Maximum 6 children allowed");
      return false;
    }
    if (infants > 4) {
      setError("Maximum 4 infants allowed");
      return false;
    }
    setError(null);
    return true;
  };

  const handleApply = () => {
    if (validate()) {
      onApply({ adults, children, infants, travelClass: selectedClass });
      setIsOpen(false);
    }
  };

  const handleReset = () => {
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setSelectedClass('Economy');
    setError(null);
  };

  const getSummary = () => {
    const total = adults + children + infants;
    const travellersText = `${total} Traveller${total !== 1 ? 's' : ''}`;
    return `${travellersText}, ${selectedClass}`;
  };

  const PillSelector = ({ label, sublabel, value, onChange, options }: any) => (
    <div className="py-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-bold text-slate-900">{label}</p>
          <p className="text-[10px] text-slate-400 font-medium">{sublabel}</p>
        </div>
        <div className="flex items-center gap-2">
          {value > options[options.length - 2].value && (
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg animate-pulse">
              {value} Selected
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt: any) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "w-9 h-9 rounded-xl text-xs font-bold transition-all border flex items-center justify-center",
              (value === opt.value || (opt.isPlus && value >= opt.value))
                ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100" 
                : "bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600"
            )}
          >
            {opt.label}
          </button>
        ))}
        <div className="flex items-center gap-1 ml-auto bg-slate-50 p-1 rounded-xl border border-slate-100">
          <button 
            onClick={() => onChange(Math.max(options[0].value, value - 1))}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm disabled:opacity-30"
            disabled={value <= options[0].value}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-5 text-center font-bold text-slate-900 text-[10px]">{value}</span>
          <button 
            onClick={() => onChange(value + 1)}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );

  const adultOptions = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: '5', value: 5 },
    { label: '6', value: 6 },
    { label: '7', value: 7 },
    { label: '8', value: 8 },
    { label: '9', value: 9 },
  ];

  const childOptions = [
    { label: '0', value: 0 },
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
    { label: '5', value: 5 },
    { label: '6', value: 6 },
  ];

  const infantOptions = [
    { label: '0', value: 0 },
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 },
  ];

  const classes: ('Economy' | 'Premium Economy' | 'Business' | 'First Class')[] = [
    'Economy', 'Premium Economy', 'Business', 'First Class'
  ];

  return (
    <div className="relative" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full pl-10 pr-10 py-3 bg-slate-50 border rounded-xl cursor-pointer transition-all flex items-center justify-between min-h-[50px]",
          isOpen ? "border-primary ring-2 ring-orange-100" : "border-slate-200 hover:border-slate-300"
        )}
      >
        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <span className="text-sm font-semibold text-slate-700 truncate">
          {getSummary()}
        </span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform shrink-0 ml-2", isOpen && "rotate-180")} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 md:left-0 mt-2 p-6 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50 min-w-[320px] md:min-w-[400px]"
          >
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Travellers</h3>
                <div className="divide-y divide-slate-100">
                  <PillSelector 
                    label="Adults" 
                    sublabel="18+ years" 
                    value={adults} 
                    onChange={setAdults}
                    options={adultOptions}
                  />
                  <PillSelector 
                    label="Children" 
                    sublabel="2y - 15y" 
                    value={children} 
                    onChange={setChildren}
                    options={childOptions}
                  />
                  <PillSelector 
                    label="Infants" 
                    sublabel="Below 2y" 
                    value={infants} 
                    onChange={setInfants}
                    options={infantOptions}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Travel Class</h3>
                <div className="grid grid-cols-2 gap-2">
                  {classes.map((cls) => (
                    <button
                      key={cls}
                      onClick={() => setSelectedClass(cls)}
                      className={cn(
                        "px-4 py-2.5 rounded-xl text-xs font-bold transition-all border",
                        selectedClass === cls 
                          ? "bg-blue-50 border-blue-200 text-blue-600 shadow-sm" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-bold animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button 
                  onClick={handleReset}
                  className="flex-1 py-3 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all"
                >
                  Reset
                </button>
                <button 
                  onClick={handleApply}
                  className="flex-[2] py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
                >
                  APPLY
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
