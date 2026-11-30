import { WHATSAPP_NUMBER, buildWhatsAppUrl } from './store';

export const STORE_LINES = [
  {
    id: 'FEMENINA',
    slug: 'femenina',
    label: 'Femenina',
    fullName: 'Moda Femenina',
    badgeVariant: 'purple',
  },
  {
    id: 'URBANA',
    slug: 'urbana',
    label: 'Urbana',
    fullName: 'Moda Urbana',
    badgeVariant: 'neutral',
  },
  {
    id: 'MASCOTAS',
    slug: 'mascotas',
    label: 'Mascotas',
    fullName: 'Mascotas',
    badgeVariant: 'cyan',
  },
];

export const STORE_CONTACT = {
  whatsapp: WHATSAPP_NUMBER ? `+${WHATSAPP_NUMBER}` : 'Por configurar',
  whatsappUrl: buildWhatsAppUrl(),
  instagram: '@tiendaprisma.pe',
  instagramUrl: 'https://instagram.com',
  address: 'Jr. General Prado, Huánuco, Perú',
  paymentMethods: ['Yape', 'Plin', 'Tarjeta', 'Efectivo'],
};
