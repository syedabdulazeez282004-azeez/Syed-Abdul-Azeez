import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Eye, EyeOff, User, ShieldCheck } from 'lucide-react';

interface DemoLoginPageProps {
  onLogin: (user: { id: string; name: string; email: string; isLoggedIn: boolean }) => void;
  onSkip: () => void;
}

export const DemoLoginPage: React.FC<DemoLoginPageProps> = ({ onLogin, onSkip }) => {
  const [email, setEmail] = useState('demo@gotravel.com');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    // Simulate a small delay for "loading" feel
    setTimeout(() => {
      const demoUser = {
        id: "demo123",
        name: "Demo User",
        email: email,
        isLoggedIn: true
      };
      
      if (rememberMe) {
        localStorage.setItem('gotravel_demo_user', JSON.stringify(demoUser));
      }
      
      onLogin(demoUser);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-50/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl shadow-orange-900/10 overflow-hidden border border-slate-100"
      >
        <div className="p-8 md:p-10">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 bg-orange-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-lg shadow-orange-600/30 rotate-3">
              <LogIn className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome to GoTravel</h1>
            <p className="text-slate-500 font-medium">Use demo credentials to explore the app</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Email / Username</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-600 transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <input 
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-orange-600 focus:bg-white outline-none transition-all font-medium text-slate-900"
                  placeholder="Enter demo email"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-600 transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-orange-600 focus:bg-white outline-none transition-all font-medium text-slate-900"
                  placeholder="Enter demo password"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="w-5 h-5 border-2 border-slate-200 rounded-md peer-checked:bg-orange-600 peer-checked:border-orange-600 transition-all" />
                  <svg className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">Remember Me</span>
              </label>
            </div>

            {/* Buttons */}
            <div className="space-y-3 pt-2">
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-orange-600/20 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Login as Demo User</>
                )}
              </button>
              
              <button 
                type="button"
                onClick={onSkip}
                className="w-full py-4 bg-white hover:bg-slate-50 text-slate-600 rounded-2xl font-bold text-lg border-2 border-slate-100 transition-all active:scale-[0.98]"
              >
                Skip Login
              </button>
            </div>
          </form>

          {/* Footer Text */}
          <div className="mt-8 text-center">
            <p className="text-xs text-slate-400 font-medium bg-slate-50 py-2 px-4 rounded-full inline-block">
              This is a demo login. No real authentication is required.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
