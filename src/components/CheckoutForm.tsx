import React, { useState } from 'react';
import { ReceptionMode, UrgencyLevel, CartItem } from '../types';
import { MapPin, Navigation, Phone, User, AlertCircle, Sparkles, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CheckoutFormProps {
  cartItems: CartItem[];
  total: number;
  onSubmit: (formData: {
    type: ReceptionMode;
    customerName: string;
    phone: string;
    urgency: UrgencyLevel;
    neighborhood?: string;
    gpsCoordinates?: { latitude: number; longitude: number };
    gpsLink?: string;
  }) => void;
  isSubmitting: boolean;
}

export default function CheckoutForm({ cartItems, total, onSubmit, isSubmitting }: CheckoutFormProps) {
  const [type, setType] = useState<ReceptionMode>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('normal');
  const [neighborhood, setNeighborhood] = useState('');
  
  // GPS State
  const [gpsCoordinates, setGpsCoordinates] = useState<{ latitude: number; longitude: number } | undefined>(undefined);
  const [gpsLink, setGpsLink] = useState('');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Share GPS Location
  const shareGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      alert('La géolocalisation n\'est pas supportée par votre navigateur');
      return;
    }

    setGpsStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setGpsCoordinates({ latitude, longitude });
        const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setGpsLink(mapsLink);
        setGpsStatus('success');
      },
      (error) => {
        console.error(error);
        setGpsStatus('error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!customerName.trim()) newErrors.customerName = 'Le nom complet est requis.';
    if (!phone.trim()) {
      newErrors.phone = 'Le numéro de téléphone est requis.';
    } else if (!/^[+0-9\s-]{6,20}$/.test(phone)) {
      newErrors.phone = 'Numéro de téléphone invalide.';
    }

    if (type === 'delivery') {
      if (!neighborhood.trim()) {
        newErrors.neighborhood = 'Le quartier est requis pour la livraison.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      type,
      customerName,
      phone,
      urgency,
      neighborhood: type === 'delivery' ? neighborhood : undefined,
      gpsCoordinates: type === 'delivery' ? gpsCoordinates : undefined,
      gpsLink: type === 'delivery' ? gpsLink : undefined,
    });
  };

  return (
    <div className="glass rounded-[2rem] p-6 shadow-2xl" id="checkout-form-container">
      <h2 className="text-2xl font-black uppercase text-slate-900 mb-6 tracking-tight flex items-center gap-2">
        <Sparkles className="text-[#E63946]" size={24} />
        Finaliser ma Commande
      </h2>

      {/* Reception Mode Toggle */}
      <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-8" id="reception-mode-tabs">
        <button
          type="button"
          onClick={() => { setType('delivery'); setErrors({}); }}
          className={`py-3 px-4 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
            type === 'delivery'
              ? 'bg-[#E63946] text-white shadow-lg shadow-red-900/10'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="btn-mode-delivery"
        >
          <MapPin size={16} />
          Livraison à domicile
        </button>
        <button
          type="button"
          onClick={() => { setType('pickup'); setErrors({}); }}
          className={`py-3 px-4 rounded-xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
            type === 'pickup'
              ? 'bg-[#E63946] text-white shadow-lg shadow-red-900/10'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="btn-mode-pickup"
        >
          <Navigation size={16} />
          Retrait sur place
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2" htmlFor="customer-name-input">
            Nom Complet
          </label>
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              id="customer-name-input"
              type="text"
              placeholder="ex: Jean Dupont"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className={`w-full bg-white border ${
                errors.customerName ? 'border-red-500' : 'border-slate-200'
              } text-slate-900 rounded-xl py-3.5 pl-12 pr-4 text-base focus:outline-none focus:border-[#E63946] focus:bg-white transition-all shadow-xs`}
            />
          </div>
          {errors.customerName && (
            <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-semibold">
              <AlertCircle size={12} /> {errors.customerName}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2" htmlFor="phone-input">
            Numéro de Téléphone
          </label>
          <div className="relative">
            <Phone className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              id="phone-input"
              type="tel"
              placeholder="ex: +225 07 00 00 00 00"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`w-full bg-white border ${
                errors.phone ? 'border-red-500' : 'border-slate-200'
              } text-slate-900 rounded-xl py-3.5 pl-12 pr-4 text-base focus:outline-none focus:border-[#E63946] focus:bg-white transition-all shadow-xs`}
            />
          </div>
          {errors.phone && (
            <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-semibold">
              <AlertCircle size={12} /> {errors.phone}
            </p>
          )}
        </div>

        {/* Delivery Specific Fields */}
        <AnimatePresence mode="wait">
          {type === 'delivery' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-6 overflow-hidden"
              key="delivery-fields"
            >
              {/* Neighborhood */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2" htmlFor="neighborhood-input">
                  Quartier / Adresse de Livraison
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 text-slate-400" size={18} />
                  <input
                    id="neighborhood-input"
                    type="text"
                    placeholder="ex: Segbé, Adidogomé, Agoè, Hedzranawoé"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className={`w-full bg-white border ${
                      errors.neighborhood ? 'border-red-500' : 'border-slate-200'
                    } text-slate-900 rounded-xl py-3.5 pl-12 pr-4 text-base focus:outline-none focus:border-[#E63946] focus:bg-white transition-all shadow-xs`}
                  />
                </div>
                {errors.neighborhood && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-semibold">
                    <AlertCircle size={12} /> {errors.neighborhood}
                  </p>
                )}
              </div>

              {/* GPS Geolocation Sharing */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Map size={16} className="text-[#E63946]" />
                      Localisation de Livraison
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Partagez vos coordonnées GPS pour aider notre livreur.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={shareGPS}
                    disabled={gpsStatus === 'fetching'}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      gpsStatus === 'success'
                        ? 'bg-emerald-50 border-emerald-500/50 text-emerald-600'
                        : gpsStatus === 'fetching'
                        ? 'bg-white border-slate-200 text-slate-400 animate-pulse'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <Navigation size={14} className={gpsStatus === 'fetching' ? 'animate-spin' : ''} />
                    {gpsStatus === 'fetching' && 'Récupération de la position...'}
                    {gpsStatus === 'success' && 'Position GPS enregistrée !'}
                    {gpsStatus === 'error' && 'Erreur. Recommencez'}
                    {gpsStatus === 'idle' && 'Partager ma position GPS actuelle'}
                  </button>

                  <div className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">ou</div>

                  <div>
                    <input
                      type="url"
                      placeholder="Lien Google Maps manuel (Optionnel)"
                      value={gpsLink}
                      onChange={(e) => {
                        setGpsLink(e.target.value);
                        if (e.target.value && gpsStatus !== 'success') {
                          setGpsStatus('success');
                        } else if (!e.target.value) {
                          setGpsStatus('idle');
                        }
                      }}
                      className="w-full bg-white border border-slate-200 text-slate-700 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:border-[#E63946]"
                    />
                  </div>
                </div>

                {gpsCoordinates && (
                  <p className="text-[10px] font-mono text-slate-500 text-center">
                    Lat: {gpsCoordinates.latitude.toFixed(6)}, Lon: {gpsCoordinates.longitude.toFixed(6)}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Urgency Level */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Niveau d'Urgence
          </label>
          <div className="grid grid-cols-3 gap-2.5" id="urgency-levels-grid">
            {(['normal', 'fast', 'very_urgent'] as UrgencyLevel[]).map((level) => {
              const label = level === 'normal' ? 'Normal' : level === 'fast' ? 'Rapide' : 'Très urgent';
              const color = level === 'normal' ? 'text-blue-600' : level === 'fast' ? 'text-amber-600' : 'text-[#E63946]';
              const activeBg = level === 'normal' ? 'bg-blue-50 border-blue-400/60' : level === 'fast' ? 'bg-amber-50 border-amber-400/60' : 'bg-[#E63946]/5 border-[#E63946]';

              return (
                <button
                  type="button"
                  key={level}
                  onClick={() => setUrgency(level)}
                  className={`py-3 px-2.5 rounded-xl border font-bold text-xs transition-all duration-200 text-center flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    urgency === level
                      ? `${activeBg} ring-1 ring-[#E63946]/10`
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  id={`urgency-${level}`}
                >
                  <span className={`font-bold ${color}`}>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Total Pricing / Submit Block */}
        <div className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between text-slate-500 text-xs uppercase tracking-wider">
            <span>Nombre d'articles:</span>
            <span className="font-bold text-slate-800">
              {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
            </span>
          </div>
          <div className="flex items-center justify-between text-lg font-black text-slate-800">
            <span className="uppercase tracking-wider text-sm text-slate-500">Total à payer:</span>
            <span className="text-2xl text-[#E63946] font-mono font-black">{total.toLocaleString('fr-FR')} F CFA</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isSubmitting || cartItems.length === 0}
            className="w-full bg-[#E63946] hover:bg-[#E63946]/90 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black uppercase tracking-wider py-4 px-6 rounded-2xl shadow-xl shadow-red-900/10 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer"
            id="btn-submit-order"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Traitement de la commande...
              </span>
            ) : (
              <span>Confirmer & Envoyer ma Commande</span>
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
