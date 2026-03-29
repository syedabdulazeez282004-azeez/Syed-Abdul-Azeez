import React from 'react';
import { Home, History, Tag, User } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface BottomNavProps {
  activeScreen: 'home' | 'bookings' | 'offers' | 'profile';
  setActiveScreen: (screen: 'home' | 'bookings' | 'offers' | 'profile') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between z-50">
      {[
        { id: 'home', icon: Home, label: 'Home' },
        { id: 'bookings', icon: History, label: 'Bookings' },
        { id: 'offers', icon: Tag, label: 'Offers' },
        { id: 'profile', icon: User, label: 'Profile' },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveScreen(item.id as any)}
          className={cn(
            "flex flex-col items-center gap-1 transition-all",
            activeScreen === item.id ? "text-primary" : "text-slate-400"
          )}
        >
          <item.icon className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
        </button>
      ))}
    </div>
  );
};
