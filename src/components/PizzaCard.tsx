import React from 'react';
import { Pizza } from '../types';
import { Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';

interface PizzaCardProps {
  pizza: Pizza;
  onAddToCart: (pizza: Pizza) => void;
  key?: string;
}

export default function PizzaCard({ pizza, onAddToCart }: PizzaCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-3xl overflow-hidden shadow-2xl group flex flex-col justify-between"
      id={`pizza-card-${pizza.id}`}
    >
      <div className="relative overflow-hidden aspect-[4/3] bg-white/5">
        <img
          src={pizza.image}
          alt={pizza.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-3 left-3 bg-amber-500 text-slate-950 font-black text-[9px] tracking-wider uppercase px-2.5 py-1 rounded-lg shadow-md border border-amber-400/30 flex items-center gap-1.5">
          <span className="animate-pulse">🔥</span>
          <span>Cuite au feu de bois</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <h3 className="text-xl font-sans font-bold text-slate-900 tracking-tight group-hover:text-[#E63946] transition-colors leading-snug">
              {pizza.name}
            </h3>
            
            {/* Elegant Premium Price Design */}
            <div className="bg-[#E63946]/5 border border-[#E63946]/20 px-3 py-1 rounded-2xl flex flex-col items-end shrink-0 shadow-xs">
              <span className="text-[7px] text-[#E63946] font-black tracking-widest uppercase">TARIF UNIQUE</span>
              <span className="text-[#E63946] font-black tracking-tight text-base font-mono">
                {pizza.price.toLocaleString('fr-FR')} <span className="text-[10px] font-sans font-extrabold">F</span>
              </span>
            </div>
          </div>
          <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed mb-6 font-sans">
            {pizza.description}
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onAddToCart(pizza)}
          className="w-full flex items-center justify-center gap-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white font-bold py-3 px-4 rounded-2xl transition-all shadow-lg shadow-[#E63946]/10 cursor-pointer"
          id={`add-to-cart-${pizza.id}`}
        >
          <ShoppingBag size={18} />
          <span>Commander</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
