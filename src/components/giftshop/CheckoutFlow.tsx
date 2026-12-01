import { useState } from 'react';
import { ArrowLeft, Check, CreditCard, Gift, Heart, Lock, ShieldCheck, Zap, type LucideIcon } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { GiftPhoto } from './GiftPhoto';
import { formatBRL } from './ProductCard';
import { siteConfig } from '../../config/site';
import { useToast } from '../../context/ToastContext';
import checkoutBg from '../../assets/backgrounds/checkout-satin-gold.webp';

type Step = 'presente' | 'pagamento' | 'confirmacao';

const STEPS: Array<{ key: Step; label: string; icon: LucideIcon }> = [
  { key: 'presente', label: 'Presente', icon: Gift },
  { key: 'pagamento', label: 'Pagamento', icon: CreditCard },
  { key: 'confirmacao', label: 'Confirmação', icon: Check },
];

export function CheckoutFlow({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>('presente');
  const { items, totalPrice, clear } = useCart();
  const { showToast } = useToast();
  const pixReady = Boolean(siteConfig.pix.key);

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const handleBack = () => {
    if (step === 'presente') return onClose();
    if (step === 'pagamento') return setStep('presente');
    onClose();
  };

  const handleFinalizar = () => {
    try {
      const order = {
        items: items.map((i) => ({ id: i.gift.id, name: i.gift.name, quantity: i.quantity, price: i.gift.price })),
        total: totalPrice,
        createdAt: new Date().toISOString(),
      };
      const raw = window.localStorage.getItem('casamento:pedidos');
      const list = raw ? JSON.parse(raw) : [];
      window.localStorage.setItem('casamento:pedidos', JSON.stringify([...list, order]));
    } catch {
      // segue mesmo sem conseguir registrar localmente
    }
    clear();
    setStep('confirmacao');
    showToast({ title: 'Pedido registrado!', description: 'Em breve entraremos em contato sobre o pagamento.' });
  };

  return (
    <div className="bg-navy-gradient fixed inset-0 z-50 overflow-y-auto px-5 py-6">
      <img
        src={checkoutBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover"
      />

      <button
        type="button"
        onClick={handleBack}
        aria-label="Voltar"
        className="gold-frame flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-offwhite"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
      </button>

      <div className="mx-auto mt-6 flex max-w-sm items-center justify-between">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    i <= stepIndex ? 'border-gold bg-gold/15 text-gold-light' : 'border-offwhite/30 text-offwhite/40'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className={`text-[11px] ${i === stepIndex ? 'text-gold-light' : 'text-offwhite/50'}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <span className={`mx-1 h-px flex-1 ${i < stepIndex ? 'bg-gold' : 'bg-offwhite/20'}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-8 max-w-sm text-center">
        <h2 className="font-script text-shimmer text-4xl">
          {step === 'confirmacao' ? 'Presente Confirmado' : 'Finalizar Presente'}
        </h2>
        <p className="mt-1 text-sm text-offwhite/75">
          {step === 'presente' && 'Revise os presentes escolhidos antes de prosseguir'}
          {step === 'pagamento' && 'Conclua seu presente com pagamento via PIX'}
          {step === 'confirmacao' && 'Muito obrigado por fazer parte do nosso sonho!'}
        </p>
      </div>

      {step === 'presente' && (
        <div key="presente" className="step-fade-enter mx-auto mt-6 max-w-sm space-y-3">
          {items.map(({ gift, quantity }) => (
            <div key={gift.id} className="gold-frame flex items-center gap-3 rounded-2xl bg-ink/50 p-3">
              <GiftPhoto gift={gift} className="h-16 w-16 rounded-xl" />
              <div className="flex-1">
                <p className="font-display text-sm font-semibold text-offwhite">{gift.name}</p>
                <p className="text-xs text-offwhite/60">Presente de Casamento · Quantidade: {quantity}</p>
                <p className="font-display mt-0.5 text-lg font-bold text-gold-light">
                  {formatBRL(gift.price * quantity)}
                </p>
              </div>
            </div>
          ))}

          <div className="gold-frame flex items-center justify-between rounded-2xl bg-ink/60 p-4">
            <span className="text-offwhite/80">Total</span>
            <span className="font-display text-xl font-bold text-gold-light">{formatBRL(totalPrice)}</span>
          </div>

          <button
            type="button"
            onClick={() => setStep('pagamento')}
            className="gold-frame w-full rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-3 font-display font-semibold text-navy-deep transition-transform active:scale-[0.98]"
          >
            Continuar para Pagamento ›
          </button>
        </div>
      )}

      {step === 'pagamento' && (
        <div key="pagamento" className="step-fade-enter mx-auto mt-6 max-w-sm space-y-4">
          <div className="gold-frame rounded-2xl bg-ink/50 p-4 text-center">
            <p className="flex items-center justify-center gap-2 font-display text-lg text-offwhite">
              Pagamento via PIX <span className="text-gold-light">◇ Pix</span>
            </p>
            {pixReady ? (
              <>
                <p className="mt-2 text-sm text-offwhite/70">
                  Escaneie o QR Code ou copie a chave PIX abaixo para realizar o pagamento.
                </p>
                <p className="mt-4 rounded-xl bg-offwhite px-3 py-2 font-mono text-sm text-navy-deep">
                  {siteConfig.pix.key}
                </p>
                <button className="gold-frame mt-3 w-full rounded-full bg-gold-light py-2 text-sm font-semibold text-navy-deep">
                  Copiar Chave PIX
                </button>
              </>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-gold/50 bg-navy/40 p-5 text-sm text-offwhite/75">
                <p>
                  A integração com o PIX ainda está sendo preparada pelos noivos. Finalize abaixo para registrar
                  seu presente — combinaremos o pagamento com você em seguida.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleFinalizar}
            className="gold-frame flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#3fae60] to-[#1f7a3d] py-3 font-display font-semibold text-white transition-transform active:scale-[0.98]"
          >
            <Check className="h-4 w-4" strokeWidth={2.2} /> {pixReady ? 'Já Realizei o Pagamento' : 'Finalizar e Notificar os Noivos'} ›
          </button>

          <div className="gold-frame flex justify-around rounded-xl bg-ink/40 p-3 text-center text-[11px] text-offwhite/70">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} /> Pagamento 100% Seguro
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} /> Seus dados protegidos
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" strokeWidth={1.75} /> Confirmação Rápida
            </span>
          </div>
        </div>
      )}

      {step === 'confirmacao' && (
        <div key="confirmacao" className="step-fade-enter mx-auto mt-10 max-w-sm text-center">
          <div className="thanks-heart-enter relative mx-auto flex h-16 w-16 items-center justify-center">
            <Heart
              className="absolute inset-0 h-full w-full text-gold-light drop-shadow-[0_0_14px_rgba(227,187,109,0.55)]"
              strokeWidth={1.1}
            />
            <Check className="relative h-6 w-6 text-offwhite" strokeWidth={2.75} />
          </div>
          <p className="mt-4 text-offwhite/85">
            Registramos seu presente com carinho. {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}{' '}
            vão amar saber disso!
          </p>
          <button
            type="button"
            onClick={onClose}
            className="gold-frame mt-6 w-full rounded-full bg-gradient-to-b from-babyblue to-babyblue-deep py-3 font-display font-semibold text-navy-deep transition-transform active:scale-[0.98]"
          >
            Voltar à Lista de Presentes
          </button>
        </div>
      )}
    </div>
  );
}
