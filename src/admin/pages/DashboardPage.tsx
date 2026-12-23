import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Gift as GiftIcon,
  MessageSquareHeart,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { GiftPhoto } from '../../components/giftshop/GiftPhoto';
import type { WeddingActivityType } from '../../types';
import { formatBRL } from '../../utils/currency';
import type { AdminSectionRoute } from '../AdminLayout';
import type { useAdminWeddingData } from '../useAdminWeddingData';

type AdminData = ReturnType<typeof useAdminWeddingData>;

function formatShortDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(d)
    .replace(', ', ' · ');
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'AC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getActivityDotColor(type: WeddingActivityType): string {
  switch (type) {
    case 'rsvp_confirmed':
    case 'gift_payment_approved':
      return 'bg-[#1F6D42]';
    case 'rsvp_declined':
      return 'bg-[#A63228]';
    case 'gift_reserved':
    case 'gift_payment_failed':
      return 'bg-[#C68A2E]';
    default:
      return 'bg-[var(--adm-gold)]';
  }
}

export function DashboardPage({
  data,
  onNavigate,
}: {
  data: AdminData;
  onNavigate: (route: AdminSectionRoute) => void;
}) {
  const { metrics, rsvps, purchasedGiftsList, activities } = data;
  const latestRsvps = [...rsvps]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 5);
  const latestGifts = purchasedGiftsList.slice(0, 5);
  const latestActivities = activities.slice(0, 6);

  const totalCatalog =
    metrics.availableGiftsCount + metrics.reservedGiftsCount + metrics.purchasedGiftsCount;
  const giftsProgressPct =
    totalCatalog > 0 ? Math.round((metrics.purchasedGiftsCount / totalCatalog) * 100) : 0;

  return (
    <div className="ios-page-enter space-y-6">
      {/* 1. EXECUTIVE KPI STRIP (4 métricas densas de informação, zero cards redundantes) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Presença Confirmada */}
        <button
          type="button"
          onClick={() => onNavigate('/adm/confirmacoes')}
          className="adm-card group cursor-pointer p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
              Presenças Confirmadas
            </span>
            <UserCheck className="h-4 w-4 text-[var(--adm-icon)] transition-colors group-hover:text-[var(--adm-gold)]" />
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[2.35rem] font-semibold tracking-tight leading-none tabular-nums text-[var(--adm-ink)]">
              {metrics.totalConfirmedPeople}
            </span>
            <span className="adm-badge-success inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums">
              {metrics.confirmationRate}% sim
            </span>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--adm-bg)]">
            <div
              className="h-full rounded-full bg-[var(--adm-gold)] transition-all duration-500"
              style={{ width: `${metrics.confirmationRate}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[var(--adm-ink-secondary)]">
            <span>
              <strong className="font-semibold text-[var(--adm-ink)]">+{metrics.totalCompanions}</strong> acompanhantes
            </span>
            <span>{metrics.declinedCount} não irão</span>
          </div>
        </button>

        {/* KPI 2: Total Arrecadado PIX */}
        <button
          type="button"
          onClick={() => onNavigate('/adm/presentes')}
          className="adm-card group cursor-pointer p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
              Arrecadado via PIX
            </span>
            <Coins className="h-4 w-4 text-[var(--adm-gold)]" />
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="truncate text-[2rem] font-semibold tracking-tight leading-none tabular-nums text-[var(--adm-ink)] sm:text-[2.2rem]">
              {formatBRL(metrics.totalRevenue)}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="adm-badge-success rounded-md px-2 py-0.5 font-semibold tabular-nums">
              {metrics.paidPixGiftsCount} PIX
            </span>
            <span className="adm-badge-gold rounded-md px-2 py-0.5 font-semibold tabular-nums">
              {metrics.physicalAnnouncedCount} físicos
            </span>
          </div>

          <p className="mt-2.5 text-xs text-[var(--adm-ink-secondary)]">
            {metrics.reservedGiftsCount > 0
              ? `${metrics.reservedGiftsCount} aguardando confirmação PIX`
              : 'Nenhuma reserva PIX pendente'}
          </p>
        </button>

        {/* KPI 3: Progresso da Lista de Presentes */}
        <button
          type="button"
          onClick={() => onNavigate('/adm/presentes')}
          className="adm-card group cursor-pointer p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
              Lista de Presentes
            </span>
            <GiftIcon className="h-4 w-4 text-[var(--adm-icon)] transition-colors group-hover:text-[var(--adm-gold)]" />
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[2.35rem] font-semibold tracking-tight leading-none tabular-nums text-[var(--adm-ink)]">
                {metrics.purchasedGiftsCount}
              </span>
              <span className="text-sm font-medium tabular-nums text-[var(--adm-ink-secondary)]">
                / {totalCatalog}
              </span>
            </div>
            <span className="text-xs font-semibold tabular-nums text-[var(--adm-ink-body)]">
              {giftsProgressPct}%
            </span>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--adm-bg)]">
            <div
              className="h-full rounded-full bg-[var(--adm-gold)] transition-all duration-500"
              style={{ width: `${giftsProgressPct}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[var(--adm-ink-secondary)]">
            <span>
              <strong className="font-semibold text-[var(--adm-ink)]">{metrics.availableGiftsCount}</strong> disponíveis
            </span>
            <span>{metrics.reservedGiftsCount} reservados</span>
          </div>
        </button>

        {/* KPI 4: Convidados & Mensagens */}
        <button
          type="button"
          onClick={() => onNavigate('/adm/convidados')}
          className="adm-card group cursor-pointer p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--adm-ink-secondary)]">
              Base de Convidados
            </span>
            <Users className="h-4 w-4 text-[var(--adm-icon)] transition-colors group-hover:text-[var(--adm-gold)]" />
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="text-[2.35rem] font-semibold tracking-tight leading-none tabular-nums text-[var(--adm-ink)]">
              {metrics.totalGuestsRegistered}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--adm-ink-secondary)]">
              <MessageSquareHeart className="h-3.5 w-3.5 text-[var(--adm-gold)]" />
              <strong className="text-[var(--adm-ink)]">{metrics.totalMessages}</strong> recados
            </span>
          </div>

          <div className="mt-4 border-t border-[var(--adm-border)] pt-3 text-xs text-[var(--adm-ink-secondary)]">
            Consolidado automaticamente de confirmações e presentes.
          </div>
        </button>
      </div>

      {/* 2. SPLIT PRINCIPAL (7/5): CONFIRMAÇÕES RECENTES + PULSO DO EVENTO */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Confirmações Recentes */}
        <section className="adm-card-static overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--adm-border)] px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--adm-ink)]">Últimas Confirmações</h2>
              <p className="mt-0.5 text-xs text-[var(--adm-ink-secondary)]">
                Respostas mais recentes registradas pelo convite
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/adm/confirmacoes')}
              className="adm-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
            >
              <span>Ver todas</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
            </button>
          </div>

          {latestRsvps.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                <Users className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">Nenhuma confirmação ainda</p>
              <p className="mt-1 max-w-xs text-xs text-[var(--adm-ink-secondary)]">
                Assim que um convidado confirmar presença no site público, ela aparecerá aqui em tempo real.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                  <tr>
                    <th className="px-6 py-3">Convidado</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Acompanhantes</th>
                    <th className="px-6 py-3 text-right">Registrado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {latestRsvps.map((r, idx) => (
                    <tr key={`${r.submittedAt}-${idx}`} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-active)] text-xs font-semibold text-[var(--adm-primary)]">
                            {getInitials(r.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[var(--adm-ink)]">{r.name}</p>
                            {r.whatsapp && (
                              <p className="text-xs tabular-nums text-[var(--adm-ink-secondary)]">{r.whatsapp}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        {r.attending ? (
                          <span className="adm-badge-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Confirmado</span>
                          </span>
                        ) : (
                          <span className="adm-badge-danger inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Não irá</span>
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 font-medium tabular-nums text-[var(--adm-ink)]">
                        {r.attending ? `+${Math.max(0, r.guestsCount - 1)}` : '—'}
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                        {formatShortDateTime(r.submittedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Pulso de Confirmações (Gráfico + Breakdown) */}
        <section className="adm-card-static flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--adm-ink)]">Distribuição de Confirmações</h2>
            <p className="mt-0.5 text-xs text-[var(--adm-ink-secondary)]">
              Proporção consolidada entre confirmados e recusas
            </p>

            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="46" stroke="#E5E1D9" strokeWidth="11" fill="none" />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    stroke="#B18A50"
                    strokeWidth="11"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${(metrics.confirmationRate / 100) * 289} 289`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)]">
                    {metrics.confirmationRate}%
                  </span>
                  <span className="text-[11px] font-medium text-[var(--adm-ink-secondary)]">Presença</span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-4 text-xs">
                <div>
                  <div className="flex justify-between text-[var(--adm-ink-secondary)]">
                    <span className="font-medium">Confirmaram presença</span>
                    <strong className="text-sm tabular-nums text-[var(--adm-ink)]">
                      {metrics.confirmedResponsesCount}
                    </strong>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[var(--adm-bg)]">
                    <div
                      className="h-full rounded-full bg-[#1F6D42]"
                      style={{ width: `${metrics.confirmationRate}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[var(--adm-ink-secondary)]">
                    <span className="font-medium">Não poderão ir</span>
                    <strong className="text-sm tabular-nums text-[var(--adm-ink)]">{metrics.declinedCount}</strong>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-[var(--adm-bg)]">
                    <div
                      className="h-full rounded-full bg-[#A63228]"
                      style={{
                        width: `${
                          rsvps.length > 0 ? Math.round((metrics.declinedCount / rsvps.length) * 100) : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-[var(--adm-border)] pt-4 text-center">
            <div className="rounded-xl bg-[var(--adm-section-bg)] px-2.5 py-2.5">
              <p className="text-[11px] font-medium text-[var(--adm-ink-secondary)]">Titulares</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--adm-ink)]">
                {metrics.confirmedResponsesCount}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--adm-section-bg)] px-2.5 py-2.5">
              <p className="text-[11px] font-medium text-[var(--adm-ink-secondary)]">Acompanh.</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--adm-ink)]">
                +{metrics.totalCompanions}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--adm-surface-active)] px-2.5 py-2.5">
              <p className="text-[11px] font-semibold text-[var(--adm-primary)]">Total</p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums text-[var(--adm-ink)]">
                {metrics.totalConfirmedPeople}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 3. SPLIT INFERIOR (7/5): PRESENTES ESCOLHIDOS + TIMELINE AO VIVO */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Presentes Escolhidos */}
        <section className="adm-card-static overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--adm-border)] px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--adm-ink)]">Presentes Escolhidos</h2>
              <p className="mt-0.5 text-xs text-[var(--adm-ink-secondary)]">
                Itens pagos via PIX ou anunciados para entrega presencial
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/adm/presentes')}
              className="adm-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
            >
              <span>Gerenciar</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
            </button>
          </div>

          {latestGifts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                <GiftIcon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">Nenhum presente escolhido ainda</p>
              <p className="mt-1 max-w-sm text-xs text-[var(--adm-ink-secondary)]">
                Quando um convidado concluir um PIX ou anunciar entrega presencial, o registro aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                  <tr>
                    <th className="px-6 py-3">Presente</th>
                    <th className="px-3 py-3">Convidado</th>
                    <th className="px-3 py-3">Data</th>
                    <th className="px-6 py-3 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {latestGifts.map(({ gift, record }) => (
                    <tr key={gift.id} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          {gift.photo ? (
                            <GiftPhoto
                              gift={gift}
                              className="h-9 w-9 shrink-0 rounded-lg border border-[var(--adm-border)]"
                            />
                          ) : (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                              <GiftIcon className="h-4 w-4" />
                            </span>
                          )}
                          <span className="max-w-[175px] truncate font-semibold text-[var(--adm-ink)]">
                            {gift.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-[var(--adm-ink)]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{record?.buyerName || '—'}</span>
                          <span className="adm-badge-gold rounded-md px-2 py-0.5 text-[11px] font-semibold">
                            {record?.deliveryMethod === 'in_person' ? 'Físico' : 'PIX'}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                        {formatShortDateTime(record?.purchasedAt)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-[var(--adm-ink)]">
                        {formatBRL(record?.paidAmount ?? gift.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Timeline de Atividades em Tempo Real */}
        <section className="adm-card-static overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--adm-border)] px-6 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--adm-gold)]" />
              <h2 className="text-base font-semibold text-[var(--adm-ink)]">Linha do Tempo</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/adm/atividades')}
              className="adm-btn-secondary inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
            >
              <span>Ver tudo</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
            </button>
          </div>

          {latestActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                <Activity className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">Sem movimentações recentes</p>
              <p className="mt-1 max-w-xs text-xs text-[var(--adm-ink-secondary)]">
                Cada ação no site público é registrada automaticamente aqui.
              </p>
            </div>
          ) : (
            <div className="px-6 py-5">
              <ol className="relative space-y-5 border-l border-[var(--adm-border)] pl-5">
                {latestActivities.map((act) => (
                  <li key={act.id} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--adm-card-bg)] ${getActivityDotColor(act.type)}`}
                    />
                    <p className="text-sm font-medium leading-snug text-[var(--adm-ink)]">{act.summary}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                      {formatShortDateTime(act.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
