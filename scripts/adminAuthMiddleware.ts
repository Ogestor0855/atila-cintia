import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

interface AdminAuthStore {
  username: string;
  passwordHash: string; // format: "<saltHex>:<scryptHashHex>"
  sessionSecret: string;
  updatedAt: string;
  operations: Array<{
    id: string;
    username: string;
    action: string;
    at: string;
    detail?: string;
  }>;
}

const DATA_DIR = path.resolve(process.cwd(), '.local-data');
const STORE_PATH = path.join(DATA_DIR, 'admin-auth.json');
const COOKIE_NAME = 'atila_cintia_adm_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_BODY_BYTES = 32_768;

// Hash scrypt salted da senha inicial solicitada para @atilatattoo (nunca em texto puro)
const INITIAL_USERNAME = '@atilatattoo';
const INITIAL_PASSWORD_SCRYPT =
  '24a65f103757fa6325758dc6b536420d:18dbcbbc04344e33ee3ff67d5fefa02fb54d5af6446230499ea7c601ae9389efe52c1526658d1432cad22875c36ea1f8ab1e40994c85272c7b32f7b17554fa4e';

// Rate limit em memória contra força bruta + revogação de tokens após logout
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const revokedTokens = new Map<string, number>();

function pruneRevokedTokens(): void {
  const now = Date.now();
  for (const [token, exp] of revokedTokens.entries()) {
    if (exp <= now) revokedTokens.delete(token);
  }
}

function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(plain: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(plain, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function loadStore(): AdminAuthStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as AdminAuthStore;
      if (parsed.username && parsed.passwordHash && parsed.sessionSecret) {
        return parsed;
      }
    } catch {
      // recria se corrompido
    }
  }
  const initial: AdminAuthStore = {
    username: INITIAL_USERNAME,
    passwordHash: INITIAL_PASSWORD_SCRYPT,
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    updatedAt: new Date().toISOString(),
    operations: [],
  };
  saveStore(initial);
  return initial;
}

function saveStore(store: AdminAuthStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

function signSession(username: string, exp: number, secret: string): string {
  const jti = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ u: username, exp, jti })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(token: string | undefined, secret: string): { username: string; exp: number } | null {
  if (!token) return null;
  pruneRevokedTokens();
  if (revokedTokens.has(token)) return null;

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return null;
    return { username: parsed.u, exp: parsed.exp };
  } catch {
    return null;
  }
}

function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie ?? '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const rawVal = part.slice(idx + 1).trim();
      try {
        out[key] = decodeURIComponent(rawVal);
      } catch {
        out[key] = rawVal;
      }
    }
  }
  return out;
}

function readJsonBody(req: IncomingMessage): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number }> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;
    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        settled = true;
        req.destroy();
        resolve({ ok: false, status: 413 });
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve({ ok: true, data: raw ? (JSON.parse(raw) as Record<string, unknown>) : {} });
      } catch {
        resolve({ ok: false, status: 400 });
      }
    });
    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, status: 400 });
    });
  });
}

function isCrossSitePost(req: IncomingMessage): boolean {
  const fetchSite = req.headers['sec-fetch-site'];
  if (typeof fetchSite === 'string' && fetchSite === 'cross-site') {
    return true;
  }
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (typeof origin === 'string' && typeof host === 'string') {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return true;
    } catch {
      return true;
    }
  }
  return false;
}

function isSecureRequest(req: IncomingMessage): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return Boolean((req.socket as { encrypted?: boolean }).encrypted);
}

