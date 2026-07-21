import { Order } from '../types';
import { MessageSquareShare } from 'lucide-react';
import { motion } from 'motion/react';

interface WhatsAppButtonProps {
  order: Order;
  phoneNumber?: string; // Optional default pizzeria WhatsApp number
}

export default function WhatsAppButton({ order, phoneNumber = "+228 97458140" }: WhatsAppButtonProps) {
  const getUrgencyLabel = (u: string) => {
    switch (u) {
      case 'very_urgent': return '🔴 Très urgent';
      case 'fast': return '🟡 Rapide';
      default: return '🟢 Normal';
    }
  };

  const getReceptionLabel = (t: string) => {
    return t === 'delivery' ? '🏍️ Livraison à domicile' : '🎒 Retrait sur place';
  };

  const formatWhatsAppMessage = () => {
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
    
    order.items.forEach((item) => {
      message += `• ${item.quantity}x _${item.name}_ (${(item.price * item.quantity).toLocaleString('fr-FR')} F CFA)\n`;
    });

    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `💰 *TOTAL À PAYER :* *${order.total.toLocaleString('fr-FR')} F CFA*\n\n`;
    message += `ℹ️ _Commande générée le ${new Date(order.date).toLocaleDateString('fr-FR')} à ${new Date(order.date).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}_\n`;
    message += `Merci de valider et de lancer la préparation ! 🙏`;

    return encodeURIComponent(message);
  };

  const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber.replace(/[\s+]/g, '')}&text=${formatWhatsAppMessage()}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-extrabold text-base py-4 px-6 rounded-2xl w-full shadow-lg shadow-[#25D366]/20 transition-all text-center"
      id={`whatsapp-button-${order.id}`}
    >
      <MessageSquareShare size={22} className="animate-pulse" />
      <span>Envoyer la commande via WhatsApp</span>
    </motion.a>
  );
}
