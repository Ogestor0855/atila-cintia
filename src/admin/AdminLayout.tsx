import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Activity,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { siteConfig } from '../config/site';

export type AdminSectionRoute =
  | '/adm/dashboard'
  | '/adm/confirmacoes'
  | '/adm/presentes'
  | '/adm/convidados'
  | '/adm/mensagens'
  | '/adm/atividades'
  | '/adm/configuracoes';

type NavGroup = 'overview' | 'management' | 'system';

interface NavItem {
  path: AdminSectionRoute;
  label: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  group: NavGroup;
  icon: LucideIcon;
  countKey?: 'confirmations' | 'gifts' | 'guests' | 'messages';
}

export const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  {
    path: '/adm/dashboard',
    label: 'Visão Geral',
    shortLabel: 'Início',
    title: 'Dashboard do Casamento',
    subtitle: 'Resumo executivo de presenças, presentes e interações ao vivo',
    group: 'overview',
    icon: LayoutDashboard,
  },
  {
    path: '/adm/atividades',
    label: 'Atividades',
    shortLabel: 'Ao Vivo',
    title: 'Atividades Recentes',
    subtitle: 'Linha do tempo em tempo real de cada interação no convite',
    group: 'overview',
    icon: Activity,
  },
  {
    path: '/adm/confirmacoes',
    label: 'Confirmações',
    shortLabel: 'RSVP',
    title: 'Confirmações de Presença',
    subtitle: 'Controle de presenças, acompanhantes e exportação em planilha',
    group: 'management',
    icon: CheckSquare,
    countKey: 'confirmations',
  },
  {
    path: '/adm/presentes',
    label: 'Presentes',
    shortLabel: 'Presentes',
    title: 'Gerenciamento de Presentes',
    subtitle: 'Pagamentos PIX, presentes físicos anunciados e estoque em tempo real',
    group: 'management',
    icon: Gift,
    countKey: 'gifts',
  },
  {
    path: '/adm/convidados',
    label: 'Convidados',
    shortLabel: 'Convidados',
    title: 'Lista de Convidados',
    subtitle: 'Visão consolidada por pessoa com presença, presentes e mensagens',
    group: 'management',
    icon: Users,
    countKey: 'guests',
  },
  {
    path: '/adm/mensagens',
    label: 'Mensagens',
    shortLabel: 'Mensagens',
    title: 'Mensagens dos Convidados',
    subtitle: 'Recados recebidos dos convidados com curadoria de favoritos',
    group: 'management',
    icon: MessageSquareHeart,
    countKey: 'messages',
  },
  {
    path: '/adm/configuracoes',
    label: 'Configurações',
    shortLabel: 'Config',
    title: 'Configurações & Segurança',
    subtitle: 'Credenciais de acesso, persistência e trilha de auditoria',
    group: 'system',
    icon: Settings,
  },
];

const NAV_GROUPS: Array<{ id: NavGroup; label: string }> = [
  { id: 'overview', label: 'Acompanhamento' },
  { id: 'management', label: 'Gestão do Evento' },
  { id: 'system', label: 'Sistema' },
];

function formatLastUpdate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
    .format(date)
    .replace(', ', ' às ');
}

