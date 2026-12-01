// Configuração central do site. Edite aqui quando tiver os dados reais e definitivos.
// As duas artes de referência traziam datas diferentes (20/12/2026 na Home/Grande Dia
// e 15/03/2026 no RSVP) — adotamos a data que aparece na maioria das telas (Home e
// Grande Dia). Troque `weddingDateISO` se a data correta for outra.

export const siteConfig = {
  coupleNames: { groom: 'Átila', bride: 'Cíntia' },
  monogram: 'A ♡ C',
  tagline: '"Duas histórias, um só propósito: construir uma vida juntos."',

  weddingDateISO: '2026-12-20T16:00:00-03:00',
  weddingDateLabel: '20 de Dezembro de 2026',
  weddingTimeLabel: '16h00',
  venueName: 'Igreja Matriz',
  venueCityState: 'Fortaleza/CE',
  // TODO: colar o link real do Google Maps da igreja.
  venueMapUrl: 'https://maps.google.com/?q=Igreja+Matriz+Fortaleza+CE',

  // TODO: número real para contato/WhatsApp dos noivos (apenas dígitos, com DDI).
  contactWhatsApp: '',

  // Senha simples para abrir o "Painel dos noivos" (moderação de mensagens).
  // Isso roda só no navegador (sem backend), então não é uma senha forte de
  // verdade — apenas evita que qualquer convidado abra o painel sem querer.
  // Troque para algo só seu e da Cíntia.
  adminPassword: 'atilaecintia2026',

  // TODO: dados reais de pagamento. Enquanto não forem definidos, o checkout fica
  // em modo "preparado para integração futura" e não exibe chave/QR fictícios.
  pix: {
    key: '',
    keyType: 'CPF/CNPJ/Email/Telefone' as const,
    receiverName: '',
  },

  navSections: [
    { id: 'inicio', label: 'Início' },
    { id: 'historia', label: 'Nossa História' },
    { id: 'grande-dia', label: 'O Grande Dia' },
    { id: 'presentes', label: 'Lista de Presentes' },
    { id: 'galeria', label: 'Nossa Galeria' },
    { id: 'rsvp', label: 'Confirme sua Presença' },
    { id: 'mensagens', label: 'Deixe seu Carinho' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
