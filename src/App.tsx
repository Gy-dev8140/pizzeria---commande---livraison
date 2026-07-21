import React, { useState, useEffect } from 'react';
import { Pizza, CartItem, Order } from './types';
import PizzaCard from './components/PizzaCard';
import Cart from './components/Cart';
import CheckoutForm from './components/CheckoutForm';
import WhatsAppButton from './components/WhatsAppButton';
import {
  Sparkles,
  Phone,
  Clock,
  Copy,
  Check,
  ChevronRight,
  Pizza as PizzaIcon,
  ShoppingBag,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Import generated brand assets
// @ts-ignore
import heroImg from './assets/images/pizzeria_hero_1784588233269.jpg';
// @ts-ignore
import logoImg from './assets/images/pizzeria_logo_1784588248059.jpg';

export default function App() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [currentView, setCurrentView] = useState<'catalog' | 'cart' | 'checkout'>('catalog');

  // Initialize cart and active order from local storage
  useEffect(() => {
    const savedCart = localStorage.getItem('pizzeria_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error(e);
      }
    }

    const savedOrder = localStorage.getItem('pizzeria_active_order');
    if (savedOrder) {
      try {
        setActiveOrder(JSON.parse(savedOrder));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Fetch pizza catalog from API
  useEffect(() => {
    const loadPizzas = async () => {
      try {
        const response = await fetch('/api/pizzas');
        if (response.ok) {
          const data = await response.json();
          setPizzas(data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des pizzas:', error);
      }
    };
    loadPizzas();
  }, []);

  // Save cart to local storage
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('pizzeria_cart', JSON.stringify(newCart));
  };

  // Cart operations
  const handleAddToCart = (pizza: Pizza) => {
    const existingIndex = cart.findIndex((item) => item.pizza.id === pizza.id);
    let updated = [...cart];
    if (existingIndex > -1) {
      updated[existingIndex].quantity += 1;
      saveCart(updated);
    } else {
      updated = [...cart, { pizza, quantity: 1 }];
      saveCart(updated);
    }

    // Direct the user directly to the dedicated checkout/form page!
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateQuantity = (pizzaId: string, delta: number) => {
    const existingIndex = cart.findIndex((item) => item.pizza.id === pizzaId);
    if (existingIndex === -1) return;

    const updated = [...cart];
    updated[existingIndex].quantity += delta;

    if (updated[existingIndex].quantity <= 0) {
      handleRemoveItem(pizzaId);
    } else {
      saveCart(updated);
    }
  };

  const handleRemoveItem = (pizzaId: string) => {
    const filtered = cart.filter((item) => item.pizza.id !== pizzaId);
    saveCart(filtered);
  };

  const calculateTotal = () => {
    return cart.reduce((acc, curr) => acc + curr.pizza.price * curr.quantity, 0);
  };

  // Submit Order
  const handleCheckoutSubmit = async (formData: {
    type: any;
    customerName: string;
    phone: string;
    urgency: any;
    neighborhood?: string;
    gpsCoordinates?: { latitude: number; longitude: number };
    gpsLink?: string;
  }) => {
    setIsSubmitting(true);
    try {
      const orderData = {
        ...formData,
        items: cart.map((item) => ({
          pizzaId: item.pizza.id,
          name: item.pizza.name,
          quantity: item.quantity,
          price: item.pizza.price,
        })),
        total: calculateTotal(),
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const order = await response.json();
        setActiveOrder(order);
        localStorage.setItem('pizzeria_active_order', JSON.stringify(order));
        
        // Clear cart
        saveCart([]);

        // Build WhatsApp text and auto-redirect
        const getUrgencyLabel = (u: string) => {
          switch (u) {
            case 'very_urgent': return '🔴 Très urgent';
            case 'fast': return '🟡 Rapide';
            default: return '🟢 Normal';
          }
        };

        const getReceptionLabel = (t: string) => {
          return t === 'delivery' ? '🏍️ Livraison' : '🎒 Retrait sur place';
        };

        let message = `🍕 *NOUVELLE COMMANDE DE PIZZA* 🍕\n`;
        message += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        message += `👤 *Client :* ${order.customerName}\n`;
        message += `📞 *Téléphone :* ${order.phone}\n`;
        message += `🚀 *Urgence :* ${getUrgencyLabel(order.urgency)}\n`;
        message += `📍 *Mode :* ${getReceptionLabel(order.type)}\n`;

        if (order.type === 'delivery') {
          message += `🏠 *Quartier :* ${order.neighborhood || 'Non spécifié'}\n`;
          if (order.gpsLink) {
            message += `🗺️ *Position GPS :* ${order.gpsLink}\n`;
          }
        }

        message += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `📋 *DÉTAILS DES PIZZAS :*\n`;
        
        order.items.forEach((item: any) => {
          message += `• ${item.quantity}x _${item.name}_ (${(item.price * item.quantity).toLocaleString('fr-FR')} F CFA)\n`;
        });

        message += `━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `💰 *TOTAL À PAYER :* *${order.total.toLocaleString('fr-FR')} F CFA*\n\n`;
        message += `ℹ️ _Commande générée le ${new Date(order.date).toLocaleDateString('fr-FR')} à ${new Date(order.date).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}_\n`;
        message += `Merci de valider et de lancer la préparation ! 🙏`;

        const encoded = encodeURIComponent(message);
        const waUrl = `https://api.whatsapp.com/send?phone=22897458140&text=${encoded}`;
        
        // Automatically open WhatsApp in a new tab
        window.open(waUrl, '_blank');
      } else {
        alert('Erreur lors de la validation de la commande. Veuillez réessayer.');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewOrder = () => {
    setActiveOrder(null);
    localStorage.removeItem('pizzeria_active_order');
    setCurrentView('catalog');
  };

  const handleCopyOrderNumber = () => {
    if (!activeOrder) return;
    navigator.clipboard.writeText(activeOrder.orderNumber);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const scrollToCatalog = () => {
    setCurrentView('catalog');
    setTimeout(() => {
      const el = document.getElementById('catalog-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] bg-mesh text-slate-800 flex flex-col font-sans" id="app-root-container">
      
      {/* Navigation Header */}
      <header className="sticky top-0 z-30 glass border-b border-slate-200/80 px-4 md:px-8 py-3.5" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 md:gap-0 items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={logoImg}
              alt="Pizzeria Logo"
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 cursor-pointer"
              referrerPolicy="no-referrer"
              onClick={() => {
                setCurrentView('catalog');
                if (activeOrder) handleNewOrder();
              }}
            />
            
          </div>

          <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
            {/* Page Navigation Tabs */}
            <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                onClick={() => {
                  setCurrentView('catalog');
                  if (activeOrder) handleNewOrder();
                }}
                className={`py-1.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  currentView === 'catalog' && !activeOrder
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id="nav-catalog"
              >
                Menu
              </button>
              <button
                onClick={() => {
                  setCurrentView('cart');
                  if (activeOrder) handleNewOrder();
                }}
                className={`py-1.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'cart' && !activeOrder
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id="nav-cart"
              >
                <span>Mon Panier</span>
                {cart.length > 0 && (
                  <span className="bg-[#E63946] text-white text-[10px] h-5 w-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                    {cart.reduce((acc, curr) => acc + curr.quantity, 0)}
                  </span>
                )}
              </button>
            </nav>

            {/* Live TIKTOK Button */}
            <a
              href="https://www.tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-[#E63946] text-white text-xs font-black uppercase tracking-wider hover:bg-[#E63946]/90 transition-all shadow-md hover:shadow-lg cursor-pointer border border-white/10"
              id="btn-live-tiktok"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span>Live TikTok</span>
            </a>

            {/* Delivery Contact Info Badge */}
            {/* <span className="hidden lg:inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
               Commandes : +228 97458140
             </span> */}
          </div>
        </div>
      </header>

      {/* Main Container Flow */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeOrder ? (
            /* Checkout Success Screen - Page 3 */
            <motion.div
              key="success-order-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto w-full px-4 py-16 md:py-24 text-center space-y-8"
              id="success-screen"
            >
              <div className="w-20 h-20 bg-emerald-100 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-2xl">
                <CheckCircle2 size={44} className="animate-bounce" />
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Commande Enregistrée !</h1>
                <p className="text-slate-600 text-sm max-w-lg mx-auto">
                  Votre commande a été enregistrée avec succès. Notre équipe vous contactera rapidement par téléphone pour validation finale.
                </p>
              </div>

              {/* Order Quick Ticket Card */}
              <div className="glass border border-slate-200 rounded-3xl p-6 text-left space-y-4 max-w-md mx-auto shadow-2xl">
                <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Numéro de Commande</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-lg font-mono font-black text-[#E63946]">{activeOrder.orderNumber}</span>
                      <button
                        onClick={handleCopyOrderNumber}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Copier le numéro"
                      >
                        {isCopied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date & Heure</span>
                    <div className="text-slate-800 font-semibold text-xs mt-1">
                      {new Date(activeOrder.date).toLocaleDateString('fr-FR')} {new Date(activeOrder.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Items recap inside ticket */}
                <div className="space-y-2 text-xs">
                  {activeOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700 font-medium">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-mono font-bold">{(item.price * item.quantity).toLocaleString('fr-FR')} F CFA</span>
                    </div>
                  ))}
                </div>

                {/* Ticket Footer */}
                <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Payé</span>
                  <span className="text-base font-black font-mono text-slate-900">{activeOrder.total.toLocaleString('fr-FR')} F CFA</span>
                </div>
              </div>

              {/* WhatsApp Integration Block */}
              <div className="glass border border-[#25D366]/30 rounded-3xl p-6 max-w-md mx-auto space-y-4 shadow-2xl">
                <h3 className="text-emerald-600 font-black text-sm flex items-center justify-center gap-2">
                  <span className="text-base">🚀</span>
                  Étape Importante (Optionnel)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Afin d'accélérer le traitement, envoyez instantanément le résumé de votre commande à notre pizzeria sur WhatsApp !
                </p>
                
                <WhatsAppButton order={activeOrder} phoneNumber="+228 97 45 81 40" />
              </div>

              <div>
                <button
                  onClick={handleNewOrder}
                  className="text-slate-500 hover:text-slate-800 font-bold text-xs underline underline-offset-4 tracking-wider transition-colors cursor-pointer"
                  id="btn-new-order-reset"
                >
                  Passer une autre commande
                </button>
              </div>
            </motion.div>
          ) : currentView === 'catalog' ? (
            /* Catalogue / Accueil - Page 1 */
            <motion.div
              key="home-client-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              {/* Hero / Banner Block */}
              <section className="relative overflow-hidden py-16 md:py-24 px-4 md:px-8 border-b border-slate-200" id="hero-section">
                <div className="absolute inset-0 z-0">
                  <img
                    src={heroImg}
                    alt="Authentic wood oven and fresh pizza"
                    className="w-full h-full object-cover opacity-45"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#F9FAFB] via-[#F9FAFB]/40 to-transparent" />
                </div>

                <motion.div 
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="max-w-4xl mx-auto relative z-10 text-center space-y-6"
                >
                  <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-slate-900">
                    Savourez l'Authentique <br className="hidden md:inline" />
                    <span className="text-[#E63946]">Pizza Italienne</span> à Lomé
                  </h1>
                  
                  <p className="text-slate-600 text-sm md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                    Plus besoin de passer uniquement par TikTok Live ou d'attendre des réponses en message privé. Composez votre panier, cliquez sur commander et envoyez instantanément votre commande sur WhatsApp !
                  </p>

                  <div className="pt-4">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={scrollToCatalog}
                      className="bg-[#E63946] hover:bg-[#E63946]/90 text-white font-extrabold text-base py-4 px-8 rounded-2xl shadow-xl shadow-[#E63946]/10 flex items-center gap-2.5 mx-auto transition-colors cursor-pointer"
                    >
                      <span>Découvrir le menu</span>
                      <ArrowRight size={18} />
                    </motion.button>
                  </div>
                </motion.div>
              </section>

              

              {/* Main Ordering Workspace */}
              <section className="max-w-7xl mx-auto px-4 md:px-8 py-16" id="catalog-section">
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="border-b border-slate-200 pb-4 mb-8 text-center sm:text-left"
                >
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center justify-center sm:justify-start gap-2 uppercase">
                    <PizzaIcon className="text-[#E63946]" size={24} />
                    Nos Pizzas au Feu de Bois
                  </h2>
                  <p className="text-slate-500 text-xs mt-1">Sélectionnez vos pizzas préférées. Cliquez sur "Commander" pour remplir vos informations de livraison.</p>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  id="pizzas-catalog-grid"
                >
                  {pizzas.map((pizza) => (
                    <PizzaCard
                      key={pizza.id}
                      pizza={pizza}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </motion.div>
              </section>
            </motion.div>

            
          ) : currentView === 'cart' ? (
            /* Mon Panier - Page 2 */
            <motion.div
              key="cart-client-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-4xl mx-auto w-full px-4 md:px-8 py-12 space-y-8"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
                    <ShoppingBag className="text-[#E63946]" size={24} />
                    Mon Panier d'Achat
                  </h2>
                  <p className="text-slate-500 text-xs mt-1">Vérifiez vos pizzas sélectionnées avant de finaliser la commande.</p>
                </div>
                <button
                  onClick={() => {
                    setCurrentView('catalog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                >
                  ← Ajouter d'autres pizzas
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="text-4xl">🛒</div>
                  <h3 className="text-lg font-bold text-slate-800">Votre panier est vide</h3>
                  <p className="text-slate-500 text-sm max-w-md mx-auto">Sélectionnez de délicieuses pizzas fraîches sur notre catalogue pour commencer.</p>
                  <button
                    onClick={() => {
                      setCurrentView('catalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-[#E63946] text-white font-extrabold text-xs py-3.5 px-6 rounded-xl shadow-lg shadow-[#E63946]/10 inline-block cursor-pointer mt-2"
                  >
                    Voir les pizzas
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <Cart
                    items={cart}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={handleRemoveItem}
                    total={calculateTotal()}
                  />

                  {/* Flow Action to Checkout */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50 border border-slate-200 p-6 rounded-3xl mt-8">
                    <button
                      onClick={() => {
                        setCurrentView('catalog');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-slate-500 hover:text-slate-800 font-bold text-xs underline underline-offset-4 cursor-pointer"
                    >
                      ← Continuer mes achats
                    </button>
                    
                    <button
                      onClick={() => {
                        setCurrentView('checkout');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white font-black uppercase tracking-wider text-sm py-4 px-8 rounded-2xl shadow-xl shadow-red-900/10 cursor-pointer"
                    >
                      <span>Saisir mes informations de livraison</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* Checkout Form Page - Page 3 */
            <motion.div
              key="checkout-client-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-2xl mx-auto w-full px-4 py-12 space-y-8"
            >
              <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
                    <span className="text-[#E63946]">🏍️</span> Informations de Livraison
                  </h2>
                  <p className="text-slate-500 text-xs mt-1">Renseignez vos coordonnées de contact pour finaliser l'envoi WhatsApp.</p>
                </div>
                <button
                  onClick={() => {
                    setCurrentView('cart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                >
                  ← Revenir au panier
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="text-4xl">🛒</div>
                  <h3 className="text-lg font-bold text-slate-800">Votre panier est vide</h3>
                  <button
                    onClick={() => {
                      setCurrentView('catalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-[#E63946] text-white font-extrabold text-xs py-3 px-6 rounded-xl cursor-pointer"
                  >
                    Retour au menu
                  </button>
                </div>
              ) : (
                <CheckoutForm
                  cartItems={cart}
                  total={calculateTotal()}
                  onSubmit={handleCheckoutSubmit}
                  isSubmitting={isSubmitting}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quick Informative Bar */}
              <section className="glass border-y border-slate-200 py-6 px-4">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">🌾</span>
                    <h4 className="text-sm font-bold text-slate-800">Pâte Artisanale</h4>
                    <p className="text-xs text-slate-500">Pétrie chaque matin à Lomé Segbé avec amour.</p>
                  </div>
                  <div className="flex flex-col items-center gap-1 border-y md:border-y-0 md:border-x border-slate-200 py-4 md:py-0">
                    <span className="text-lg">🏍️</span>
                    <h4 className="text-sm font-bold text-slate-800">Livraison Rapide</h4>
                    <p className="text-xs text-slate-500">Segbé, Adidogomé et environs via coordonnées GPS.</p>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-lg">⚡</span>
                    <h4 className="text-sm font-bold text-slate-800">Commande WhatsApp</h4>
                    <p className="text-xs text-slate-500">Validation instantanée sur le +228 97 45 81 40.</p>
                  </div>
                </div>
              </section>

      {/* Beautiful, Rich & Clear Footer */}
      {!(currentView === 'checkout' && !activeOrder) && (
        <footer className="glass border-t border-slate-200/80 py-12 px-6 md:px-12 mt-16 rounded-t-[2.5rem]" id="app-footer">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-left pb-8">
            
            {/* Col 1: Brand details */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="font-black tracking-tight text-slate-900 text-lg uppercase">
                  Pizza d'Oro
                </span>
                <span className="text-[#E63946] font-extrabold text-xs py-0.5 px-2 bg-[#E63946]/10 rounded-full">Tradition</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">
                Une expérience authentique de pizzeria au feu de bois à Lomé. Notre pâte est préparée chaque matin de manière artisanale avec amour, passion et ingrédients d'excellence.
              </p>
              <p className="text-slate-800 text-xs font-bold pt-1">
                📍 Lomé Segbé, Togo
              </p>
            </div>

            {/* Col 2: Service & Hours */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#E63946]">Horaires & Service</h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700">Lundi - Dimanche :</span>
                  <span>11h00 - 22h00</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200/60">
                  <span className="font-semibold text-slate-700">Service Livraison :</span>
                  <span className="font-bold text-emerald-600">Ouvert à Lomé</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Livraison rapide sur Lomé et environs avec partage de votre géolocalisation GPS.
                </p>
              </div>
            </div>

            {/* Col 3: Quality commitment */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#E63946]">Nos Engagements</h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="text-[#E63946]">✔</span> Pâte reposée minimum 24h
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E63946]">✔</span> Ingrédients frais de Lomé & environs
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E63946]">✔</span> Prépare avec delicatesse
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#E63946]">✔</span> Commande WhatsApp instantanée
                </li>
              </ul>
            </div>

          </div>

          {/* Sub-footer copyright */}
          <div className="max-w-7xl mx-auto pt-6 border-t border-slate-200/60 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 uppercase tracking-widest font-semibold gap-4">
            <div>
              © 2026 PIZZA D'ORO SEGBÉ • TOUS DROITS RÉSERVÉS
            </div>
            <div className="flex space-x-6">
              <span>PÂTE ARTISANALE</span>
              <span>•</span>
              <span>SEGBÉ LOMÉ</span>
              
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
