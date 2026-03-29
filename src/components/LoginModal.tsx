import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, LogIn, Shield, Chrome } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (method: 'google' | 'anonymous') => void;
  isLoggingIn: boolean;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin, isLoggingIn }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-primary">
                  <LogIn className="w-6 h-6" />
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to GoTravel</h2>
              <p className="text-slate-500 mb-8">Sign in to book your next adventure and manage your trips.</p>

              <div className="space-y-4">
                <button 
                  onClick={() => onLogin('google')}
                  disabled={isLoggingIn}
                  className="w-full py-4 px-6 bg-white border-2 border-slate-100 rounded-2xl font-bold text-slate-700 hover:border-primary hover:bg-orange-50 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <Chrome className="w-5 h-5 text-primary" />
                  {isLoggingIn ? 'Connecting...' : 'Continue with Google'}
                </button>
              </div>

              <p className="mt-8 text-center text-xs text-slate-400">
                By continuing, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
