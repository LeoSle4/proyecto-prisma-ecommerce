// Store contact number in international format without "+" (Peru: 51 + 9 digits).
// Override with VITE_WHATSAPP_NUMBER at build time.
export const WHATSAPP_NUMBER = (import.meta.env?.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

export function buildWhatsAppUrl(message = '') {
  if (!WHATSAPP_NUMBER) return undefined;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
