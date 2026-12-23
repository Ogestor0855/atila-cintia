import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArrowDown,
  ArrowUp,
  Blender,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  Gift as GiftIcon,
  Heart,
  Home,
  Lamp,
  Laptop,
  Layers,
  LayoutGrid,
  List,
  Luggage,
  Search,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react';
import giftshopSectionBg from '../assets/section-bgs/section-bg-03-giftshop.webp';
import { gifts } from '../data/gifts';
import type { GiftCategory } from '../types';
import { useCart } from '../context/CartContext';
import { useGiftInventory } from '../context/GiftInventoryContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ProductCard } from '../components/giftshop/ProductCard';
import { CornerFloral, WeddingCoupleHeader } from '../components/LuxuryOrnaments';
import { formatBRL } from '../utils/currency';
import { SectionNavArrow } from '../components/SectionNavArrow';
import { SectionPhotoBackdrop } from '../components/SectionPhotoBackdrop';
import { useReveal } from '../hooks/useReveal';

type SortOrder = 'relevancia' | 'menor-preco' | 'maior-preco';
type ViewMode = 'grid' | 'list';

const PAGE_SIZE = 12;

const CATEGORIES: Array<{ id: 'todos' | GiftCategory; label: string; icon: LucideIcon }> = [
  { id: 'todos', label: 'Todos', icon: GiftIcon },
  { id: 'casa-cozinha', label: 'Casa & Cozinha', icon: CookingPot },
  { id: 'eletrodomesticos', label: 'Eletrodomésticos', icon: Blender },
  { id: 'quarto-banho', label: 'Cama, Mesa e Banho', icon: Layers },
  { id: 'sala-decoracao', label: 'Decoração', icon: Lamp },
  { id: 'organizacao', label: 'Organização', icon: Archive },
  { id: 'tecnologia', label: 'Tecnologia', icon: Laptop },
  { id: 'lazer-viagem', label: 'Lazer & Viagem', icon: Luggage },
  { id: 'contribuicao-especial', label: 'Especial', icon: Heart },
];

/** Ícone linear de alianças entrelaçadas em marrom médio. */
function EditorialRingsIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="13.5" r="6.8" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="20" cy="13.5" r="6.8" stroke="currentColor" strokeWidth="1.45" />
      <path d="M12 4.5L13.6 6.4L12 7.5L10.4 6.4L12 4.5Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone linear de casa com coração centralizado (painel final de gratidão). */