function getDaysUntilWedding(): number {
  const target = new Date('2027-02-20T16:30:00-03:00').getTime();
  const diff = target - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function AdminLayout({
  activeRoute,
  username,
  lastUpdatedAt,
  counts,
  onNavigate,
  onOpenPublicSite,
  onLogout,
  children,
}: {
  activeRoute: AdminSectionRoute;
  username: string;
  lastUpdatedAt: Date;
  counts?: {
    confirmations: number;
    gifts: number;
    guests: number;
    messages: number;
  };
  onNavigate: (route: AdminSectionRoute) => void;
  onOpenPublicSite: () => void;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const currentMeta =
    ADMIN_NAV_ITEMS.find((item) => item.path === activeRoute) ?? ADMIN_NAV_ITEMS[0];

  const daysLeft = useMemo(() => getDaysUntilWedding(), []);

  useEffect(() => {
    if (!mobileDrawerOpen && !profileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen, profileMenuOpen]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDrawerOpen]);

  const handleNav = (route: AdminSectionRoute) => {
    setMobileDrawerOpen(false);
    setProfileMenuOpen(false);
    onNavigate(route);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[var(--adm-section-bg)] px-4 py-5 text-[var(--adm-ink)]">
      <div>
        {/* Assinatura da Marca / Workspace Header */}
        <div className="flex items-center gap-3 border-b border-[var(--adm-border)] pb-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-gold)] shadow-[0_1px_2px_rgba(41,37,33,0.04)]">
            <svg width="24" height="18" viewBox="0 0 46 34" fill="none" aria-hidden="true">
              <path
                d="M23 10.6S19.3 8 19.3 5.5A2.2 2.2 0 0 1 23 4.3a2.2 2.2 0 0 1 3.7 1.2c0 2.5-3.7 5.1-3.7 5.1Z"
                fill="currentColor"
              />
              <circle cx="17.2" cy="21" r="8.6" stroke="currentColor" strokeWidth="2.2" />
              <circle cx="28.8" cy="21" r="8.6" stroke="currentColor" strokeWidth="2.2" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="font-display truncate text-[1.35rem] italic font-semibold leading-tight text-[var(--adm-ink)]">
              {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}
            </p>
            <p className="font-cinzel mt-0.5 text-[9.5px] font-semibold tracking-[0.22em] text-[var(--adm-ink-secondary)]">
              GESTÃO DO CASAMENTO
            </p>
          </div>
        </div>

        {/* Navegação agrupada estilo Linear / Apple SaaS */}
        <nav aria-label="Navegação administrativa" className="mt-5 space-y-5">
          {NAV_GROUPS.map((group) => {
            const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group.id);
            return (
              <div key={group.id}>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--adm-ink-aux)]">
                  {group.label}
                </p>
                <div className="mt-1.5 space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active = item.path === activeRoute;
                    const badgeValue =
                      item.countKey && counts ? counts[item.countKey] : undefined;

                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => handleNav(item.path)}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                          active
                            ? 'border border-[var(--adm-border)] bg-[var(--adm-card-bg)] font-semibold text-[var(--adm-ink)] shadow-[0_1px_2px_rgba(56,37,31,0.05)]'
                            : 'border border-transparent font-medium text-[var(--adm-ink-body)] hover:bg-[var(--adm-bg)]/80 hover:text-[var(--adm-ink)]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-[var(--adm-gold)]"
                            />
                          )}
                          <Icon
                            className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                              active
                                ? 'text-[var(--adm-gold)]'
                                : 'text-[var(--adm-icon)] group-hover:text-[var(--adm-ink)]'
                            }`}
                            strokeWidth={1.85}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>

                        {typeof badgeValue === 'number' && badgeValue > 0 && (
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                              active
                                ? 'bg-[var(--adm-surface-active)] text-[var(--adm-primary)]'
                                : 'bg-[var(--adm-bg)] text-[var(--adm-ink-secondary)]'
                            }`}
                          >
                            {badgeValue}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bloco de Evento + Ações de Sessão */}
      <div className="mt-6 space-y-3 border-t border-[var(--adm-border)] pt-4">
        <div className="rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] px-3.5 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--adm-ink-secondary)]">Grande Dia</span>
            <span className="font-semibold tabular-nums text-[var(--adm-ink)]">
              {daysLeft > 0 ? `Faltam ${daysLeft}d` : 'Hoje'}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[var(--adm-ink)]">20 Fev 2027 · 16h30</p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--adm-ink-secondary)]">
            Lounge Realizart · Fortaleza
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="adm-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--adm-ink)]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
            <span>Convite</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="adm-btn-secondary flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[var(--adm-ink-secondary)] hover:text-[#A63228]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="adm-shell relative flex min-h-[100svh] w-full overflow-x-clip bg-[var(--adm-bg)] text-[var(--adm-ink)]">
      {/* Sidebar Desktop Fixa */}
      <aside className="hidden w-[264px] shrink-0 border-r border-[var(--adm-border)] bg-[var(--adm-section-bg)] lg:sticky lg:top-0 lg:block lg:h-[100svh]">
        {renderSidebarContent()}
      </aside>

      {/* Drawer Mobile */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu administrativo"
        >
          <div
            className="absolute inset-0 bg-[#292521]/35 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 h-full w-[280px] border-r border-[var(--adm-border)] bg-[var(--adm-section-bg)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Fechar menu"
              className="absolute right-3 top-3 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] hover:bg-[var(--adm-bg)]"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Coluna Principal sobre Branco Gelo #F1F0EC */}
      <div className="flex min-w-0 flex-1 flex-col bg-[var(--adm-bg)]">
        {/* Topbar Arquitetural Limpa */}
        <header className="sticky top-0 z-30 border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Abrir menu administrativo"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-ink)] transition-colors hover:bg-[var(--adm-bg)] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0 flex-1">
                {/* Breadcrumb de software */}
                <div className="flex items-center gap-1.5 text-xs text-[var(--adm-ink-secondary)]">
                  <span className="font-medium">Átila &amp; Cíntia</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--adm-ink-aux)]" />
                  <span className="font-semibold text-[var(--adm-ink)]">{currentMeta.label}</span>
                </div>
                <h1 className="mt-0.5 truncate text-xl font-semibold tracking-tight text-[var(--adm-ink)] sm:text-2xl">
                  {currentMeta.title}
                </h1>
              </div>
            </div>

            {/* Ações da Topbar */}
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="hidden items-center gap-2 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] px-3 py-2 text-xs font-medium text-[var(--adm-ink-secondary)] md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-[#1F6D42]" />
                <span>Sincronizado</span>
                <span className="text-[var(--adm-ink-aux)]">·</span>
                <CalendarDays className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
                <span className="text-[var(--adm-ink)]">20/02/2027</span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-expanded={profileMenuOpen}
                  className="adm-btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[var(--adm-ink)]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--adm-gold)]/40 bg-[var(--adm-surface-active)] font-display text-xs font-bold text-[var(--adm-primary)]">
                    A&amp;C
                  </span>
                  <span className="hidden max-w-[130px] truncate sm:inline">{username}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      aria-hidden="true"
                      className="fixed inset-0 z-10"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] p-1.5 shadow-[0_20px_44px_-14px_rgba(41,37,33,0.2)]">
                    <div className="border-b border-[var(--adm-border)] px-3 py-2.5 text-left">
                      <p className="text-xs font-semibold text-[var(--adm-ink)]">{username}</p>
                      <p className="mt-0.5 text-xs text-[var(--adm-ink-secondary)]">Administrador</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNav('/adm/configuracoes')}
                      className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--adm-ink)] hover:bg-[var(--adm-section-bg)]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
                      <span>Configurações e senha</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenPublicSite();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--adm-ink)] hover:bg-[var(--adm-section-bg)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
                      <span>Abrir site público</span>
                    </button>
                    <div className="my-1 border-t border-[var(--adm-border)]" />
                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#A63228] hover:bg-[#FDF1F0]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sair da conta</span>
                    </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Navegação Compacta Mobile */}
          <nav
            aria-label="Atalhos mobile"
            className="scrollbar-none mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:hidden"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.path === activeRoute;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs transition-all ${
                    active ? 'adm-tab-active' : 'adm-tab-idle'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-[var(--adm-gold)]' : 'text-[var(--adm-icon)]'
                    }`}
                  />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Área Principal */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 bg-[var(--adm-bg)] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>

        {/* Barra de Status Inferior Discreta */}
        <footer className="mt-auto border-t border-[var(--adm-border)] bg-[var(--adm-section-bg)] px-4 py-3 text-xs text-[var(--adm-ink-secondary)] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#1F6D42]" />
              <span className="font-semibold text-[var(--adm-ink)]">Sistema Online</span>
              <span className="text-[var(--adm-ink-aux)]">·</span>
              <span className="tabular-nums">Última atualização: {formatLastUpdate(lastUpdatedAt)}</span>
            </div>

            <span className="font-medium text-[var(--adm-ink-secondary)]">
              Átila &amp; Cíntia · Painel Administrativo
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
