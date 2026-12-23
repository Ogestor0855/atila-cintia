import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Gift as GiftIcon,
  Phone,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { UnifiedGuestRecord } from '../../types';
import { formatBRL } from '../../utils/currency';
import type { useAdminWeddingData } from '../useAdminWeddingData';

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

export function GuestsPage({ data }: { data: ReturnType<typeof useAdminWeddingData> }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<UnifiedGuestRecord | null>(null);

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
    if (!q) return data.unifiedGuests;
    return data.unifiedGuests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.whatsapp.toLowerCase().includes(q) ||
        g.gifts.some((gift) => gift.giftName.toLowerCase().includes(q)),
    );
  }, [data.unifiedGuests, search]);

  return (
    <div className="ios-page-enter space-y-5">
      {/* Container Unificado: Toolbar + Tabela */}
      <div className="adm-card-static overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--adm-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="adm-input flex min-h-10 flex-1 items-center gap-2.5 rounded-xl px-3.5 sm:max-w-md">
            <Search className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
            <input
              type="search"
              aria-label="Pesquisar convidado por nome, WhatsApp ou presente"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar convidado por nome, WhatsApp ou presente..."
              className="w-full bg-transparent py-1.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
            />
          </div>
          <span className="text-xs font-medium text-[var(--adm-ink-secondary)]">
            <strong className="text-[var(--adm-ink)]">{filtered.length}</strong> convidados cadastrados
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-[var(--adm-ink-secondary)]">
            Nenhum convidado registrado ainda. Convidados são adicionados automaticamente ao confirmar presença ou
            escolher um presente.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                <tr>
                  <th className="px-6 py-3.5">Nome</th>
                  <th className="px-3 py-3.5">WhatsApp</th>
                  <th className="px-3 py-3.5">Presença</th>
                  <th className="px-3 py-3.5">Acompanhantes</th>
                  <th className="px-3 py-3.5">Presente Escolhido</th>
                  <th className="px-3 py-3.5">Valor Gasto</th>
                  <th className="px-3 py-3.5">Interação</th>
                  <th className="px-6 py-3.5 text-right">Histórico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {filtered.map((guest) => (
                  <tr key={guest.key} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                    <td className="px-6 py-4 font-semibold text-[var(--adm-ink)]">{guest.name}</td>
                    <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">{guest.whatsapp || '—'}</td>
                    <td className="px-3 py-4">
                      {guest.attendance === 'confirmed' ? (
                        <span className="adm-badge-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Confirmado
                        </span>
                      ) : guest.attendance === 'declined' ? (
                        <span className="adm-badge-danger inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <XCircle className="h-3.5 w-3.5" /> Não irá
                        </span>
                      ) : (
                        <span className="adm-badge-gold inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <GiftIcon className="h-3.5 w-3.5 text-[var(--adm-gold)]" /> Presenteou
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">+{guest.companions}</td>
                    <td className="max-w-[190px] truncate px-3 py-4 text-[var(--adm-ink-secondary)]">
                      {guest.gifts.length > 0 ? guest.gifts.map((g) => g.giftName).join(', ') : '—'}
                    </td>
                    <td className="px-3 py-4 font-semibold tabular-nums text-[var(--adm-ink)]">
                      {guest.totalSpent > 0 ? formatBRL(guest.totalSpent) : '—'}
                    </td>
                    <td className="px-3 py-4 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                      {formatDateTime(guest.lastInteractionAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(guest)}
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

      {/* Slide-over Drawer Lateral de Histórico do Convidado */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Histórico do convidado"
          className="fixed inset-0 z-50 flex justify-end bg-[#292521]/30 backdrop-blur-xs"
        >
          <div className="absolute inset-0" onClick={() => setSelected(null)} />
          <aside className="adm-drawer-enter relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--adm-icon)]">
                  Perfil do Convidado
                </p>
                <h3 className="mt-1 text-xl font-semibold text-[var(--adm-ink)]">{selected.name}</h3>
                {selected.whatsapp && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--adm-ink-secondary)]">
                    <Phone className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> {selected.whatsapp}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fechar histórico"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] hover:bg-[var(--adm-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="adm-card-subtle p-3.5">
                  <span className="block text-[11px] text-[var(--adm-ink-secondary)]">Presença</span>
                  <strong className="mt-1 block text-sm text-[var(--adm-ink)]">
                    {selected.attendance === 'confirmed'
                      ? 'Confirmado'
                      : selected.attendance === 'declined'
                        ? 'Não irá'
                        : 'Presenteou'}
                  </strong>
                </div>
                <div className="adm-card-subtle p-3.5">
                  <span className="block text-[11px] text-[var(--adm-ink-secondary)]">Acompanhantes</span>
                  <strong className="mt-1 block text-sm tabular-nums text-[var(--adm-ink)]">
                    +{selected.companions}
                  </strong>
                </div>
                <div className="adm-card-subtle p-3.5">
                  <span className="block text-[11px] text-[var(--adm-ink-secondary)]">Total Pago</span>
                  <strong className="mt-1 block text-sm tabular-nums text-[var(--adm-primary)]">
                    {formatBRL(selected.totalSpent)}
                  </strong>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
                  Presentes escolhidos ({selected.gifts.length})
                </p>
                {selected.gifts.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--adm-ink-secondary)]">Nenhum presente escolhido ainda.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {selected.gifts.map((g, i) => (
                      <li
                        key={`${g.giftName}-${i}`}
                        className="adm-card-subtle flex items-center justify-between px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[var(--adm-ink)]">{g.giftName}</p>
                          <p className="mt-0.5 text-xs text-[var(--adm-ink-secondary)]">
                            {formatDateTime(g.date)} · {g.status}
                          </p>
                        </div>
                        <strong className="text-sm tabular-nums text-[var(--adm-ink)]">{formatBRL(g.amount)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
                  Mensagens ({selected.messages.length})
                </p>
                {selected.messages.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--adm-ink-secondary)]">Nenhuma mensagem registrada.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {selected.messages.map((m, i) => (
                      <li key={`${m.date}-${i}`} className="adm-card-subtle px-4 py-3.5 text-xs">
                        <p className="text-sm italic leading-relaxed text-[var(--adm-ink)]">“{m.text}”</p>
                        <p className="mt-1.5 text-xs text-[var(--adm-ink-secondary)]">{formatDateTime(m.date)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
