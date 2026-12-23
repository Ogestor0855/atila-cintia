import { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Gift as GiftIcon,
  MessageSquareHeart,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { WeddingActivityType } from '../../types';
import { formatBRL } from '../../utils/currency';
import type { useAdminWeddingData } from '../useAdminWeddingData';

type ActivityFilter = 'all' | 'rsvp' | 'gifts' | 'messages';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(d);
}

function renderActivityIcon(type: WeddingActivityType) {
  switch (type) {
    case 'rsvp_confirmed':
      return <CheckCircle2 className="h-4 w-4 text-[#1F6D42]" />;
    case 'rsvp_declined':
      return <XCircle className="h-4 w-4 text-[#A63228]" />;
    case 'gift_payment_approved':
      return <GiftIcon className="h-4 w-4 text-[#1F6D42]" />;
    case 'gift_reserved':
      return <Clock className="h-4 w-4 text-[#9A6318]" />;
    case 'gift_payment_failed':
      return <XCircle className="h-4 w-4 text-[#9A6318]" />;
    case 'gift_restored':
      return <RotateCcw className="h-4 w-4 text-[var(--adm-icon)]" />;
    case 'message_received':
      return <MessageSquareHeart className="h-4 w-4 text-[var(--adm-gold)]" />;
    default:
      return <ShieldCheck className="h-4 w-4 text-[var(--adm-icon)]" />;
  }
}

export function ActivitiesPage({ data }: { data: ReturnType<typeof useAdminWeddingData> }) {
  const [filter, setFilter] = useState<ActivityFilter>('all');

  const filtered = useMemo(() => {
    return data.activities.filter((ev) => {
      if (filter === 'all') return true;
      if (filter === 'rsvp') return ev.type === 'rsvp_confirmed' || ev.type === 'rsvp_declined';
      if (filter === 'gifts') {
        return (
          ev.type === 'gift_reserved' ||
          ev.type === 'gift_payment_approved' ||
          ev.type === 'gift_payment_failed' ||
          ev.type === 'gift_restored'
        );
      }
      return ev.type === 'message_received';
    });
  }, [data.activities, filter]);

  return (
    <div className="ios-page-enter space-y-5">
      {/* Container Unificado: Segmented Control + Timeline Vertical */}
      <div className="adm-card-static overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--adm-border)] p-4 sm:p-5">
          <div className="adm-segmented inline-flex w-fit flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: `Todas (${data.activities.length})` },
                { id: 'rsvp', label: 'Confirmações' },
                { id: 'gifts', label: 'Presentes e Pagamentos' },
                { id: 'messages', label: 'Mensagens' },
              ] as Array<{ id: ActivityFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs transition-all ${
                  filter === f.id ? 'adm-tab-active' : 'adm-tab-idle'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="adm-badge-success inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-[#1F6D42]" />
            Tempo real ativo
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
              <Activity className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">
              Nenhuma atividade registrada neste filtro
            </p>
            <p className="mt-1 max-w-sm text-xs text-[var(--adm-ink-secondary)]">
              Toda confirmação, presente reservado, pagamento aprovado ou mensagem aparece automaticamente aqui.
            </p>
          </div>
        ) : (
          <div className="px-6 py-6 sm:px-8">
            <ol className="relative space-y-6 border-l border-[var(--adm-border)] pl-7">
              {filtered.map((ev) => (
                <li key={ev.id} className="relative flex flex-wrap items-start justify-between gap-3">
                  <span className="absolute -left-[45px] top-0 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] shadow-[0_1px_2px_rgba(41,37,33,0.05)]">
                    {renderActivityIcon(ev.type)}
                  </span>

                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-[var(--adm-ink)]">{ev.summary}</p>
                    <p className="mt-1 text-xs text-[var(--adm-ink-secondary)]">
                      Origem: <span className="font-medium text-[var(--adm-ink)]">{ev.actorName}</span>
                      {typeof ev.amount === 'number' ? ` · ${formatBRL(ev.amount)}` : ''}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg bg-[var(--adm-section-bg)] px-2.5 py-1 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                    {formatDateTime(ev.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
