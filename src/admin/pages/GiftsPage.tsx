import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Gift as GiftIcon,
  RotateCcw,
  Search,
  Truck,
} from 'lucide-react';
import { GiftPhoto } from '../../components/giftshop/GiftPhoto';
import { useToast } from '../../context/ToastContext';
import { gifts } from '../../data/gifts';
import type { GiftAvailabilityStatus, PaymentStatus } from '../../types';
import { formatBRL } from '../../utils/currency';
import type { useAdminWeddingData } from '../useAdminWeddingData';

type FilterTab = 'paid_pix' | 'in_person' | 'reserved' | 'available' | 'orders';

const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  approved: 'Pago (PIX aprovado)',
  in_person_announced: 'Físico anunciado',
  pending: 'Aguardando confirmação PIX',
  rejected: 'Recusado',
  cancelled: 'Cancelado',
  expired: 'Expirado',
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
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

export function GiftsPage({ data }: { data: ReturnType<typeof useAdminWeddingData> }) {
  const [tab, setTab] = useState<FilterTab>('orders');
  const [search, setSearch] = useState('');
  const [confirmRestoreId, setConfirmRestoreId] = useState<number | null>(null);
  const { showToast } = useToast();
  const { inventory, metrics } = data;

  const catalogRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gifts
      .map((gift) => {
        const status: GiftAvailabilityStatus = inventory.getStatus(gift.id);
        const record = inventory.getRecord(gift.id);
        const order = record?.activeOrderId
          ? inventory.orders.find((o) => o.id === record.activeOrderId)
          : undefined;
        const isInPerson =
          record?.deliveryMethod === 'in_person' || record?.paymentStatus === 'in_person_announced';
        return { gift, status, record, order, isInPerson };
      })
      .filter((row) => {
        if (tab === 'paid_pix' && !(row.status === 'purchased' && !row.isInPerson)) return false;
        if (tab === 'in_person' && !(row.status === 'purchased' && row.isInPerson)) return false;
        if (tab === 'reserved' && row.status !== 'reserved') return false;
        if (tab === 'available' && row.status !== 'available') return false;
        if (!q) return true;
        return (
          row.gift.name.toLowerCase().includes(q) ||
          (row.record?.buyerName ?? '').toLowerCase().includes(q) ||
          (row.record?.buyerWhatsapp ?? '').toLowerCase().includes(q) ||
          (row.order?.gatewayPaymentId ?? row.record?.activeOrderId ?? '').toLowerCase().includes(q)
        );
      });
  }, [inventory, search, tab]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inventory.orders;
    return inventory.orders.filter(
      (o) =>
        o.buyerName.toLowerCase().includes(q) ||
        o.buyerWhatsapp.toLowerCase().includes(q) ||
        o.items.some((i) => i.giftName.toLowerCase().includes(q)),
    );
  }, [inventory.orders, search]);

  const handleRestore = async (giftId: number, giftName: string) => {
    const res = await inventory.restoreGift(giftId, 'Restaurado pelo administrador em /adm/presentes');
    setConfirmRestoreId(null);
    if (res.ok) {
      showToast({
        title: 'Presente restaurado para disponível',
        description: `"${giftName}" voltou à lista pública (histórico preservado).`,
      });
      data.refreshAll();
    } else {
      showToast({
        tone: 'error',
        title: 'Não foi possível restaurar o presente',
        description: res.error || 'Tente novamente em instantes.',
      });
    }
  };

  return (
    <div className="ios-page-enter space-y-5">
      {/* 5 Métricas em barra executiva limpa */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
        <div className="adm-card p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--adm-ink-secondary)]">
            Disponíveis
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)]">
            {metrics.availableGiftsCount}
          </p>
        </div>

        <div className="adm-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--adm-ink-secondary)]">
              Aguardando PIX
            </p>
            <span className="h-2 w-2 rounded-full bg-[#C68A2E]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)]">
            {metrics.reservedGiftsCount}
          </p>
        </div>

        <div className="adm-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--adm-ink-secondary)]">
              Pagos via PIX
            </p>
            <span className="h-2 w-2 rounded-full bg-[#1F6D42]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)]">
            {metrics.paidPixGiftsCount}
          </p>
        </div>

        <div className="adm-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--adm-ink-secondary)]">
              Físicos
            </p>
            <span className="h-2 w-2 rounded-full bg-[var(--adm-gold)]" />
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)]">
            {metrics.physicalAnnouncedCount}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-[var(--adm-gold)]/45 bg-[var(--adm-surface-active)] p-5 lg:col-span-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--adm-primary)]">
            <Coins className="h-3.5 w-3.5 text-[var(--adm-gold)]" />
            <span>Recebido PIX</span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[var(--adm-ink)] sm:text-3xl">
            {formatBRL(metrics.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Container Unificado: Segmented Control + Busca + Tabela */}
      <div className="adm-card-static overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--adm-border)] p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="adm-segmented inline-flex w-fit flex-wrap items-center gap-1">
            {(
              [
                { id: 'orders', label: 'Operações', count: inventory.orders.length },
                { id: 'paid_pix', label: 'Pagos PIX', count: metrics.paidPixGiftsCount },
                { id: 'in_person', label: 'Físicos', count: metrics.physicalAnnouncedCount },
                { id: 'reserved', label: 'Aguardando PIX', count: metrics.reservedGiftsCount },
                { id: 'available', label: 'Disponíveis', count: metrics.availableGiftsCount },
              ] as Array<{ id: FilterTab; label: string; count: number }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={tab === f.id}
                onClick={() => {
                  setTab(f.id);
                  setConfirmRestoreId(null);
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${
                  tab === f.id ? 'adm-tab-active' : 'adm-tab-idle'
                }`}
              >
                <span>{f.label}</span>
                <span className="tabular-nums text-[var(--adm-ink-secondary)]">{f.count}</span>
              </button>
            ))}
          </div>

          <div className="adm-input flex min-h-10 items-center gap-2 rounded-xl px-3.5 sm:w-72">
            <Search className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
            <input
              type="search"
              aria-label="Buscar presentes por convidado, WhatsApp ou nome"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar convidado, WhatsApp ou presente..."
              className="w-full bg-transparent py-1.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
            />
          </div>
        </div>

        {tab === 'orders' ? (
          filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                <GiftIcon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[var(--adm-ink)]">
                Nenhuma operação de presente registrada ainda
              </p>
              <p className="mt-1 max-w-sm text-xs text-[var(--adm-ink-secondary)]">
                Pagamentos PIX e presentes físicos anunciados pelos convidados aparecerão automaticamente nesta lista.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                  <tr>
                    <th className="px-6 py-3.5">Convidado</th>
                    <th className="px-3 py-3.5">WhatsApp</th>
                    <th className="px-3 py-3.5">Presente Escolhido</th>
                    <th className="px-3 py-3.5">Qtd</th>
                    <th className="px-3 py-3.5">Valor</th>
                    <th className="px-3 py-3.5">Modalidade</th>
                    <th className="px-3 py-3.5">Data</th>
                    <th className="px-6 py-3.5 text-right">Status da Operação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {filteredOrders.map((order) => {
                    const isPhysical =
                      order.deliveryMethod === 'in_person' || order.paymentStatus === 'in_person_announced';
                    const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
                    return (
                      <tr key={order.id} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                        <td className="px-6 py-4 font-semibold text-[var(--adm-ink)]">{order.buyerName}</td>
                        <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">{order.buyerWhatsapp || '—'}</td>
                        <td className="px-3 py-4 text-[var(--adm-ink)]">
                          {order.items.map((i) => i.giftName).join(', ')}
                        </td>
                        <td className="px-3 py-4 tabular-nums text-[var(--adm-ink)]">{totalQty}</td>
                        <td className="px-3 py-4 font-semibold tabular-nums text-[var(--adm-ink)]">
                          {formatBRL(order.totalAmount)}
                        </td>
                        <td className="px-3 py-4">
                          {isPhysical ? (
                            <span className="adm-badge-gold inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                              <Truck className="h-3.5 w-3.5 text-[var(--adm-gold)]" /> Presencial
                            </span>
                          ) : (
                            <span className="adm-badge-neutral inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                              Via PIX
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-4 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                          {formatDateTime(order.paidAt ?? order.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              order.paymentStatus === 'approved'
                                ? 'adm-badge-success'
                                : order.paymentStatus === 'in_person_announced'
                                  ? 'adm-badge-gold'
                                  : order.paymentStatus === 'pending'
                                    ? 'adm-badge-warning'
                                    : 'adm-badge-danger'
                            }`}
                          >
                            {order.paymentStatus === 'pending' && order.guestDeclaredPaidAt
                              ? 'PIX informado · Aguardando'
                              : PAYMENT_LABELS[order.paymentStatus]}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : catalogRows.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-[var(--adm-ink-secondary)]">
            Nenhum presente encontrado nesta categoria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-xs font-semibold text-[var(--adm-ink-secondary)]">
                <tr>
                  <th className="px-6 py-3.5">Presente</th>
                  <th className="px-3 py-3.5">Convidado / WhatsApp</th>
                  <th className="px-3 py-3.5">Qtd</th>
                  <th className="px-3 py-3.5">Valor</th>
                  <th className="px-3 py-3.5">Modalidade</th>
                  <th className="px-3 py-3.5">Data</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {catalogRows.map(({ gift, status, record, isInPerson }) => (
                  <tr key={gift.id} className="transition-colors hover:bg-[var(--adm-section-bg)]">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        {gift.photo ? (
                          <GiftPhoto
                            gift={gift}
                            className="h-10 w-10 shrink-0 rounded-lg border border-[var(--adm-border)]"
                          />
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
                            <GiftIcon className="h-4 w-4" />
                          </span>
                        )}
                        <span className="font-semibold text-[var(--adm-ink)]">{gift.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-[var(--adm-ink)]">{record?.buyerName || '—'}</p>
                      {record?.buyerWhatsapp && (
                        <p className="text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                          {record.buyerWhatsapp}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 tabular-nums text-[var(--adm-ink)]">{record?.quantity ?? 1}</td>
                    <td className="px-3 py-3.5 font-semibold tabular-nums text-[var(--adm-ink)]">
                      {formatBRL(record?.paidAmount ?? gift.price)}
                    </td>
                    <td className="px-3 py-3.5 text-[var(--adm-ink)]">
                      {status === 'available' ? '—' : isInPerson ? 'Presencial' : 'Via PIX'}
                    </td>
                    <td className="px-3 py-3.5 text-xs tabular-nums text-[var(--adm-ink-secondary)]">
                      {status === 'purchased'
                        ? formatDateTime(record?.purchasedAt)
                        : status === 'reserved'
                          ? `Até ${formatDateTime(record?.reservedUntil)}`
                          : '—'}
                    </td>
                    <td className="px-3 py-3.5">
                      {status === 'purchased' && isInPerson ? (
                        <span className="adm-badge-gold inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <Truck className="h-3.5 w-3.5 text-[var(--adm-gold)]" /> Físico anunciado
                        </span>
                      ) : status === 'purchased' ? (
                        <span className="adm-badge-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Pago (PIX)
                        </span>
                      ) : status === 'reserved' ? (
                        <span className="adm-badge-warning inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">
                          <Clock className="h-3.5 w-3.5" /> Aguardando PIX
                        </span>
                      ) : (
                        <span className="adm-badge-neutral inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium">
                          Disponível
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {status !== 'available' ? (
                        confirmRestoreId === gift.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleRestore(gift.id, gift.name)}
                              className="adm-btn-primary inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                            >
                              <Check className="h-3.5 w-3.5" /> Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRestoreId(null)}
                              className="adm-btn-secondary cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRestoreId(gift.id)}
                            className="adm-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-[var(--adm-icon)]" /> Restaurar
                          </button>
                        )
                      ) : (
                        <span className="text-[var(--adm-ink-aux)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
