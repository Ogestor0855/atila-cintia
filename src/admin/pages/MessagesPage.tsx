import { useMemo, useState } from 'react';
import { CalendarDays, MessageSquareHeart, Search, Star } from 'lucide-react';
import type { useAdminWeddingData } from '../useAdminWeddingData';

type MessageFilter = 'all' | 'favorites';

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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'AC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MessagesPage({ data }: { data: ReturnType<typeof useAdminWeddingData> }) {
  const [filter, setFilter] = useState<MessageFilter>('all');
  const [search, setSearch] = useState('');

  const favoritesCount = useMemo(
    () => data.allMessages.filter((m) => m.isFavorite).length,
    [data.allMessages],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.allMessages.filter((m) => {
      if (filter === 'favorites' && !m.isFavorite) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.text.toLowerCase().includes(q);
    });
  }, [data.allMessages, filter, search]);

  return (
    <div className="ios-page-enter space-y-5">
      {/* Toolbar limpa com Segmented Control */}
      <div className="adm-card-static flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="adm-segmented inline-flex w-fit items-center gap-1">
          <button
            type="button"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs transition-all ${
              filter === 'all' ? 'adm-tab-active' : 'adm-tab-idle'
            }`}
          >
            <span>Todas</span>
            <span className="tabular-nums text-[var(--adm-ink-secondary)]">{data.allMessages.length}</span>
          </button>
          <button
            type="button"
            aria-pressed={filter === 'favorites'}
            onClick={() => setFilter('favorites')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs transition-all ${
              filter === 'favorites' ? 'adm-tab-active' : 'adm-tab-idle'
            }`}
          >
            <Star className="h-3.5 w-3.5 text-[var(--adm-gold)]" />
            <span>Favoritas</span>
            <span className="tabular-nums text-[var(--adm-ink-secondary)]">{favoritesCount}</span>
          </button>
        </div>

        <div className="adm-input flex min-h-10 items-center gap-2 rounded-xl px-3.5 sm:w-72">
          <Search className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
          <input
            type="search"
            aria-label="Buscar mensagem ou nome do convidado"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar mensagem ou convidado..."
            className="w-full bg-transparent py-1.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="adm-card-static flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
            <MessageSquareHeart className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">
            {filter === 'favorites' ? 'Nenhuma mensagem favorita ainda' : 'Nenhuma mensagem recebida'}
          </p>
          <p className="mt-1 max-w-sm text-xs text-[var(--adm-ink-secondary)]">
            {filter === 'favorites'
              ? 'Clique na estrela de qualquer recado para destacar suas mensagens preferidas.'
              : 'Mensagens enviadas pelos convidados na confirmação de presença aparecerão aqui.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((msg) => (
            <article key={msg.id} className="adm-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-surface-active)] text-xs font-semibold text-[var(--adm-primary)]">
                      {getInitials(msg.name)}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--adm-ink)]">{msg.name}</h3>
                      <p className="mt-0.5 inline-flex flex-wrap items-center gap-1.5 text-xs text-[var(--adm-ink-secondary)]">
                        <CalendarDays className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
                        <span className="tabular-nums">{formatDateTime(msg.createdAt)}</span>
                        {msg.source === 'rsvp' && (
                          <span className="adm-badge-gold rounded-md px-2 py-0.5 text-[11px] font-semibold">
                            Via RSVP
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => data.toggleFavoriteMessage(msg.id)}
                    aria-pressed={Boolean(msg.isFavorite)}
                    aria-label={msg.isFavorite ? 'Remover das favoritas' : 'Marcar como favorita'}
                    className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                      msg.isFavorite
                        ? 'border-[var(--adm-gold)]/55 bg-[var(--adm-surface-active)] text-[var(--adm-gold)]'
                        : 'border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)] hover:border-[var(--adm-gold)]/55 hover:text-[var(--adm-gold)]'
                    }`}
                  >
                    <Star className="h-4 w-4" fill={msg.isFavorite ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <p className="mt-4 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] px-4 py-3.5 text-sm italic leading-relaxed text-[var(--adm-ink)]">
                  “{msg.text}”
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
