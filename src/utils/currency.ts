const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? (Object.is(value, -0) ? 0 : value) : 0;
  return brlFormatter.format(safe);
}
