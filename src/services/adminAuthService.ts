import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';

export interface AdminOperationLog {
  id: string;
  username: string;
  action: string;
  at: string;
  detail?: string;
}

export interface AdminSessionInfo {
  authenticated: boolean;
  username?: string;
  expiresAt?: string;
  operations?: AdminOperationLog[];
}

const SUPABASE_TOKEN_STORAGE_KEY = 'casamento:adm:sb-token';
const FETCH_TIMEOUT_MS = 12_000;

export function getStoredSupabaseAdminToken(): string | null {
  try {
    return window.sessionStorage.getItem(SUPABASE_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredSupabaseToken(token: string | null): void {
  try {
    if (token) window.sessionStorage.setItem(SUPABASE_TOKEN_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(SUPABASE_TOKEN_STORAGE_KEY);
  } catch {
    // sessionStorage indisponível
  }
}

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkAdminSession(): Promise<AdminSessionInfo> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const token = getStoredSupabaseAdminToken();
    if (!token) return { authenticated: false };
    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: { action: 'session' },
        headers: { 'x-admin-token': token },
      });
      if (error || !data?.authenticated) {
        const status = (error as { context?: { status?: number } } | null)?.context?.status;
        if (status === 401 || data?.authenticated === false) {
          setStoredSupabaseToken(null);
        }
        return { authenticated: false };
      }
      return {
        authenticated: true,
        username: typeof data.username === 'string' ? data.username : undefined,
        expiresAt: typeof data.expiresAt === 'string' ? data.expiresAt : undefined,
        operations: Array.isArray(data.operations) ? (data.operations as AdminOperationLog[]) : [],
      };
    } catch {
      return { authenticated: false };
    }
  }

  try {
    const res = await fetchWithTimeout('/api/admin/session', { credentials: 'same-origin' });
    if (!res.ok) return { authenticated: false };
    const data = (await res.json()) as AdminSessionInfo;
    return data.authenticated ? data : { authenticated: false };
  } catch {
    return { authenticated: false };
  }
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<{ ok: boolean; username?: string; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: { action: 'login', username, password },
      });
      if (error || !data?.ok || !data?.token) {
        let serverError = data?.error;
        if (!serverError && error && typeof (error as { context?: { json?: () => Promise<unknown> } }).context?.json === 'function') {
          try {
            const parsed = (await (error as { context: { json: () => Promise<{ error?: string }> } }).context.json()) as { error?: string };
            serverError = parsed?.error;
          } catch {
            // resposta não-JSON
          }
        }
        return { ok: false, error: serverError || 'Login ou senha inválidos.' };
      }
      setStoredSupabaseToken(String(data.token));
      return { ok: true, username: String(data.username ?? username) };
    } catch {
      return { ok: false, error: 'Não foi possível conectar ao servidor de autenticação.' };
    }
  }

  try {
    const res = await fetchWithTimeout('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      username?: string;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'Login ou senha inválidos.' };
    }
    return { ok: true, username: data.username };
  } catch {
    return { ok: false, error: 'Não foi possível conectar ao servidor de autenticação.' };
  }
}

export async function logoutAdmin(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const token = getStoredSupabaseAdminToken();
    try {
      if (token) {
        await supabase.functions.invoke('admin-auth', {
          body: { action: 'logout' },
          headers: { 'x-admin-token': token },
        });
      }
    } catch {
      // limpeza de sessão local sempre executada no finally
    } finally {
      setStoredSupabaseToken(null);
    }
    return;
  }

  try {
    await fetchWithTimeout('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
  } catch {
    // segue limpeza local
  }
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const token = getStoredSupabaseAdminToken();
    if (!token) return { ok: false, error: 'Sessão expirada.' };
    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: { action: 'change-password', currentPassword, newPassword },
        headers: { 'x-admin-token': token },
      });
      if (error || !data?.ok) {
        let serverError = data?.error;
        if (!serverError && error && typeof (error as { context?: { json?: () => Promise<unknown> } }).context?.json === 'function') {
          try {
            const parsed = (await (error as { context: { json: () => Promise<{ error?: string }> } }).context.json()) as { error?: string };
            serverError = parsed?.error;
          } catch {
            // resposta não-JSON
          }
        }
        return { ok: false, error: serverError || 'Não foi possível alterar a senha.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erro ao conectar ao servidor.' };
    }
  }

  try {
    const res = await fetchWithTimeout('/api/admin/change-password', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'Não foi possível alterar a senha.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Erro ao conectar ao servidor.' };
  }
}
