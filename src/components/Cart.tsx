import { CartItem, Pizza } from '../types';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (pizzaId: string, delta: number) => void;
  onRemoveItem: (pizzaId: string) => void;
  total: number;
}

export default function Cart({ items, onUpdateQuantity, onRemoveItem, total }: CartProps) {
  if (items.length === 0) {
    return (
      <div className="glass rounded-[2rem] p-8 text-center shadow-2xl" id="empty-cart-container">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200">
          <ShoppingBag className="text-slate-500" size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">Votre panier est vide</h3>
        <p className="text-slate-500 text-sm max-w-xs mx-auto mb-4">
          Sélectionnez de délicieuses pizzas dans le catalogue ci-dessus pour composer votre commande !
        </p>
      </div>
    );
  }

  return (
    <div className="glass-red rounded-[2rem] p-6 shadow-2xl" id="cart-container">
      <h2 className="text-xl font-black uppercase text-[#E63946] mb-6 tracking-tight flex items-center gap-2">
        <ShoppingBag className="text-[#E63946]" size={20} />
        Mon Panier d'Achat
      </h2>

      <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-black/5 scrollbar-track-transparent">
        <AnimatePresence initial={false}>
          {items.map(({ pizza, quantity }) => (
            <motion.div
              key={pizza.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-4 py-3 border-b border-[#E63946]/10 last:border-0"
              id={`cart-item-${pizza.id}`}
            >
              <img
                src={pizza.image}
                alt={pizza.name}
                className="w-16 h-16 object-cover rounded-2xl border border-slate-200"
                referrerPolicy="no-referrer"
              />

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">{pizza.name}</h4>
                <p className="text-xs text-slate-800 font-mono mt-0.5 font-bold">
                  {(pizza.price * quantity).toLocaleString('fr-FR')} F CFA
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-2 bg-white/90 px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(pizza.id, -1)}
                  className="text-slate-500 hover:text-[#E63946] transition-colors cursor-pointer"
                  id={`decrease-qty-${pizza.id}`}
                >
                  <Minus size={14} />
                </button>
                <span className="text-slate-800 text-xs font-bold font-mono px-1 w-4 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(pizza.id, 1)}
                  className="text-slate-500 hover:text-[#E63946] transition-colors cursor-pointer"
                  id={`increase-qty-${pizza.id}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => onRemoveItem(pizza.id)}
                className="p-2 text-slate-400 hover:text-[#E63946] rounded-xl transition-colors cursor-pointer"
                id={`remove-item-${pizza.id}`}
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-5 border-t border-[#E63946]/20 flex items-center justify-between">
        <span className="text-slate-600 text-xs font-bold uppercase tracking-wider">Sous-total</span>
        <span className="text-[#E63946] font-black font-mono text-xl">{total.toLocaleString('fr-FR')} F CFA</span>
      </div>
    </div>
  );
}
