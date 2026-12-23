import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Gift,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import officialPixQrCode from '../../assets/checkout/qrcode-chave-pix.png';
import { useCart } from '../../context/CartContext';
import { useGiftInventory } from '../../context/GiftInventoryContext';
import { GiftPhoto } from './GiftPhoto';
import { formatBRL } from '../../utils/currency';
import { siteConfig } from '../../config/site';
import { useToast } from '../../context/ToastContext';
import { useGuestName } from '../../hooks/useGuestName';
import { gifts } from '../../data/gifts';
import type { GiftDeliveryMethod, GiftPurchaseOrder } from '../../types';
import { CornerFloral } from '../LuxuryOrnaments';

type CheckoutStep = 'dados' | 'pagamento' | 'confirmacao';

const PROGRESS_STEPS: Array<{ key: 'dados' | 'pagamento'; label: string; icon: LucideIcon }> = [
  { key: 'dados', label: 'Seus Dados', icon: User },
  { key: 'pagamento', label: 'Pagamento', icon: CreditCard },
];

function formatBrazilPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatCountdown(secondsLeft: number): string {
  const safe = Number.isFinite(secondsLeft) ? Math.max(0, Math.floor(secondsLeft)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Ícone geométrico minimalista do PIX em marrom café e dourado. */
function PixDiamondIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect x="12" y="2" width="8" height="8" rx="2.2" transform="rotate(45 16 6)" fill="#442416" />
      <rect x="12" y="22" width="8" height="8" rx="2.2" transform="rotate(45 16 26)" fill="#442416" />
      <rect x="2" y="12" width="8" height="8" rx="2.2" transform="rotate(45 6 16)" fill="#70452E" />
      <rect x="22" y="12" width="8" height="8" rx="2.2" transform="rotate(45 26 16)" fill="#70452E" />
    </svg>
  );
}

/** Topo orgânico curvo marrom escuro + linha dourada fiel à referência visual do checkout. */
function CheckoutTopArch() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden">
      <svg viewBox="0 0 430 68" fill="none" preserveAspectRatio="none" className="block h-14 w-full sm:h-16">
        <path d="M0 0H430V38C340 6 90 6 0 38V0Z" fill="#442416" />
        <path d="M0 39C90 7 340 7 430 39" stroke="#B58A50" strokeWidth="2.2" fill="none" />
      </svg>
    </div>
  );
}

