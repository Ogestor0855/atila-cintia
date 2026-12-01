import { useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Heart,
  Gift as GiftIcon,
  Search,
  LayoutGrid,
  UtensilsCrossed,
  Blender,
  BedDouble,
  Sofa,
  Archive,
  Laptop,
  Luggage,
  ChevronDown,
  ChevronRight,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react';
import giftBox from '../assets/photos/giftshop-hero-box.jpg';
import giftShopBg from '../assets/backgrounds/giftshop-boxes.webp';
import { gifts, CATEGORY_LABELS } from '../data/gifts';
import type { GiftCategory } from '../types';
import { siteConfig } from '../config/site';
import { useCart } from '../context/CartContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ProductCard, formatBRL } from '../components/giftshop/ProductCard';
import { CartDrawer } from '../components/giftshop/CartDrawer';
import { CheckoutFlow } from '../components/giftshop/CheckoutFlow';
import { SwipeHint, CarouselArrow, DotIndicator, GoldDivider, RingsDivider, SectionNav } from '../components/Decor';
import { useReveal } from '../hooks/useReveal';

type SortOrder = 'relevancia' | 'menor-preco' | 'maior-preco';

const PAGE_SIZE = 6;

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

const CATEGORIES: Array<{ id: 'todos' | GiftCategory; label: string; icon: LucideIcon }> = [
  { id: 'todos', label: 'Todos os presentes', icon: LayoutGrid },
  { id: 'casa-cozinha', label: CATEGORY_LABELS['casa-cozinha'], icon: UtensilsCrossed },
  { id: 'eletrodomesticos', label: CATEGORY_LABELS.eletrodomesticos, icon: Blender },
  { id: 'quarto-banho', label: CATEGORY_LABELS['quarto-banho'], icon: BedDouble },
  { id: 'sala-decoracao', label: CATEGORY_LABELS['sala-decoracao'], icon: Sofa },
  { id: 'organizacao', label: CATEGORY_LABELS.organizacao, icon: Archive },
  { id: 'tecnologia', label: CATEGORY_LABELS.tecnologia, icon: Laptop },
  { id: 'lazer-viagem', label: CATEGORY_LABELS['lazer-viagem'], icon: Luggage },
  { id: 'contribuicao-especial', label: CATEGORY_LABELS['contribuicao-especial'], icon: GiftIcon },
];

const BENEFITS: Array<{ label: string; icon: LucideIcon }> = [
  { label: 'Compra Segura', icon: ShieldCheck },
  { label: 'Diversas Formas de Presentear', icon: CreditCard },
  { label: 'Presente com Amor', icon: Heart },
  { label: 'Presente Simbólico', icon: GiftIcon },
];

export function GiftShop({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'todos' | GiftCategory>('todos');
  const [sort, setSort] = useState<SortOrder>('relevancia');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useLocalStorage<number[]>('casamento:favoritos', []);
  const [groupIndex, setGroupIndex] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { items, totalQuantity, totalPrice, isOpen: cartOpen, openCart, closeCart } = useCart();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const header = useReveal<HTMLDivElement>();

  const toggleFavorite = (id: number) =>
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  // A busca sempre consulta os 120 presentes, independente da categoria selecionada.
  const isSearching = search.trim().length > 0;

  const filtered = useMemo(() => {
    let list = gifts;
    if (!isSearching && category !== 'todos') list = list.filter((g) => g.category === category);
    if (onlyFavorites) list = list.filter((g) => favorites.includes(g.id));
    if (isSearching) {
      const q = search.trim().toLowerCase();
      list = list.filter((g) => g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q));
    }
    const sorted = [...list];
    if (sort === 'menor-preco') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'maior-preco') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [category, onlyFavorites, favorites, search, sort, isSearching]);

  const groups = useMemo(() => chunk(filtered, PAGE_SIZE), [filtered]);
  const clampedGroup = Math.min(groupIndex, Math.max(groups.length - 1, 0));
  const groupKey = `${category}-${search}-${sort}-${onlyFavorites}`;
  const [lastGroupKey, setLastGroupKey] = useState(groupKey);
  if (groupKey !== lastGroupKey) {
    setLastGroupKey(groupKey);
    setGroupIndex(0);
  }

  const scrollToGroup = (index: number) => {
    const clamped = Math.min(Math.max(index, 0), groups.length - 1);
    const el = scrollerRef.current;
    if (el) el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
    setGroupIndex(clamped);
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    setGroupIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const scrollCategories = () => {
    const el = categoriesRef.current;
    if (!el) return;
    el.scrollBy({ left: el.clientWidth * 0.6, behavior: 'smooth' });
  };

  return (
    <section id="presentes" className="bg-navy-gradient relative overflow-hidden px-5 py-16">
      <img
        src={giftShopBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <img
        src={giftBox}
        alt="Caixa de presente decorada com laço dourado e flores"
        className="pointer-events-none absolute left-3 top-2 h-10 w-10 rounded-xl object-cover shadow-lg ring-2 ring-gold-light/40 sm:h-24 sm:w-24 sm:rounded-2xl"
      />

      <div ref={header.ref} className={`${header.className} relative mx-auto max-w-md text-center`}>
        <p className="font-display text-xs tracking-[0.3em] text-offwhite/80">
          {siteConfig.coupleNames.groom.toUpperCase()} &amp; {siteConfig.coupleNames.bride.toUpperCase()}
        </p>
        <div className="mx-auto mt-2 max-w-[140px]">
          <RingsDivider />
        </div>
        <h2 className="font-script text-shimmer giftshop-title mt-3">Lista de Presentes</h2>
        <p className="font-display mt-2 text-offwhite/85">
          Escolha um presente especial e faça parte da realização do nosso sonho!
        </p>
        <div className="mx-auto mt-3 max-w-[90px]">
          <GoldDivider icon={<Heart className="h-3 w-3 fill-current" strokeWidth={1.5} />} />
        </div>
      </div>

      <div className="relative mx-auto mt-6 flex max-w-lg divide-x divide-gold-deep/25 overflow-hidden rounded-2xl border border-gold-deep/30 bg-ink/40 py-3">
        {BENEFITS.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.label}
              className="flex flex-1 flex-col items-center gap-1 px-1 text-center text-[10px] leading-tight text-offwhite/85"
            >
              <Icon className="h-4 w-4 text-gold" strokeWidth={1.75} />
              {b.label}
            </div>
          );
        })}
      </div>

      <div className="relative mx-auto mt-6 max-w-lg">
        <label htmlFor="busca-presente" className="sr-only">
          Buscar presente
        </label>
        <div className="gold-frame flex items-center gap-2 rounded-full bg-ink/50 px-4 py-2.5 focus-within:ring-2 focus-within:ring-gold-light">
          <Search className="h-4 w-4 text-offwhite/70" strokeWidth={1.75} aria-hidden="true" />
          <input
            id="busca-presente"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar entre os 120 presentes..."
            className="w-full bg-transparent text-sm text-offwhite placeholder:text-offwhite/50 focus-visible:outline-none"
          />
        </div>
      </div>

      <div className="relative mx-auto mt-4 max-w-lg">
        <div className="flex items-center gap-2">
          <div
            ref={categoriesRef}
            className={`scrollbar-none flex flex-1 gap-2 overflow-x-auto pb-1 ${isSearching ? 'pointer-events-none opacity-40' : ''}`}
          >
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = !isSearching && category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-current={active}
                  className={`gold-frame flex shrink-0 flex-col items-center gap-1 rounded-2xl px-4 py-3 text-xs transition-all active:scale-95 ${
                    active ? 'bg-gradient-to-b from-gold-light to-gold-deep text-navy-deep' : 'bg-ink/40 text-offwhite/85'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                  <span className={active ? 'text-sm font-bold' : ''}>{c.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={scrollCategories}
            aria-label="Ver mais categorias"
            className="gold-frame flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/60 text-offwhite"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="relative mx-auto mt-4 flex max-w-lg flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-full border border-gold-deep/25 bg-ink/30 px-3 py-2 text-[11px] text-offwhite/80">
        <span className="flex items-center gap-1.5">
          <GiftIcon className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} /> {gifts.length} presentes disponíveis
        </span>
        <span className="text-gold/30">|</span>
        <button
          type="button"
          onClick={() => setOnlyFavorites((v) => !v)}
          aria-pressed={onlyFavorites}
          className={`flex items-center gap-1.5 rounded-full px-2 py-1 ${onlyFavorites ? 'bg-gold/15 text-gold-light' : ''}`}
        >
          <Heart className="h-3.5 w-3.5" fill={onlyFavorites ? 'currentColor' : 'none'} strokeWidth={1.75} /> Favoritos
          ({favorites.length})
        </button>
        <span className="text-gold/30">|</span>
        <div className="relative flex items-center gap-1.5">
          <span>Ordenar:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className="appearance-none rounded-full border border-offwhite/30 bg-navy py-1.5 pl-2 pr-5 text-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
          >
            <option value="relevancia">Relevância</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-1.5 h-3 w-3 text-offwhite/60" strokeWidth={2} />
        </div>
      </div>

      <div className="relative mx-auto mt-5 max-w-lg pb-28">
        <div
          key={groupKey}
          ref={scrollerRef}
          onScroll={handleScroll}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {groups.length === 0 && (
            <p className="w-full shrink-0 snap-center py-10 text-center text-sm text-offwhite/60">
              Nenhum presente encontrado com esse filtro.
            </p>
          )}
          {groups.map((group, gi) => (
            <div key={gi} className="grid w-full shrink-0 snap-center grid-cols-2 gap-3 px-0.5">
              {group.map((gift) => (
                <ProductCard
                  key={gift.id}
                  gift={gift}
                  favorite={favorites.includes(gift.id)}
                  onToggleFavorite={() => toggleFavorite(gift.id)}
                  onOpenCart={() => openCart()}
                />
              ))}
            </div>
          ))}
        </div>

        {groups.length > 1 && (
          <>
            <div className="mt-4 flex items-center justify-center gap-3">
              <CarouselArrow direction="left" onClick={() => scrollToGroup(groupIndex - 1)} disabled={groupIndex === 0} />
              <DotIndicator count={groups.length} active={clampedGroup} />
              <CarouselArrow
                direction="right"
                onClick={() => scrollToGroup(groupIndex + 1)}
                disabled={groupIndex >= groups.length - 1}
              />
            </div>
            <SwipeHint label="Deslize para ver mais presentes" />
            <p className="mt-1 text-center text-[11px] text-offwhite/50">
              Grupo {clampedGroup + 1} de {groups.length} · Exibindo {clampedGroup * PAGE_SIZE + 1}–
              {Math.min((clampedGroup + 1) * PAGE_SIZE, filtered.length)} de {filtered.length}
            </p>
          </>
        )}

        <SectionNav
          onBack={() => onNavigate('grande-dia')}
          onContinue={() => onNavigate('galeria')}
          stepLabel="04 · Lista de Presentes"
        />
      </div>

      {totalQuantity > 0 && (
        <div id="presentes-carrinho" className="pointer-events-none fixed inset-x-0 bottom-4 z-30 px-4">
          <button
            type="button"
            onClick={() => openCart()}
            className="gold-frame pointer-events-auto mx-auto flex w-full max-w-lg items-center justify-between rounded-full bg-gradient-to-b from-gold-light to-gold-deep px-5 py-3.5 font-display font-semibold text-navy-deep shadow-xl"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" strokeWidth={2} /> Ver Carrinho ({totalQuantity})
            </span>
            <span className="flex items-center gap-1">
              {formatBRL(totalPrice)} <span aria-hidden="true">›</span>
            </span>
          </button>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => closeCart()}
        onCheckout={() => {
          closeCart();
          setCheckoutOpen(true);
        }}
      />

      {checkoutOpen && (
        <CheckoutFlow
          onClose={() => {
            setCheckoutOpen(false);
          }}
        />
      )}

      {items.length > 0 && !cartOpen && !checkoutOpen && (
        <p className="sr-only" aria-live="polite">
          {totalQuantity} itens no carrinho, total {formatBRL(totalPrice)}
        </p>
      )}
    </section>
  );
}
