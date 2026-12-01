export type GiftCategory =
  | 'casa-cozinha'
  | 'eletrodomesticos'
  | 'sala-decoracao'
  | 'quarto-banho'
  | 'organizacao'
  | 'tecnologia'
  | 'lazer-viagem'
  | 'contribuicao-especial';

export interface Gift {
  id: number;
  name: string;
  description: string;
  price: number;
  category: GiftCategory;
  photo?: string;
}

export interface CartItem {
  gift: Gift;
  quantity: number;
}

export interface RsvpSubmission {
  attending: boolean;
  guestsCount: number;
  name: string;
  whatsapp: string;
  message: string;
  submittedAt: string;
}

export interface GuestMessage {
  id: string;
  name: string;
  text: string;
  approved: boolean;
  createdAt: string;
}
