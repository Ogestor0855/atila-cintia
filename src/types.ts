export type GiftCategory =
  | 'casa-cozinha'
  | 'eletrodomesticos'
  | 'sala-decoracao'
  | 'quarto-banho'
  | 'organizacao'
  | 'tecnologia'
  | 'lazer-viagem'
  | 'contribuicao-especial';

export type GiftAvailabilityStatus = 'available' | 'reserved' | 'purchased';

export type PaymentStatus =
  | 'pending'
  | 'approved'
  | 'in_person_announced'
  | 'rejected'
  | 'cancelled'
  | 'expired';

export type GiftDeliveryMethod = 'pix' | 'in_person';

export interface Gift {
  id: number;
  name: string;
  description: string;
  price: number;
  category: GiftCategory;
  photo?: string;
}

export interface GiftAvailabilityRecord {
  giftId: number;
  status: GiftAvailabilityStatus;
  activeOrderId?: string;
  reservationToken?: string;
  reservedUntil?: string;
  purchasedAt?: string;
  buyerName?: string;
  buyerWhatsapp?: string;
  quantity?: number;
  paidAmount?: number;
  paymentStatus?: PaymentStatus;
  deliveryMethod?: GiftDeliveryMethod;
  updatedAt: string;
}

export interface GiftOrderLine {
  giftId: number;
  giftName: string;
  unitPrice: number;
  quantity: number;
}

export interface GiftPurchaseOrder {
  id: string;
  reservationToken: string;
  buyerName: string;
  buyerWhatsapp: string;
  items: GiftOrderLine[];
  totalAmount: number;
  paymentStatus: PaymentStatus;
  deliveryMethod?: GiftDeliveryMethod;
  giftMessage?: string;
  gatewayProvider: string;
  gatewayPaymentId?: string;
  guestDeclaredPaidAt?: string;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
  updatedAt: string;
}

export interface GiftAdminAuditEntry {
  id: string;
  giftId: number;
  previousOrderId?: string;
  action: 'restore_to_available';
  reason: string;
  createdAt: string;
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
  isFavorite?: boolean;
  source?: 'messages' | 'rsvp';
  createdAt: string;
}

export type WeddingActivityType =
  | 'rsvp_confirmed'
  | 'rsvp_declined'
  | 'gift_reserved'
  | 'gift_payment_approved'
  | 'gift_payment_failed'
  | 'gift_restored'
  | 'message_received'
  | 'admin_action';

export interface WeddingActivityEvent {
  id: string;
  type: WeddingActivityType;
  actorName: string;
  summary: string;
  amount?: number;
  createdAt: string;
}

export interface UnifiedGuestRecord {
  key: string;
  name: string;
  whatsapp: string;
  attendance: 'confirmed' | 'declined' | 'gift_only';
  companions: number;
  gifts: Array<{ giftName: string; amount: number; status: PaymentStatus; date: string }>;
  totalSpent: number;
  messages: Array<{ text: string; date: string; source: 'rsvp' | 'messages' }>;
  lastInteractionAt: string;
}
