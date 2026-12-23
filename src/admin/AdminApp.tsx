import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  checkAdminSession,
  logoutAdmin,
  type AdminOperationLog,
} from '../services/adminAuthService';
import { AdminLayout, ADMIN_NAV_ITEMS, type AdminSectionRoute } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { useAdminWeddingData } from './useAdminWeddingData';
import { DashboardPage } from './pages/DashboardPage';
import { ConfirmationsPage } from './pages/ConfirmationsPage';
import { GiftsPage } from './pages/GiftsPage';
import { GuestsPage } from './pages/GuestsPage';
import { MessagesPage } from './pages/MessagesPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { SettingsPage } from './pages/SettingsPage';

function resolveAdminRoute(pathname: string): AdminSectionRoute {
  const clean = pathname.replace(/\/+$/, '') || '/adm';
  const match = ADMIN_NAV_ITEMS.find((item) => item.path === clean);
  return match ? match.path : '/adm/dashboard';
}

/** Montado apenas após autenticação confirmada para evitar carregar dados/assinaturas antes do login. */
function AuthenticatedAdminShell({
  pathname,
  username,
  operations,
  onNavigate,
  onLogout,
  onRefreshSession,
}: {
  pathname: string;
  username: string;
  operations: AdminOperationLog[];
  onNavigate: (path: string, replace?: boolean) => void;
  onLogout: () => void;
  onRefreshSession: () => void;
}) {
  const data = useAdminWeddingData();
  const activeRoute = resolveAdminRoute(pathname);

  return (
    <AdminLayout
      activeRoute={activeRoute}
      username={username}
      lastUpdatedAt={data.lastUpdatedAt}
      counts={{
        confirmations: data.rsvps.length,
        gifts: data.metrics.purchasedGiftsCount + data.metrics.reservedGiftsCount,
        guests: data.unifiedGuests.length,
        messages: data.allMessages.length,
      }}
      onNavigate={(route) => onNavigate(route, false)}
      onOpenPublicSite={() => onNavigate('/', false)}
      onLogout={onLogout}
    >
      {activeRoute === '/adm/dashboard' && (
        <DashboardPage data={data} onNavigate={(route) => onNavigate(route, false)} />
      )}
      {activeRoute === '/adm/confirmacoes' && <ConfirmationsPage data={data} />}
      {activeRoute === '/adm/presentes' && <GiftsPage data={data} />}
      {activeRoute === '/adm/convidados' && <GuestsPage data={data} />}
      {activeRoute === '/adm/mensagens' && <MessagesPage data={data} />}
      {activeRoute === '/adm/atividades' && <ActivitiesPage data={data} />}
      {activeRoute === '/adm/configuracoes' && (
        <SettingsPage
          username={username}
          operations={operations}
          onPasswordChanged={onRefreshSession}
        />
      )}
    </AdminLayout>
  );
}

export function AdminApp({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: (path: string, replace?: boolean) => void;
}) {
  const [authState, setAuthState] = useState<'checking' | 'guest' | 'authenticated'>('checking');
  const [username, setUsername] = useState('');
  const [operations, setOperations] = useState<AdminOperationLog[]>([]);
  const authGenRef = useRef(0);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const verifySession = useCallback(async () => {
    const gen = ++authGenRef.current;
    const info = await checkAdminSession();
    if (gen !== authGenRef.current) return;

    if (info.authenticated) {
      setAuthState('authenticated');
      setUsername(info.username ?? 'Administrador');
      setOperations(info.operations ?? []);
      if (pathnameRef.current === '/adm' || pathnameRef.current === '/adm/') {
        onNavigate('/adm/dashboard', true);
      }
    } else {
      setAuthState('guest');
      setUsername('');
      if (pathnameRef.current !== '/adm') {
        onNavigate('/adm', true);
      }
    }
  }, [onNavigate]);

  // Verifica sessão uma única vez na montagem (sem refazer fetch em cada clique da sidebar)
  useEffect(() => {
    let active = true;
    void (async () => {
      if (!active) return;
      await verifySession();
    })();
    return () => {
      active = false;
      authGenRef.current += 1;
    };
  }, [verifySession]);

  // Garante redirecionamento consistente quando a URL muda diretamente
  useEffect(() => {
    if (authState === 'authenticated' && (pathname === '/adm' || pathname === '/adm/')) {
      onNavigate('/adm/dashboard', true);
    } else if (authState === 'guest' && pathname !== '/adm') {
      onNavigate('/adm', true);
    }
  }, [authState, onNavigate, pathname]);

  const handleAuthenticated = (user: string) => {
    const gen = ++authGenRef.current;
    setUsername(user);
    setAuthState('authenticated');
    onNavigate('/adm/dashboard', true);
    void checkAdminSession()
      .then((info) => {
        if (gen === authGenRef.current && info.operations) {
          setOperations(info.operations);
        }
      })
      .catch(() => {
        // operações secundárias falharam sem afetar sessão autenticada
      });
  };

  const handleLogout = async () => {
    authGenRef.current += 1;
    await logoutAdmin();
    setAuthState('guest');
    setUsername('');
    setOperations([]);
    onNavigate('/adm', true);
  };

  if (authState === 'checking') {
    return (
      <div className="adm-shell flex min-h-[100svh] items-center justify-center bg-[var(--adm-bg)] text-[var(--adm-ink)]">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--adm-ink-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--adm-gold)]" />
          <span>Verificando sessão administrativa...</span>
        </div>
      </div>
    );
  }

  // Proteção total de todas as rotas /adm/* sem autenticação
  if (authState !== 'authenticated') {
    return (
      <AdminLogin
        onAuthenticated={handleAuthenticated}
        onBackToSite={() => onNavigate('/', false)}
      />
    );
  }

  return (
    <AuthenticatedAdminShell
      pathname={pathname}
      username={username}
      operations={operations}
      onNavigate={onNavigate}
      onLogout={() => void handleLogout()}
      onRefreshSession={() => void verifySession()}
    />
  );
}