export function CheckoutFlow({ onClose }: { onClose: () => void }) {
  const defaultGuestName = useGuestName();
  const [step, setStep] = useState<CheckoutStep>('dados');
  const [buyerName, setBuyerName] = useState(defaultGuestName);
  const [buyerWhatsapp, setBuyerWhatsapp] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<GiftDeliveryMethod>('pix');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeOrder, setActiveOrder] = useState<GiftPurchaseOrder | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const expiringRef = useRef(false);

  const { items, totalPrice, clear, removeItem } = useCart();
  const { mode, records, reserveForCheckout, declarePixPaymentSent, confirmOrderPayment } = useGiftInventory();
  const { showToast } = useToast();

  const officialPixKey = siteConfig.pix.key;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const handleSafeClose = async () => {
    if (submitting) return;
    if (step === 'pagamento' && activeOrder && activeOrder.deliveryMethod === 'pix') {
      await confirmOrderPayment(activeOrder.id, 'cancelled');
      showToast({
        tone: 'info',
        title: 'Reserva liberada',
        description: 'Os presentes continuam disponíveis na lista.',
      });
    }
    onCloseRef.current();
  };

  const safeCloseRef = useRef(handleSafeClose);
  useEffect(() => {
    safeCloseRef.current = handleSafeClose;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void safeCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Cronômetro regressivo da reserva temporária PIX (15 min)
  useEffect(() => {
    if (step !== 'pagamento' || !activeOrder || activeOrder.deliveryMethod !== 'pix') return;
    expiringRef.current = false;
    let cancelled = false;

    const updateTimer = () => {
      const expMs = new Date(activeOrder.expiresAt).getTime();
      const remaining = Number.isNaN(expMs) ? 0 : Math.ceil((expMs - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, remaining));
      if (remaining <= 0 && !expiringRef.current) {
        expiringRef.current = true;
        window.clearInterval(timerId);
        void (async () => {
          await confirmOrderPayment(activeOrder.id, 'expired');
          if (cancelled) return;
          setActiveOrder(null);
          setStep('dados');
          setErrorMsg('O tempo de reserva expirou e os presentes voltaram a ficar disponíveis. Reserve novamente.');
          showToast({
            tone: 'info',
            title: 'Reserva expirada',
            description: 'Os presentes voltaram para a lista pública automaticamente.',
          });
        })();
      }
    };

    const timerId = window.setInterval(updateTimer, 1000);
    updateTimer();
    return () => {
      cancelled = true;
      window.clearInterval(timerId);
    };
  }, [activeOrder, confirmOrderPayment, showToast, step]);

  // Em produção Supabase Realtime: detecta aprovação automática pelo webhook do gateway
  useEffect(() => {
    if (step !== 'pagamento' || !activeOrder || activeOrder.deliveryMethod !== 'pix') return;
    const allPurchased = activeOrder.items.every(
      (item) =>
        records[item.giftId]?.status === 'purchased' &&
        records[item.giftId]?.activeOrderId === activeOrder.id,
    );
    if (allPurchased) {
      clear();
      setStep('confirmacao');
      showToast({
        title: 'Pagamento aprovado!',
        description: 'Presente confirmado e removido automaticamente da lista pública.',
      });
    }
  }, [activeOrder, clear, records, showToast, step]);

  const visualStepIdx = step === 'dados' ? 0 : 1;

  const handleBackNavigation = async () => {
    setErrorMsg('');
    if (step === 'pagamento' && activeOrder?.deliveryMethod === 'pix') {
      await confirmOrderPayment(activeOrder.id, 'cancelled');
      setActiveOrder(null);
      setStep('dados');
      showToast({
        tone: 'info',
        title: 'Reserva liberada',
        description: 'Você pode alterar seus dados ou a forma de presentear.',
      });
      return;
    }
    await handleSafeClose();
  };

  const handleDadosSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = buyerName.trim();
    const phoneDigits = buyerWhatsapp.replace(/\D/g, '');

    if (!cleanName) {
      setErrorMsg('Informe seu nome completo para continuar.');
      return;
    }
    if (phoneDigits.length < 10) {
      setErrorMsg('Informe um WhatsApp válido com DDD.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Seu carrinho está vazio.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const quantities: Record<number, number> = {};
    for (const line of items) {
      quantities[line.gift.id] = line.quantity;
    }

    const res = await reserveForCheckout({
      giftIds: items.map((i) => i.gift.id),
      quantities,
      buyerName: cleanName,
      buyerWhatsapp: buyerWhatsapp.trim(),
      deliveryMethod,
      giftMessage: giftMessage.trim(),
    });

    setSubmitting(false);

    if (!res.ok) {
      if (res.unavailableGiftIds.length > 0) {
        const names = res.unavailableGiftIds
          .map((id) => gifts.find((g) => g.id === id)?.name)
          .filter(Boolean);
        for (const id of res.unavailableGiftIds) {
          if (res.snapshot.records[id]?.status === 'purchased') {
            removeItem(id);
          }
        }
        setErrorMsg(
          names.length > 0
            ? `Não foi possível reservar: ${names.join(', ')} acabou de ficar indisponível. Escolha outro presente para continuar.`
            : res.error,
        );
      } else {
        setErrorMsg(res.error);
      }
      return;
    }

    setActiveOrder(res.order);

    if (deliveryMethod === 'in_person') {
      clear();
      setStep('pagamento');
      showToast({
        title: 'Presente físico reservado!',
        description: 'Ele foi reservado no seu nome e removido da lista pública.',
      });
    } else {
      setStep('pagamento');
      showToast({
        tone: 'info',
        title: 'Presente reservado por 15 minutos',
        description: 'Finalize o PIX usando o QR Code ou a chave abaixo.',
      });
    }
  };

  const handleCopyPix = async () => {
    if (!officialPixKey) return;
    let copiedOk = false;
    try {
      await navigator.clipboard.writeText(officialPixKey);
      copiedOk = true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = officialPixKey;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copiedOk = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copiedOk = false;
      }
    }

    if (copiedOk) {
      setCopied(true);
      showToast({
        title: 'Chave PIX copiada!',
        description: 'Cole no aplicativo do seu banco para concluir o presente.',
      });
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2400);
    } else {
      showToast({
        tone: 'info',
        title: 'Copie a chave manualmente',
        description: officialPixKey,
      });
    }
  };

  const handleDeclarePixSent = async () => {
    if (!activeOrder || submitting) return;
    setSubmitting(true);
    setErrorMsg('');

    const result = await declarePixPaymentSent(activeOrder.id);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Não foi possível registrar o aviso de pagamento.');
      return;
    }

    // Não marca o pagamento como aprovado manualmente: aguarda validação real do gateway
    clear();
    setStep('confirmacao');
    showToast({
      tone: 'info',
      title: 'Aviso de pagamento registrado!',
      description: 'Assim que o gateway confirmar o pagamento, o presente sairá automaticamente da lista.',
    });
  };

  const handleCancelReservation = async () => {
    if (!activeOrder || submitting) return;
    setSubmitting(true);
    await confirmOrderPayment(activeOrder.id, 'cancelled');
    setSubmitting(false);
    setActiveOrder(null);
    setStep('dados');
    showToast({
      tone: 'info',
      title: 'Reserva liberada',
      description: 'O presente voltou a ficar disponível na lista.',
    });
  };

  return (
    <div
      className="ios-fade-enter wedding-canvas-surface scrollbar-none fixed inset-0 z-50 flex flex-col overflow-y-auto text-[#442416]"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout de Presente de Casamento"
    >
      {/* Topo orgânico marrom/dourado + florais delicados nos cantos */}
      <CheckoutTopArch />
      <CornerFloral position="tl" className="fixed" withWave={false} />
      <CornerFloral position="tr" className="fixed" withWave={false} />

      <div
        className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col px-4 pb-8 sm:max-w-[500px] sm:px-6"
        style={{ paddingTop: 'max(1.85rem, calc(env(safe-area-inset-top) + 1.2rem))' }}
      >
        {/* 1. CABEÇALHO DO CONVITE */}
        <header className="relative flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => void handleBackNavigation()}
            aria-label="Voltar"
            className="lux-circle-btn absolute left-0 top-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#442416]"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.9} />
          </button>

          {/* Alianças entrelaçadas douradas */}
          <svg width="42" height="26" viewBox="0 0 42 26" fill="none" aria-hidden="true" className="text-[#B58A50]">
            <circle cx="15.5" cy="13.5" r="8.2" stroke="currentColor" strokeWidth="1.95" />
            <circle cx="26.5" cy="13.5" r="8.2" stroke="currentColor" strokeWidth="1.95" />
          </svg>

          <p className="font-display mt-1 text-[1.95rem] italic font-medium leading-none text-[#442416] sm:text-[2.2rem]">
            {siteConfig.coupleNames.groom} <span className="font-normal">&amp;</span> {siteConfig.coupleNames.bride}
          </p>
          <p className="font-cinzel mt-1 text-[9.5px] font-medium tracking-[0.32em] text-[#70452E]">
            NOSSO CASAMENTO
          </p>
        </header>

        {/* 2. TRILHA DE 2 ETAPAS DIRETAS (Seus Dados -> Pagamento) */}
        {step !== 'confirmacao' && (
          <div className="mx-auto mt-5 flex w-full max-w-[260px] items-start justify-between">
            {PROGRESS_STEPS.map((s, idx) => {
              const Icon = s.icon;
              const isCurrent = idx === visualStepIdx;
              const isCompleted = idx < visualStepIdx;
              const label =
                s.key === 'pagamento' && deliveryMethod === 'in_person' ? 'Confirmação' : s.label;

              return (
                <div key={s.key} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-all ${
                        isCurrent
                          ? 'border-accent-gold bg-gradient-to-b from-[#49352C] to-[#38251F] text-[#FFFFFF] shadow-sm'
                          : isCompleted
                            ? 'border-accent-gold bg-beige-soft text-title'
                            : 'border-beige-border bg-[#FFFFFF] text-icon-wood'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-4.5 w-4.5" strokeWidth={2.4} />
                      ) : (
                        <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
                      )}
                    </span>
                    <span
                      className={`text-[11.5px] font-medium ${
                        isCurrent ? 'font-semibold text-title' : 'text-desc-ink'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {idx < PROGRESS_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`mx-3 -mt-5 h-[1.5px] flex-1 ${
                        idx < visualStepIdx ? 'bg-accent-gold' : 'bg-beige-border'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Erro de validação ou conflito */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#8A2E24]/45 bg-[#8A2E24]/[0.06] px-4 py-3 text-left text-xs leading-relaxed text-title"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A2E24]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ================================================================
            ETAPA 1 — SEUS DADOS + RESUMO DA SELEÇÃO + FORMA DE PRESENTEAR
            (Sem etapa redundante de re-escolha do presente)
        ================================================================ */}
        {step === 'dados' && (
          <form onSubmit={(e) => void handleDadosSubmit(e)} className="ios-page-enter mt-5 space-y-4">
            <h1 className="font-display text-center text-[1.95rem] font-semibold leading-tight text-title">
              Finalizar Presente
            </h1>

            {/* Resumo compacto e direto dos presentes já selecionados no carrinho */}
            {items.length > 0 && (
              <div className="rounded-2xl border border-beige-border bg-[#FFFFFF] p-3.5 text-left shadow-xs">
                <div className="flex items-center justify-between border-b border-beige-border/75 pb-2">
                  <span className="font-cinzel text-[10.5px] font-semibold tracking-[0.16em] text-subtitle uppercase">
                    Sua seleção ({items.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                    {items.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'item' : 'itens'})
                  </span>
                  <span className="font-display text-lg font-bold tabular-nums text-title">
                    {formatBRL(totalPrice)}
                  </span>
                </div>
                <ul className="mt-2.5 max-h-36 space-y-2 overflow-y-auto pr-0.5">
                  {items.map(({ gift, quantity }) => (
                    <li key={gift.id} className="flex items-center gap-2.5 text-xs">
                      {gift.photo ? (
                        <GiftPhoto gift={gift} className="h-9 w-9 shrink-0 rounded-lg border border-beige-border" />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-beige-border bg-offwhite text-icon-wood">
                          <Gift className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-title">{gift.name}</p>
                        <p className="text-[11px] tabular-nums text-desc-ink">
                          {quantity}x {formatBRL(gift.price)}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-title">
                        {formatBRL(gift.price * quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2.5 text-left">
              {/* Nome Completo */}
              <div className="flex min-h-[50px] items-center gap-3 rounded-2xl border border-[#B58A50]/50 bg-[#FFFFFF] px-3.5 shadow-xs focus-within:border-[#70452E] focus-within:ring-2 focus-within:ring-[#B58A50]/20">
                <User className="h-4.5 w-4.5 shrink-0 text-[#70452E]" strokeWidth={1.7} />
                <div className="min-w-0 flex-1 py-1.5">
                  <label htmlFor="checkout-buyer-name" className="block text-[11px] font-semibold text-subtitle">
                    Seu nome completo <span className="text-[#8A2E24]">*</span>
                  </label>
                  <input
                    id="checkout-buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => {
                      setBuyerName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Ex: Roberta Silva"
                    className="w-full bg-transparent text-sm font-medium text-body-ink placeholder:text-aux-ink focus:outline-none"
                  />
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex min-h-[50px] items-center gap-3 rounded-2xl border border-[#B58A50]/50 bg-[#FFFFFF] px-3.5 shadow-xs focus-within:border-[#70452E] focus-within:ring-2 focus-within:ring-[#B58A50]/20">
                <Phone className="h-4.5 w-4.5 shrink-0 text-[#70452E]" strokeWidth={1.7} />
                <div className="min-w-0 flex-1 py-1.5">
                  <label htmlFor="checkout-buyer-wa" className="block text-[11px] font-semibold text-subtitle">
                    Seu WhatsApp <span className="text-[#8A2E24]">*</span>
                  </label>
                  <input
                    id="checkout-buyer-wa"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={buyerWhatsapp}
                    onChange={(e) => {
                      setBuyerWhatsapp(formatBrazilPhone(e.target.value));
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="(85) 99999-1234"
                    maxLength={15}
                    className="w-full bg-transparent text-sm font-medium tabular-nums text-body-ink placeholder:text-aux-ink focus:outline-none"
                  />
                </div>
              </div>

              {/* Mensagem opcional */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#B58A50]/50 bg-[#FFFFFF] px-3.5 py-2.5 shadow-xs focus-within:border-[#70452E] focus-within:ring-2 focus-within:ring-[#B58A50]/20">
                <Mail className="mt-1 h-4.5 w-4.5 shrink-0 text-[#70452E]" strokeWidth={1.7} />
                <div className="min-w-0 flex-1">
                  <label htmlFor="checkout-buyer-msg" className="block text-[11px] font-semibold text-subtitle">
                    Mensagem (opcional)
                  </label>
                  <textarea
                    id="checkout-buyer-msg"
                    rows={2}
                    maxLength={300}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Com muito carinho, para o novo lar de vocês!"
                    className="mt-0.5 w-full resize-none bg-transparent text-sm leading-snug text-body-ink placeholder:text-aux-ink focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Escolha da forma de presentear */}
            <div className="pt-1">
              <h2 className="font-display text-center text-[1.42rem] font-semibold text-[#442416]">
                Como você deseja presentear?
              </h2>

              <div className="mt-3 grid grid-cols-2 gap-3">
                {/* Opção A: Via PIX */}
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pix')}
                  aria-pressed={deliveryMethod === 'pix'}
                  className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-4 text-center transition-all ${
                    deliveryMethod === 'pix'
                      ? 'border-[#442416] bg-[#F0E7DC]/80 shadow-[0_10px_24px_-14px_rgba(68,36,22,0.3)] ring-1 ring-[#B58A50]'
                      : 'border-[#E8DCCE] bg-[#FFFFFF] hover:border-[#B58A50]'
                  }`}
                >
                  {deliveryMethod === 'pix' && (
                    <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#442416] text-[#FFFFFF]">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                    </span>
                  )}
                  <PixDiamondIcon className="h-8 w-8" />
                  <span className="font-display mt-2.5 text-[1.08rem] font-bold leading-tight text-[#442416]">
                    Presentear via PIX
                  </span>
                  <span className="mt-1 text-[11px] leading-snug text-[#70452E]">
                    Pague o valor do presente agora e confirme na hora.
                  </span>
                </button>

                {/* Opção B: Presentear pessoalmente */}
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('in_person')}
                  aria-pressed={deliveryMethod === 'in_person'}
                  className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-4 text-center transition-all ${
                    deliveryMethod === 'in_person'
                      ? 'border-[#442416] bg-[#F0E7DC]/80 shadow-[0_10px_24px_-14px_rgba(68,36,22,0.3)] ring-1 ring-[#B58A50]'
                      : 'border-[#E8DCCE] bg-[#FFFFFF] hover:border-[#B58A50]'
                  }`}
                >
                  {deliveryMethod === 'in_person' && (
                    <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#442416] text-[#FFFFFF]">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                    </span>
                  )}
                  <Gift className="h-8 w-8 text-[#70452E]" strokeWidth={1.6} />
                  <span className="font-display mt-2.5 text-[1.08rem] font-bold leading-tight text-[#442416]">
                    Presentear pessoalmente
                  </span>
                  <span className="mt-1 text-[11px] leading-snug text-[#70452E]">
                    Vou levar o presente no dia do casamento.
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="btn-lux-gold flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 py-3 font-display text-[1.16rem] font-semibold disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  <span>Processando reserva...</span>
                </>
              ) : (
                <>
                  <span>
                    {deliveryMethod === 'pix'
                      ? 'Continuar para o Pagamento'
                      : 'Confirmar Presente Pessoalmente'}
                  </span>
                  <ArrowRight className="h-4.5 w-4.5" strokeWidth={2} />
                </>
              )}
            </button>
          </form>
        )}

        {/* ================================================================
            ETAPA 3 — OPÇÃO A: PAGAMENTO VIA PIX (QR CODE OFICIAL + CHAVE INTEGRAL)
        ================================================================ */}
        {step === 'pagamento' && activeOrder && activeOrder.deliveryMethod !== 'in_person' && (
          <div className="ios-page-enter mt-5 space-y-3.5 text-center">
            <div>
              <h1 className="font-display text-[1.95rem] font-semibold leading-tight text-[#442416]">
                Pagamento via PIX
              </h1>
              <p className="mt-0.5 text-xs text-[#70452E]">
                Escaneie o QR Code da chave PIX abaixo ou copie a chave oficial.
              </p>
            </div>

            {/* Status da Reserva + Timer */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#B58A50]/55 bg-[#F0E7DC] px-3.5 py-2.5 text-xs text-[#442416]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Clock className="h-3.5 w-3.5 text-[#70452E]" />
                <span>Status: RESERVADO · Aguardando pagamento</span>
              </span>
              <span className="rounded-full border border-[#B58A50] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums">
                {formatCountdown(secondsLeft)}
              </span>
            </div>

            {/* Card do QR Code PIX Oficial (imagem original preservada integralmente) */}
            <div className="rounded-[22px] border border-[#E8DCCE] bg-[#FFFFFF] p-4 shadow-[0_14px_30px_-18px_rgba(68,36,22,0.2)]">
              <div className="mb-2 flex items-center justify-center gap-2 text-xs font-medium text-[#70452E]">
                <PixDiamondIcon className="h-4 w-4" />
                <span>QR Code da Chave PIX Oficial · {siteConfig.pix.receiverName}</span>
              </div>

              <div className="mx-auto flex w-fit items-center justify-center rounded-2xl border border-[#E8DCCE] bg-[#FFFFFF] p-3">
                <img
                  src={officialPixQrCode}
                  alt={`QR Code da chave PIX oficial ${officialPixKey}`}
                  className="h-48 w-48 select-none object-contain sm:h-52 sm:w-52"
                />
              </div>

              <p className="mt-2 text-[11.5px] leading-snug text-desc-ink">
                Este QR Code codifica a chave PIX oficial em texto. Informe o valor de{' '}
                <strong className="text-title">{formatBRL(activeOrder.totalAmount)}</strong> no aplicativo do seu
                banco.
              </p>
            </div>

            {/* Chave PIX oficial integral + Botão Copiar chave PIX */}
            <div className="rounded-2xl border border-[#E8DCCE] bg-[#FFFFFF] p-3.5 text-left shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#70452E]">
                  Chave PIX ({siteConfig.pix.keyType})
                </span>
                {copied && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800">
                    <Check className="h-3 w-3" /> Copiada!
                  </span>
                )}
              </div>

              <div className="mt-1.5 rounded-xl border border-[#B58A50]/45 bg-[#FAF7F2] px-3 py-2.5">
                <p
                  data-testid="official-pix-key"
                  className="select-all break-all font-mono text-[13px] font-semibold tracking-tight text-[#442416]"
                >
                  {officialPixKey}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyPix()}
                className="wedding-btn-outline mt-2.5 flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 font-display text-sm font-semibold"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Chave PIX copiada!' : 'Copiar chave PIX'}</span>
              </button>
            </div>

            {/* Resumo do Presente + Valor */}
            <div className="rounded-2xl border border-[#E8DCCE] bg-[#FFFFFF] p-3.5 text-left shadow-xs">
              <div className="space-y-2.5">
                {activeOrder.items.map((line) => {
                  const fullGift = gifts.find((g) => g.id === line.giftId);
                  return (
                    <div key={line.giftId} className="flex items-center gap-3">
                      {fullGift?.photo ? (
                        <GiftPhoto
                          gift={fullGift}
                          className="h-12 w-14 shrink-0 rounded-xl border border-[#E8DCCE]"
                        />
                      ) : (
                        <span className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-[#E8DCCE] bg-[#F0E7DC] text-[#70452E]">
                          <Gift className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[15px] font-bold text-[#442416]">{line.giftName}</p>
                        <p className="text-[11px] text-[#70452E]">Quantidade: {line.quantity}</p>
                      </div>
                      <span className="font-display shrink-0 text-lg font-bold tabular-nums text-[#442416]">
                        {formatBRL(line.unitPrice * line.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>
              {activeOrder.items.length > 1 && (
                <div className="mt-2.5 flex items-center justify-between border-t border-[#E8DCCE] pt-2 text-sm">
                  <span className="font-medium text-[#70452E]">Valor total</span>
                  <strong className="font-display text-lg tabular-nums text-[#442416]">
                    {formatBRL(activeOrder.totalAmount)}
                  </strong>
                </div>
              )}
            </div>

            {/* Faixa informativa de reserva/remoção automática */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-700/20 bg-[#EDF3EA] px-3.5 py-3 text-left text-[11.5px] leading-snug text-[#2E4631]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Após a confirmação do pagamento, o presente será marcado como adquirido e sairá automaticamente da lista
                para os demais convidados.
              </span>
            </div>

            {/* Confirmação de envio do PIX (sem aprovação manual) */}
            <div className="space-y-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleDeclarePixSent()}
                className="btn-lux-gold flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 font-display text-[1.18rem] font-semibold disabled:opacity-65"
              >
                {submitting ? (
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  <Check className="h-5 w-5 text-[#F0E7DC]" strokeWidth={2.4} />
                )}
                <span>Já realizei o pagamento</span>
              </button>

              {mode === 'supabase' && (
                <p className="text-[11px] text-[#70452E]">
                  A aprovação definitiva ocorre automaticamente via webhook do gateway de pagamento.
                </p>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleCancelReservation()}
                className="wedding-btn-outline flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold"
              >
                <XCircle className="h-3.5 w-3.5 text-[#70452E]" />
                <span>Cancelar e liberar reserva</span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            ETAPA 3 — OPÇÃO B: PRESENTEAR PESSOALMENTE (SEM DADOS DE PAGAMENTO!)
        ================================================================ */}
        {step === 'pagamento' && activeOrder && activeOrder.deliveryMethod === 'in_person' && (
          <div className="ios-page-enter mt-5 space-y-4 text-center">
            <div className="wedding-double-card">
              <div className="wedding-double-card-inner px-5 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#B58A50]/60 bg-[#F0E7DC] text-[#442416]">
                  <Gift className="h-7 w-7 text-[#70452E]" strokeWidth={1.65} />
                </div>

                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-700/25 bg-[#EDF3EA] px-3 py-1 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Presente Físico Reservado
                </span>

                <h1 className="font-script mt-3 text-[2.8rem] leading-none text-[#442416]">
                  Muito obrigado, {activeOrder.buyerName.split(' ')[0]}!
                </h1>

                <p className="font-display mt-2 text-base leading-relaxed text-[#442416]/90">
                  Reservamos o seu presente físico no seu nome e já o removemos da lista pública para que ninguém mais
                  leve o mesmo item.
                </p>

                {/* Resumo do presente físico reservado */}
                <div className="mt-4 space-y-2 rounded-2xl border border-[#E8DCCE] bg-[#FFFFFF] p-3.5 text-left">
                  {activeOrder.items.map((line) => {
                    const fullGift = gifts.find((g) => g.id === line.giftId);
                    return (
                      <div key={line.giftId} className="flex items-center gap-3">
                        {fullGift?.photo ? (
                          <GiftPhoto
                            gift={fullGift}
                            className="h-12 w-14 shrink-0 rounded-xl border border-[#E8DCCE]"
                          />
                        ) : (
                          <span className="flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-[#E8DCCE] bg-[#F0E7DC] text-[#70452E]">
                            <Gift className="h-5 w-5" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base font-bold text-[#442416]">{line.giftName}</p>
                          <p className="text-[11px] text-[#70452E]">Entrega presencial · Quantidade: {line.quantity}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Lembrete da entrega no dia do casamento */}
                <div className="mt-4 space-y-1.5 rounded-2xl border border-[#B58A50]/40 bg-[#FAF7F2] p-3.5 text-left text-xs text-[#442416]">
                  <p className="flex items-center gap-2 font-semibold">
                    <CalendarDays className="h-4 w-4 shrink-0 text-[#70452E]" />
                    <span>20 de fevereiro de 2027 · 16h30</span>
                  </p>
                  <p className="flex items-center gap-2 text-[#70452E]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#70452E]" />
                    <span>Lounge Realizart · Fortaleza – CE</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onCloseRef.current()}
                  className="btn-lux-gold mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full font-display text-base font-semibold"
                >
                  Voltar à Lista de Presentes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            CONFIRMAÇÃO FINAL VIA PIX
        ================================================================ */}
        {step === 'confirmacao' && (
          <div className="wedding-double-card ios-page-enter mt-6">
            <div className="wedding-double-card-inner p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#B58A50]/55 bg-[#F0E7DC] text-[#442416]">
                <Heart className="heart-pop h-8 w-8 fill-[#442416] text-[#442416]" strokeWidth={1.5} />
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#B58A50]/55 bg-[#F0E7DC] px-3 py-1 text-[11px] font-semibold text-[#70452E]">
                <Clock className="h-3.5 w-3.5" />
                {activeOrder &&
                activeOrder.items.every(
                  (i) =>
                    records[i.giftId]?.status === 'purchased' &&
                    records[i.giftId]?.activeOrderId === activeOrder.id,
                )
                  ? 'Pagamento Aprovado'
                  : 'PIX Informado · Aguardando Confirmação'}
              </span>
              <h2 className="font-script mt-3 text-4xl text-[#442416]">Muito obrigado!</h2>
              <p className="font-display mt-2 text-base leading-relaxed text-[#442416]">
                {activeOrder &&
                activeOrder.items.every(
                  (i) =>
                    records[i.giftId]?.status === 'purchased' &&
                    records[i.giftId]?.activeOrderId === activeOrder.id,
                )
                  ? `Pagamento aprovado! Seu presente já foi registrado para ${siteConfig.coupleNames.groom} & ${siteConfig.coupleNames.bride} e removido automaticamente da lista pública.`
                  : `Registramos que você realizou o PIX para ${siteConfig.coupleNames.groom} & ${siteConfig.coupleNames.bride}. O presente segue reservado e será marcado como pago automaticamente assim que o pagamento for confirmado.`}
              </p>
              <button
                type="button"
                onClick={() => onCloseRef.current()}
                className="btn-lux-gold mt-6 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full font-display text-base font-semibold"
              >
                Voltar à Lista de Presentes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