function HomeHeartIcon({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 46" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 22.5L24 6.5L43 22.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 18.5V39.5C10.5 40.6 11.4 41.5 12.5 41.5H35.5C36.6 41.5 37.5 40.6 37.5 39.5V18.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 34.5S16.5 29.8 16.5 24.8A4.1 4.1 0 0 1 24 22.9a4.1 4.1 0 0 1 7.5 1.9C31.5 29.8 24 34.5 24 34.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Calcula janela compacta de índices de páginas para os indicadores de bolinhas. */
function getPageWindow(currentPage: number, totalPages: number): number[] {
  const maxDots = 5;
  if (totalPages <= maxDots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  let start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + maxDots - 1);
  if (end - start + 1 < maxDots) {
    start = Math.max(1, end - maxDots + 1);
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function GiftShop({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'todos' | GiftCategory>('todos');
  const [sort, setSort] = useState<SortOrder>('relevancia');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);
  const [favorites, setFavorites] = useLocalStorage<number[]>('casamento:favoritos', []);
  const { totalQuantity, totalPrice, openCart, cartPulseId, removedUnavailableNames, dismissRemovedNotice } = useCart();
  const { isPurchased } = useGiftInventory();
  const catalogTopRef = useRef<HTMLDivElement | null>(null);
  const gratitudeReveal = useReveal<HTMLDivElement>(0.15);

  const toggleFavorite = (id: number) =>
    setFavorites((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  const isSearching = search.trim().length > 0;

  // Presentes com pagamento aprovado (COMPRADO) desaparecem automaticamente da vitrine pública
  const publicGifts = useMemo(() => gifts.filter((g) => !isPurchased(g.id)), [isPurchased]);
  const activeFavoritesCount = useMemo(
    () => favorites.filter((id) => publicGifts.some((g) => g.id === id)).length,
    [favorites, publicGifts],
  );

  const filtered = useMemo(() => {
    let list = publicGifts;
    if (!isSearching && category !== 'todos') list = list.filter((g) => g.category === category);
    if (onlyFavorites) list = list.filter((g) => favorites.includes(g.id));
    if (isSearching) {
      const q = search.trim().toLowerCase();
      list = list.filter((g) => g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q));
    }
    const sorted = [...list];
    if (sort === 'menor-preco') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sort === 'maior-preco') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)));
    }
    return sorted;
  }, [category, onlyFavorites, favorites, search, sort, isSearching, publicGifts]);

  const filterKey = `${category}-${search}-${sort}-${onlyFavorites}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageGifts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pageDots = getPageWindow(safePage, totalPages);

  const goToPage = (nextPage: number) => {
    const clamped = Math.min(Math.max(nextPage, 1), totalPages);
    setPage(clamped);
    catalogTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const isHighlightsActive = sort === 'relevancia' && !onlyFavorites;

  return (
    <section
      id="presentes"
      className="relative flex min-h-[100svh] w-full flex-col overflow-x-clip bg-offwhite text-brown-deep"
    >
      {/* Subtle Editorial Photographic Backdrop */}
      <SectionPhotoBackdrop
        src={giftshopSectionBg}
        positionClass="bg-[position:center_32%] md:bg-[position:center_36%]"
        variant="balanced"
        surface="offwhite"
      />

      {/* Minimalist Architectural Corner Details */}
      <CornerFloral position="tl" />
      <CornerFloral position="tr" />
      <CornerFloral position="bl" />
      <CornerFloral position="br" />

      {/* ===== Main Centered Content Column ===== */}
      <div
        className={`relative z-10 mx-auto w-full max-w-[860px] px-4 sm:px-6 ${
          totalQuantity > 0
            ? 'pb-[calc(6.5rem+env(safe-area-inset-bottom))]'
            : 'pb-[max(2.2rem,calc(env(safe-area-inset-bottom)+1.4rem))]'
        }`}
        style={{
          paddingTop: 'max(1.85rem, calc(env(safe-area-inset-top) + 1rem))',
        }}
      >
        {/* 1. CABEÇALHO UNIFICADO À IDENTIDADE GLOBAL */}
        <header className="ios-page-enter mx-auto flex max-w-[540px] flex-col items-center px-6 text-center sm:px-8">
          <WeddingCoupleHeader />

          <div className="relative mt-2 inline-flex items-center justify-center">
            <h1 className="font-script inline-flex items-center justify-center whitespace-nowrap px-2 text-[2.95rem] font-normal leading-[1.08] text-[#442416] min-[390px]:text-[3.45rem] sm:text-[4.55rem]">
              <span>Lista de Presentes</span>
            </h1>
            <svg
              width="28"
              height="24"
              viewBox="0 0 30 26"
              fill="none"
              aria-hidden="true"
              className="-ml-1.5 mt-1 h-5 w-6 shrink-0 text-[#B58A50] sm:h-7 sm:w-8"
            >
              <path
                d="M15 23S4 16.2 4 9.2A5.6 5.6 0 0 1 15 6.8a5.6 5.6 0 0 1 11 2.4C26 16.2 15 23 15 23Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 420 20"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1.5 left-1/2 w-[90%] -translate-x-1/2 text-[#B58A50]/70"
            >
              <path d="M18 13C118 18 272 16 402 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          <p className="font-display mx-auto mt-3.5 max-w-[330px] text-[1.05rem] italic font-normal leading-[1.4] text-[#442416]/90 min-[390px]:text-[1.15rem] sm:mt-4 sm:max-w-[440px] sm:text-[1.28rem]">
            Escolha com carinho um presente especial
            <br />
            para fazer parte da nossa nova história.
          </p>
        </header>

        {/* 2. FAIXA HORIZONTAL COMPACTA DE INFORMAÇÕES */}
        <div className="scrollbar-none mx-auto mt-4 max-w-[600px] overflow-x-auto sm:mt-5">
          <div className="grid min-w-[308px] grid-cols-4 items-center rounded-2xl border border-[#B58A50]/40 bg-[#F0E7DC]/75 py-3 shadow-xs">
            <div className="relative flex flex-col items-center px-1 text-center sm:px-2.5">
              <GiftIcon className="h-[17px] w-[17px] text-[#70452E] sm:h-[20px] sm:w-[20px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-display mt-1 text-[11px] font-medium leading-[1.15] text-[#442416] sm:text-[13px]">
                <span className="sm:hidden">Presentes</span>
                <span className="hidden sm:inline">
                  Presentes
                  <br />
                  selecionados
                </span>
              </span>
              <span aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-7 w-px -translate-y-1/2 bg-[#B58A50]/45" />
            </div>

            <div className="relative flex flex-col items-center px-1 text-center sm:px-2.5">
              <Heart className="h-[17px] w-[17px] text-[#70452E] sm:h-[20px] sm:w-[20px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-display mt-1 text-[11px] font-medium leading-[1.15] text-[#442416] sm:text-[13px]">
                <span className="sm:hidden">Lista exclusiva</span>
                <span className="hidden sm:inline">
                  Lista
                  <br />
                  exclusiva
                </span>
              </span>
              <span aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-7 w-px -translate-y-1/2 bg-[#B58A50]/45" />
            </div>

            <div className="relative flex flex-col items-center px-1 text-center sm:px-2.5">
              <EditorialRingsIcon className="h-[17px] w-[22px] text-[#70452E] sm:h-[20px] sm:w-[25px]" />
              <span className="font-display mt-1 text-[11px] font-medium leading-[1.15] text-[#442416] sm:text-[13px]">
                <span className="sm:hidden">Novo lar</span>
                <span className="hidden sm:inline">
                  Nosso
                  <br />
                  novo lar
                </span>
              </span>
              <span aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-7 w-px -translate-y-1/2 bg-[#B58A50]/45" />
            </div>

            <div className="flex flex-col items-center px-1 text-center sm:px-2.5">
              <Home className="h-[17px] w-[17px] text-[#70452E] sm:h-[20px] sm:w-[20px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-display mt-1 text-[11px] font-medium leading-[1.15] text-[#442416] sm:text-[13px]">
                <span className="sm:hidden">Nosso sonho</span>
                <span className="hidden sm:inline">
                  Realize esse
                  <br />
                  sonho conosco
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* 3. NAVEGAÇÃO HORIZONTAL DE CATEGORIAS */}
        <nav aria-label="Categorias de presentes" className="mt-5">
          <div
            className={`scrollbar-none flex items-center gap-2 overflow-x-auto pb-1.5 sm:gap-2.5 ${
              isSearching ? 'opacity-50' : ''
            }`}
          >
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = !isSearching && category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={isSearching}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-left transition-all ${
                    active ? 'gift-pill-active font-semibold' : 'gift-pill-idle font-medium'
                  }`}
                >
                  <Icon
                    className={`h-[17px] w-[17px] shrink-0 ${active ? 'text-pure-white' : 'text-brown-medium'}`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span className="font-display whitespace-nowrap text-[14.5px] leading-tight sm:text-[15.5px]">
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* 4. BARRA DE PESQUISA */}
        <div className="mx-auto mt-3.5 max-w-[700px] sm:mt-4">
          <label htmlFor="busca-presente" className="sr-only">
            Encontre o presente ideal
          </label>
          <div className="gift-search-bar flex min-h-[46px] items-center gap-3 rounded-full px-4.5 py-2 sm:min-h-[50px] sm:px-5">
            <Search className="h-[18px] w-[18px] shrink-0 text-icon-wood" strokeWidth={1.7} aria-hidden="true" />
            <input
              id="busca-presente"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Encontre o presente ideal..."
              className="font-display w-full bg-transparent text-[15.5px] text-body-ink placeholder:text-aux-ink focus:outline-none sm:text-[16.5px]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-beige-light text-brown-coffee transition-colors hover:bg-beige-champagne"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 5. FILTROS & ALTERNÂNCIA GRADE / LISTA */}
        <div
          ref={catalogTopRef}
          className="mt-4 flex items-center justify-between gap-2 sm:mt-4.5 sm:gap-2.5"
        >
          <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
            <button
              type="button"
              onClick={() => {
                setSort('relevancia');
                setOnlyFavorites(false);
              }}
              aria-pressed={isHighlightsActive}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-[14px] sm:px-4 sm:text-[15px] ${
                isHighlightsActive ? 'gift-pill-active font-semibold' : 'gift-pill-idle font-medium'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${isHighlightsActive ? 'text-pure-white' : 'text-brown-medium'}`}
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>Destaques</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              aria-pressed={onlyFavorites}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-[14px] sm:px-4 sm:text-[15px] ${
                onlyFavorites ? 'gift-pill-active font-semibold' : 'gift-pill-idle font-medium'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${onlyFavorites ? 'text-pure-white' : 'text-brown-medium'}`}
                fill={onlyFavorites ? 'currentColor' : 'none'}
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>
                Favoritos{activeFavoritesCount > 0 ? ` (${activeFavoritesCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSort('menor-preco')}
              aria-pressed={sort === 'menor-preco'}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-[14px] sm:px-4 sm:text-[15px] ${
                sort === 'menor-preco' ? 'gift-pill-active font-semibold' : 'gift-pill-idle font-medium'
              }`}
            >
              <ArrowDown
                className={`h-3.5 w-3.5 ${sort === 'menor-preco' ? 'text-pure-white' : 'text-brown-medium'}`}
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>Menor preço</span>
            </button>

            <button
              type="button"
              onClick={() => setSort('maior-preco')}
              aria-pressed={sort === 'maior-preco'}
              className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-[14px] sm:px-4 sm:text-[15px] ${
                sort === 'maior-preco' ? 'gift-pill-active font-semibold' : 'gift-pill-idle font-medium'
              }`}
            >
              <ArrowUp
                className={`h-3.5 w-3.5 ${sort === 'maior-preco' ? 'text-pure-white' : 'text-brown-medium'}`}
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>Maior preço</span>
            </button>
          </div>

          {/* Alternância visualização Grade / Lista */}
          <div
            role="group"
            aria-label="Modo de visualização da lista"
            className="inline-flex h-[38px] shrink-0 overflow-hidden rounded-[12px] border border-beige-champagne bg-pure-white shadow-xs"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Visualizar em grade"
              className={`flex w-10 cursor-pointer items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-brown-coffee text-pure-white'
                  : 'text-brown-medium hover:bg-beige-light hover:text-brown-coffee'
              }`}
            >
              <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="Visualizar em lista"
              className={`flex w-10 cursor-pointer items-center justify-center border-l border-beige-champagne transition-colors ${
                viewMode === 'list'
                  ? 'bg-brown-coffee text-pure-white'
                  : 'text-brown-medium hover:bg-beige-light hover:text-brown-coffee'
              }`}
            >
              <List className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Aviso elegante caso algum item do carrinho tenha sido comprado por outro convidado */}
        {removedUnavailableNames.length > 0 && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#B58A50]/65 bg-[#F0E7DC] px-4 py-3 text-left text-xs leading-relaxed text-[#442416]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#70452E]" strokeWidth={1.9} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {removedUnavailableNames.length === 1
                  ? 'Um presente do seu carrinho não está mais disponível'
                  : 'Alguns presentes do seu carrinho não estão mais disponíveis'}
              </p>
              <p className="mt-0.5 text-[#70452E]">
                {removedUnavailableNames.join(', ')} acabou de ser escolhido por outro convidado. Você pode continuar
                escolhendo entre os {publicGifts.length} presentes disponíveis abaixo.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissRemovedNotice}
              aria-label="Dispensar aviso"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FAF7F2] text-[#442416] hover:bg-[#E8DCCE]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* 6. CARDS DE PRESENTES */}
        {filtered.length === 0 ? (
          <div className="gift-luxury-card mt-6 rounded-[22px] p-8 text-center">
            <p className="font-display text-2xl text-ink-black">
              {publicGifts.length === 0
                ? 'Todos os presentes já foram escolhidos!'
                : 'Nenhum presente encontrado'}
            </p>
            <p className="mt-1 text-sm text-desc-ink">
              {publicGifts.length === 0
                ? 'Muito obrigado pelo imenso carinho com o nosso novo lar.'
                : 'Tente limpar a busca ou explorar outra categoria da nossa lista.'}
            </p>
            {publicGifts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('todos');
                  setOnlyFavorites(false);
                  setSort('relevancia');
                }}
                className="gift-choose-btn mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 font-display text-[15px] font-semibold"
              >
                <GiftIcon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                <span>Ver todos os {publicGifts.length} presentes disponíveis</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === 'grid'
                  ? 'mt-5 grid grid-cols-2 gap-3 sm:gap-5'
                  : 'mt-5 flex flex-col gap-3.5'
              }
            >
              {pageGifts.map((gift, idx) => (
                <ProductCard
                  key={gift.id}
                  gift={gift}
                  favorite={favorites.includes(gift.id)}
                  featured={Boolean(gift.photo) && safePage === 1 && idx === 0 && isHighlightsActive}
                  viewMode={viewMode}
                  onToggleFavorite={() => toggleFavorite(gift.id)}
                  onOpenCart={openCart}
                />
              ))}
            </div>

            {/* 7. NAVEGAÇÃO INFERIOR DOS PRESENTES */}
            {totalPages > 1 && (
              <nav
                aria-label="Navegação de páginas da lista de presentes"
                className="mt-7 flex flex-col items-center gap-2"
              >
                <div className="flex items-center justify-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Página anterior"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige-champagne bg-pure-white text-brown-coffee shadow-xs transition-all hover:border-brown-light hover:bg-beige-light disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-2">
                    {pageDots.map((dotPage) => {
                      const active = dotPage === safePage;
                      return (
                        <button
                          key={dotPage}
                          type="button"
                          onClick={() => goToPage(dotPage)}
                          aria-label={`Ir para página ${dotPage}`}
                          aria-current={active ? 'page' : undefined}
                          className={`cursor-pointer rounded-full transition-all ${
                            active
                              ? 'h-2.5 w-2.5 bg-brown-coffee'
                              : 'h-2.5 w-2.5 border border-brown-light/80 bg-transparent hover:border-brown-coffee'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Próxima página"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige-champagne bg-pure-white text-brown-coffee shadow-xs transition-all hover:border-brown-light hover:bg-beige-light disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>

                <p className="font-display lining-nums tabular-nums text-[13.5px] font-medium tracking-[0.03em] text-aux-ink">
                  Página {safePage} de {totalPages} · {filtered.length}{' '}
                  {filtered.length === 1 ? 'presente disponível' : 'presentes disponíveis'}
                </p>
              </nav>
            )}
          </>
        )}

        {/* 8. PAINEL FINAL DE GRATIDÃO */}
        <div
          ref={gratitudeReveal.ref}
          className={`${gratitudeReveal.className} gift-gratitude-panel relative mx-auto mt-7 max-w-[660px] rounded-[22px] px-5 pb-6 pt-5 sm:mt-8 sm:rounded-[26px] sm:px-8 sm:pb-7 sm:pt-6`}
        >
          <div className="flex flex-col items-center justify-center gap-3.5 text-center sm:flex-row sm:gap-6 sm:text-left">
            <HomeHeartIcon className="h-11 w-11 shrink-0 text-brown-medium sm:h-12 sm:w-12" />

            <span
              aria-hidden="true"
              className="hidden h-12 w-px shrink-0 bg-beige-champagne sm:block"
            />

            <p className="font-display text-[1.18rem] italic font-normal leading-[1.38] text-brown-deep sm:text-[1.38rem]">
              Muito obrigado por fazer parte
              <br className="hidden sm:inline" /> deste momento tão especial em nossas vidas!
            </p>
          </div>

          <div className="mt-3 flex items-center justify-center" aria-hidden="true">
            <svg width="18" height="16" viewBox="0 0 24 22" fill="none" className="text-brown-medium">
              <path
                d="M12 20S2.5 13.8 2.5 7.2A4.8 4.8 0 0 1 12 5.4a4.8 4.8 0 0 1 9.5 1.8C21.5 13.8 12 20 12 20Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Seta editorial para continuar ao RSVP */}
        <SectionNavArrow currentSectionId="presentes" onNavigate={onNavigate} className="mt-6" />
      </div>

      {/* Barra flutuante exibida somente quando o convidado escolhe algum presente */}
      {totalQuantity > 0 && (
        <div
          id="presentes-carrinho"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4"
          style={{ paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
        >
          <button
            key={cartPulseId > 0 ? `pill-${cartPulseId}` : 'pill'}
            type="button"
            onClick={openCart}
            className={`gift-choose-btn pointer-events-auto mx-auto flex min-h-14 w-full max-w-[360px] cursor-pointer items-center justify-between rounded-full px-5 py-2 shadow-xl ${
              cartPulseId > 0 ? 'cart-pill-pulse' : ''
            }`}
          >
            <GiftIcon className="h-5 w-5 shrink-0 text-pure-white" strokeWidth={1.75} aria-hidden="true" />
            <div className="text-center leading-tight text-pure-white">
              <p className="font-display text-[13px] font-medium text-[#FAF7F2]">
                Presentes escolhidos ({totalQuantity})
              </p>
              <p className="font-display lining-nums tabular-nums text-[1.15rem] font-semibold">
                {formatBRL(totalPrice)}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-pure-white" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {totalQuantity > 0
          ? `${totalQuantity} ${totalQuantity === 1 ? 'presente escolhido' : 'presentes escolhidos'}, total ${formatBRL(totalPrice)}`
          : 'Nenhum presente escolhido ainda'}
      </p>
    </section>
  );
}
