import React from 'react';
import { Sparkles, TrendingUp, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface RecommendationsProps {
  recommendations: any[];
}

export const Recommendations: React.FC<RecommendationsProps> = ({ recommendations }) => {
  return (
    <section className="mb-12">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">AI Recommendations for You</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recommendations.length > 0 ? recommendations.map((rec, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
              <TrendingUp className="w-6 h-6 text-primary group-hover:text-white" />
            </div>
            <h3 className="text-xl font-bold mb-2">{rec.destination}</h3>
            <p className="text-slate-500 text-sm mb-4 line-clamp-2">{rec.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-primary font-bold">From ${rec.estimatedPrice}</span>
              <button className="p-2 bg-slate-100 rounded-full group-hover:bg-primary group-hover:text-white transition-all">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )) : (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-3xl" />
          ))
        )}
      </div>
    </section>
  );
};
