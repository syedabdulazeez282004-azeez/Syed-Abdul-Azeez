import React from 'react';
import { Plane } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-12 px-4 mt-20 mb-20 md:mb-0">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Plane className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">GoTravel</span>
          </div>
          <p className="text-slate-500 max-w-sm">
            Your one-stop destination for all things travel. Book flights, hotels, trains, and more with ease and confidence.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-slate-500 text-sm">
            <li className="hover:text-primary cursor-pointer">About Us</li>
            <li className="hover:text-primary cursor-pointer">Terms & Conditions</li>
            <li className="hover:text-primary cursor-pointer">Privacy Policy</li>
            <li className="hover:text-primary cursor-pointer">Support</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Connect</h4>
          <ul className="space-y-2 text-slate-500 text-sm">
            <li className="hover:text-primary cursor-pointer">Twitter</li>
            <li className="hover:text-primary cursor-pointer">Instagram</li>
            <li className="hover:text-primary cursor-pointer">Facebook</li>
            <li className="hover:text-primary cursor-pointer">LinkedIn</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-100 text-center text-slate-400 text-xs">
        © 2026 GoTravel Inc. All rights reserved.
      </div>
    </footer>
  );
};
