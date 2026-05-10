import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Flame, Timer } from 'lucide-react';

export const PromotionBanner: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<{ hours: number, minutes: number, seconds: number }>({
    hours: 2,
    minutes: 45,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-gradient-to-r from-orange-600 via-red-600 to-yellow-600 text-white py-3 px-4 flex flex-wrap items-center justify-center gap-4 text-center sticky top-0 z-[60] shadow-2xl"
    >
      <div className="flex items-center gap-2">
        <Flame size={18} className="text-yellow-300 animate-pulse" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest italic drop-shadow-md">
          Aproveite Agora: O Conhecimento que Transforma Vidas!
        </span>
      </div>
      
      <div className="flex items-center gap-3 bg-black/20 px-4 py-1.5 rounded-full border border-white/20 backdrop-blur-sm">
        <Timer size={14} className="text-yellow-200" />
        <div className="flex gap-2 font-mono text-sm font-black text-white">
          <div className="flex flex-col items-center">
            <span>{String(timeLeft.hours).padStart(2, '0')}</span>
          </div>
          <span className="opacity-50">:</span>
          <div className="flex flex-col items-center">
            <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
          </div>
          <span className="opacity-50">:</span>
          <div className="flex flex-col items-center">
            <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
          </div>
        </div>
        <span className="text-[8px] uppercase font-black tracking-tighter text-yellow-100">Expira em</span>
      </div>
    </motion.div>
  );
};
