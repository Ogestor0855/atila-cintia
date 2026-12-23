// Configuração central do site — fonte única de verdade para data, horário, local, mapas e PIX.

export const siteConfig = {
  coupleNames: { groom: 'Átila', bride: 'Cíntia' },
  monogram: 'A ♡ C',
  tagline: '"Duas histórias, um só propósito: construir uma vida juntos."',

  weddingDateISO: '2027-02-20T16:30:00-03:00',
  weddingDateLabel: '20 de Fevereiro de 2027',
  weddingTimeLabel: '16h30',
  venueName: 'Lounge Realizart',
  venueCityState: 'Fortaleza/CE',
  venueMapUrl:
    'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x7c735ef032d79ef:0x7d80b9d6dcb0c893?entry=s&sa=X&ved=2ahUKEwiM9vaavNuYAxVKkZUCHeBrL7EQ4kB6BAgWEAA&hl=pt',

  contactWhatsApp: '',

  // Chave PIX oficial dos noivos (chave aleatória)
  pix: {
    key: 'f59bd98f-607b-4fce-84fb-ccbc6d467eca',
    keyType: 'Chave Aleatória' as const,
    receiverName: 'Átila & Cíntia',
  },

  navSections: [
    { id: 'inicio', label: 'Início' },
    { id: 'galeria', label: 'Nossa Galeria' },
    { id: 'grande-dia', label: 'O Grande Dia' },
    { id: 'presentes', label: 'Lista de Presentes' },
    { id: 'rsvp', label: 'Confirme sua Presença' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
