import React from 'react';
import { Plane, History, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User as FirebaseUser } from 'firebase/auth';

interface NavbarProps {
  user: {
    uid?: string;
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  } | null;
  bookingsCount: number;
  showProfile: boolean;
  setShowProfile: (show: boolean) => void;
  showBookings: boolean;
  setShowBookings: (show: boolean) => void;
  onLogin: () => void;
  onLogout: () => void;
  onHome: () => void;
  isLoggingIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  bookingsCount,
  showProfile,
  setShowProfile,
  showBookings,
  setShowBookings,
  onLogin,
  onLogout,
  onHome,
  isLoggingIn
}) => {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onHome}>
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
            <Plane className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">GoTravel</span>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowBookings(!showBookings)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors relative"
              >
                <History className="w-5 h-5 text-slate-600" />
                {bookingsCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-white text-[10px] flex items-center justify-center rounded-full">
                    {bookingsCount}
                  </span>
                )}
              </button>
              <div className="relative group">
                <button 
                  onClick={() => setShowProfile(!showProfile)}
                  className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-200 hover:border-primary transition-all"
                >
                  <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'Traveler'}`} alt="Profile" referrerPolicy="no-referrer" />
                </button>
                
                <AnimatePresence>
                  {showProfile && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <img className="w-12 h-12 rounded-full" src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'Traveler'}`} alt="" referrerPolicy="no-referrer" />
                        <div>
                          <p className="font-semibold text-slate-900">{user.displayName || 'Traveler'}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <button className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-sm flex items-center gap-2">
                          <User className="w-4 h-4" /> Edit Profile
                        </button>
                        <button onClick={onLogout} className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600 rounded-lg text-sm flex items-center gap-2">
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <button 
              onClick={onLogin}
              disabled={isLoggingIn}
              className="px-6 py-2 bg-primary text-white rounded-full font-semibold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoggingIn ? 'Logging in...' : 'Login'}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