function buildCookieHeader(req: IncomingMessage, value: string, maxAgeSec: number): string {
  const securePart = isSecureRequest(req) ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}${securePart}`;
}

function sendJson(res: ServerResponse, status: number, body: unknown, extraHeaders?: Record<string, string>): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function attachAdminApi(
  middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void },
): void {
  middlewares.use((req, res, next) => {
    const urlPath = (req.url ?? '').split('?')[0];
    if (!urlPath.startsWith('/api/admin/')) {
      next();
      return;
    }

    void (async () => {
      try {
        if (req.method === 'POST' && isCrossSitePost(req)) {
          sendJson(res, 403, { ok: false, error: 'Origem não autorizada.' });
          return;
        }

        const store = loadStore();
        const cookies = parseCookies(req);
        const rawCookieToken = cookies[COOKIE_NAME];
        const session = verifySession(rawCookieToken, store.sessionSecret);

        // GET /api/admin/session
        if (urlPath === '/api/admin/session' && req.method === 'GET') {
          if (!session) {
            sendJson(res, 401, { ok: false, authenticated: false });
            return;
          }
          sendJson(res, 200, {
            ok: true,
            authenticated: true,
            username: session.username,
            expiresAt: new Date(session.exp).toISOString(),
            operations: store.operations.slice(0, 25),
          });
          return;
        }

        // POST /api/admin/login
        if (urlPath === '/api/admin/login' && req.method === 'POST') {
          const ip = req.socket.remoteAddress ?? 'local';
          const now = Date.now();
          const tracker = loginAttempts.get(ip);
          if (tracker && tracker.resetAt > now && tracker.count >= 12) {
            sendJson(res, 429, { ok: false, error: 'Muitas tentativas. Aguarde 1 minuto e tente novamente.' });
            return;
          }

          const parsed = await readJsonBody(req);
          if (!parsed.ok) {
            sendJson(res, parsed.status, { ok: false, error: 'Requisição inválida.' });
            return;
          }
          const body = parsed.data;
          const username = typeof body.username === 'string' ? body.username.trim() : '';
          const password = typeof body.password === 'string' ? body.password : '';

          const userMatch = username.toLowerCase() === store.username.toLowerCase();
          const passMatch = verifyPassword(password, store.passwordHash);

          if (!userMatch || !passMatch) {
            const nextCount = tracker && tracker.resetAt > now ? tracker.count + 1 : 1;
            loginAttempts.set(ip, { count: nextCount, resetAt: now + 60_000 });
            sendJson(res, 401, { ok: false, error: 'Login ou senha inválidos.' });
            return;
          }

          loginAttempts.delete(ip);
          const exp = now + SESSION_TTL_MS;
          const token = signSession(store.username, exp, store.sessionSecret);
          store.operations.unshift({
            id: crypto.randomUUID(),
            username: store.username,
            action: 'login',
            at: new Date().toISOString(),
            detail: 'Sessão administrativa iniciada',
          });
          store.operations = store.operations.slice(0, 50);
          saveStore(store);

          const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
          sendJson(
            res,
            200,
            { ok: true, authenticated: true, username: store.username, expiresAt: new Date(exp).toISOString() },
            { 'Set-Cookie': buildCookieHeader(req, token, maxAgeSec) },
          );
          return;
        }

        // POST /api/admin/logout
        if (urlPath === '/api/admin/logout' && req.method === 'POST') {
          if (session && rawCookieToken) {
            revokedTokens.set(rawCookieToken, session.exp);
            store.operations.unshift({
              id: crypto.randomUUID(),
              username: session.username,
              action: 'logout',
              at: new Date().toISOString(),
              detail: 'Sessão encerrada',
            });
            store.operations = store.operations.slice(0, 50);
            saveStore(store);
          }
          sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildCookieHeader(req, '', 0) });
          return;
        }

        // POST /api/admin/change-password
        if (urlPath === '/api/admin/change-password' && req.method === 'POST') {
          if (!session) {
            sendJson(res, 401, { ok: false, error: 'Sessão expirada. Faça login novamente.' });
            return;
          }
          const parsed = await readJsonBody(req);
          if (!parsed.ok) {
            sendJson(res, parsed.status, { ok: false, error: 'Requisição inválida.' });
            return;
          }
          const body = parsed.data;
          const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
          const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

          if (newPassword.length < 6) {
            sendJson(res, 400, { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' });
            return;
          }
          if (!verifyPassword(currentPassword, store.passwordHash)) {
            sendJson(res, 400, { ok: false, error: 'A senha atual informada está incorreta.' });
            return;
          }

          store.passwordHash = hashPassword(newPassword);
          // Rotaciona o segredo de sessão para invalidar sessões antigas em outros dispositivos
          store.sessionSecret = crypto.randomBytes(32).toString('hex');
          store.updatedAt = new Date().toISOString();
          store.operations.unshift({
            id: crypto.randomUUID(),
            username: session.username,
            action: 'change_password',
            at: store.updatedAt,
            detail: 'Senha administrativa atualizada e sessões anteriores revogadas',
          });
          store.operations = store.operations.slice(0, 50);
          saveStore(store);

          const exp = Date.now() + SESSION_TTL_MS;
          const freshToken = signSession(session.username, exp, store.sessionSecret);
          const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);

          sendJson(
            res,
            200,
            { ok: true, message: 'Senha alterada com sucesso.' },
            { 'Set-Cookie': buildCookieHeader(req, freshToken, maxAgeSec) },
          );
          return;
        }

        sendJson(res, 404, { ok: false, error: 'Endpoint administrativo não encontrado.' });
      } catch {
        if (!res.headersSent) {
          sendJson(res, 500, { ok: false, error: 'Erro interno no serviço de autenticação.' });
        }
      }
    })();
  });
}

export function adminAuthPlugin(): Plugin {
  return {
    name: 'wedding-admin-auth-api',
    configureServer(server) {
      attachAdminApi(server.middlewares);
    },
    configurePreviewServer(server) {
      attachAdminApi(server.middlewares);
    },
  };
}
