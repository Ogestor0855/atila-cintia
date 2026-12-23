import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  MessageSquareQuote,
  Phone,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { exportRsvpsToCsv } from '../../services/weddingDataHub';
import type { RsvpSubmission } from '../../types';
import type { useAdminWeddingData } from '../useAdminWeddingData';

type StatusFilter = 'all' | 'confirmed' | 'declined';
type SortOrder = 'newest' | 'oldest';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function ConfirmationsPage({ data }: { data: ReturnType<typeof useAdminWeddingData> }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [selected, setSelected] = useState<RsvpSubmission | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.rsvps]
      .filter((r) => {
        if (statusFilter === 'confirmed' && !r.attending) return false;
        if (statusFilter === 'declined' && r.attending) return false;
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.whatsapp.toLowerCase().includes(q) ||
          r.message.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [data.rsvps, search, sortOrder, statusFilter]);

  return (
    <div className="ios-page-enter space-y-5">
      {/* Container Unificado: Toolbar integrada + Tabela (padrão Linear / Stripe) */}
      <div className="adm-card-static overflow-hidden">
        {/* Toolbar integrada */}
        <div className="flex flex-col gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-card-bg)] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Segmented Control */}
            <div className="adm-segmented inline-flex w-fit flex-wrap items-center gap-1">
              {(
                [
                  { id: 'all', label: `Todas`, count: data.rsvps.length },
                  { id: 'confirmed', label: `Confirmados`, count: data.metrics.confirmedResponsesCount },
                  { id: 'declined', label: `Não irão`, count: data.metrics.declinedCount },
                ] as Array<{ id: StatusFilter; label: string; count: number }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={statusFilter === f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${
                    statusFilter === f.id ? 'adm-tab-active' : 'adm-tab-idle'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="tabular-nums text-[var(--adm-ink-secondary)]">{f.count}</span>
                </button>
              ))}
            </div>

            {/* Campo de busca */}
            <div className="adm-input flex min-h-10 items-center gap-2 rounded-xl px-3 sm:w-72">
              <Search className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
              <input
                type="search"
                aria-label="Pesquisar confirmações por nome, WhatsApp ou mensagem"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar nome, WhatsApp ou recado..."
                className="w-full bg-transparent py-1.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
              className="adm-btn-secondary inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--adm-ink)]"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
              <span>{sortOrder === 'newest' ? 'Mais recentes' : 'Mais antigas'}</span>
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => exportRsvpsToCsv(filtered)}
              className="adm-btn-primary inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar Excel (CSV)</span>
            </button>
          </div>
        </div>

        {/* Tabela */}
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-[var(--adm-ink-secondary)]">
            {data.rsvps.length === 0
              ? 'Nenhuma confirmação de presença registrada até o momento.'
              : 'Nenhuma confirmação encontrada com os filtros atuais.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                <tr>
                  <th className="px-6 py-3.5">Nome Completo</th>
                  <th className="px-3 py-3.5">WhatsApp</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5">Acompanhantes</th>
                  <th className="px-3 py-3.5">Mensagem</th>
                  <th className="px-3 py-3.5">Data e Horário</th>
                  <th className="px-6 py-3.5 text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {filtered.map((r, idx) => (
                  <tr key={`${r.submittedAt}-${idx}`} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                    <td className="px-6 py-4 font-semibold text-[var(--adm-ink)]">{r.name}</td>
                    <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">{r.whatsapp || '—'}</td>
                    <td className="px-3 py-4">
                      {r.attending ? (
                        <span className="adm-badge-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Confirmado
                        </span>
                      ) : (
                        <span className="adm-badge-danger inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <XCircle className="h-3.5 w-3.5" /> Não comparecerá
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">
                      {r.attending ? `+${Math.max(0, r.guestsCount - 1)} (${r.guestsCount} total)` : '0'}
                    </td>
                    <td className="max-w-[210px] truncate px-3 py-4 text-[var(--adm-ink-secondary)]">
                      {r.message || '—'}
                    </td>
                    <td className="px-3 py-4 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                      {formatDateTime(r.submittedAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="adm-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-over Drawer Lateral (estilo software profissional) */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detalhes da confirmação"
          className="fixed inset-0 z-50 flex justify-end bg-[#292521]/30 backdrop-blur-xs"
        >
          <div className="absolute inset-0" onClick={() => setSelected(null)} />
          <aside className="adm-drawer-enter relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--adm-icon)]">
                  Registro de Presença
                </p>
                <h3 className="mt-1 text-xl font-semibold text-[var(--adm-ink)]">{selected.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fechar detalhes"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] hover:bg-[var(--adm-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="flex items-center justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] px-4 py-3.5">
                <span className="text-xs font-medium text-[var(--adm-ink-secondary)]">Situação</span>
                {selected.attending ? (
                  <span className="adm-badge-success inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Presença confirmada
                  </span>
                ) : (
                  <span className="adm-badge-danger inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                    <XCircle className="h-3.5 w-3.5" /> Não comparecerá
                  </span>
                )}
              </div>

              <dl className="divide-y divide-[var(--adm-border)] rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-sm">
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <dt className="flex items-center gap-2 text-xs font-medium text-[var(--adm-ink-secondary)]">
                    <Phone className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> WhatsApp
                  </dt>
                  <dd className="font-semibold tabular-nums text-[var(--adm-ink)]">
                    {selected.whatsapp || 'Não informado'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <dt className="flex items-center gap-2 text-xs font-medium text-[var(--adm-ink-secondary)]">
                    <Users className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> Acompanhantes
                  </dt>
                  <dd className="font-semibold text-[var(--adm-ink)]">
                    {selected.attending
                      ? `+${Math.max(0, selected.guestsCount - 1)} (${selected.guestsCount} no total)`
                      : '0'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <dt className="flex items-center gap-2 text-xs font-medium text-[var(--adm-ink-secondary)]">
                    <CalendarDays className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> Registrado em
                  </dt>
                  <dd className="text-xs font-medium tabular-nums text-[var(--adm-ink)]">
                    {formatDateTime(selected.submittedAt)}
                  </dd>
                </div>
              </dl>

              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--adm-ink)]">
                  <MessageSquareQuote className="h-3.5 w-3.5 text-[var(--adm-gold)]" />
                  <span>Mensagem enviada</span>
                </p>
                <div className="adm-card-subtle mt-2 p-4 text-sm italic leading-relaxed text-[var(--adm-ink)]">
                  {selected.message ? `“${selected.message}”` : 'Nenhuma mensagem adicional deixada.'}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
