import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { loginAdmin } from '../services/adminAuthService';
import { siteConfig } from '../config/site';

export function AdminLogin({
  onAuthenticated,
  onBackToSite,
}: {
  onAuthenticated: (username: string) => void;
  onBackToSite: () => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!username.trim() || !password) {
      setError('Informe seu login e senha para acessar o painel.');
      return;
    }

    setSubmitting(true);
    setError('');
    const result = await loginAdmin(username.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Login ou senha inválidos.');
      return;
    }
    onAuthenticated(result.username ?? username.trim());
  };

  return (
    <div className="adm-shell relative flex min-h-[100svh] w-full flex-col items-center justify-center bg-[var(--adm-bg)] px-4 py-10 text-[var(--adm-ink)]">
      <div className="ios-page-enter w-full max-w-[880px]">
        {/* Barra superior minimalista */}
        <div className="mb-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToSite}
            className="adm-btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--adm-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--adm-icon)]" />
            <span>Voltar ao convite público</span>
          </button>

          <span className="hidden items-center gap-1.5 text-xs font-medium text-[var(--adm-ink-secondary)] sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#1F6D42]" />
            <span>Ambiente Seguro</span>
          </span>
        </div>

        {/* Cartão Editorial Split (Desktop 2 colunas / Mobile 1 coluna) */}
        <div className="adm-card-static grid overflow-hidden lg:grid-cols-12">
          {/* Coluna Editorial Esquerda */}
          <div className="flex flex-col justify-between border-b border-[var(--adm-border)] bg-[var(--adm-section-bg)] p-7 sm:p-9 lg:col-span-5 lg:border-r lg:border-b-0">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-bg)] text-[var(--adm-gold)]">
                  <svg width="26" height="20" viewBox="0 0 46 34" fill="none" aria-hidden="true">
                    <path
                      d="M23 10.6S19.3 8 19.3 5.5A2.2 2.2 0 0 1 23 4.3a2.2 2.2 0 0 1 3.7 1.2c0 2.5-3.7 5.1-3.7 5.1Z"
                      fill="currentColor"
                    />
                    <circle cx="17.2" cy="21" r="8.6" stroke="currentColor" strokeWidth="2.2" />
                    <circle cx="28.8" cy="21" r="8.6" stroke="currentColor" strokeWidth="2.2" />
                  </svg>
                </span>
                <div>
                  <p className="font-display text-2xl italic font-semibold leading-none text-[var(--adm-ink)]">
                    {siteConfig.coupleNames.groom} &amp; {siteConfig.coupleNames.bride}
                  </p>
                  <p className="font-cinzel mt-1 text-[10px] font-semibold tracking-[0.26em] text-[var(--adm-ink-secondary)]">
                    NOSSO CASAMENTO
                  </p>
                </div>
              </div>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--adm-ink-secondary)]">
                Central de Gestão
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight leading-snug text-[var(--adm-ink)]">
                Acompanhe cada detalhe do grande dia em tempo real.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--adm-ink-secondary)]">
                Confirmações de presença, lista de presentes PIX e presenciais, mensagens de carinho e auditoria em um
                só lugar.
              </p>
            </div>

            <div className="mt-8 space-y-2.5 border-t border-[var(--adm-border)] pt-5 text-xs text-[var(--adm-ink-secondary)]">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
                <span className="font-medium text-[var(--adm-ink)]">20 de fevereiro de 2027 · 16h30</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
                <span>Lounge Realizart · Fortaleza – CE</span>
              </div>
            </div>
          </div>

          {/* Coluna Formulário Direita */}
          <div className="bg-[var(--adm-card-bg)] p-7 sm:p-10 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--adm-ink)]">Entrar no Painel</h2>
                <p className="mt-1 text-sm text-[var(--adm-ink-secondary)]">
                  Informe suas credenciais de administrador para continuar.
                </p>
              </div>
              <span className="adm-badge-gold hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--adm-gold)]" />
                <span>Restrito</span>
              </span>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="adm-login-user"
                  className="mb-1.5 block text-sm font-medium text-[var(--adm-ink)]"
                >
                  Login
                </label>
                <div className="adm-input flex min-h-[48px] items-center gap-3 rounded-xl px-3.5">
                  <User className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
                  <input
                    id="adm-login-user"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Digite seu usuário"
                    className="w-full bg-transparent py-2.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="adm-login-pass"
                  className="mb-1.5 block text-sm font-medium text-[var(--adm-ink)]"
                >
                  Senha
                </label>
                <div className="adm-input flex min-h-[48px] items-center gap-3 rounded-xl px-3.5">
                  <Lock className="h-4 w-4 shrink-0 text-[var(--adm-icon)]" />
                  <input
                    id="adm-login-pass"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Digite sua senha"
                    className="w-full bg-transparent py-2.5 text-sm text-[var(--adm-ink)] placeholder:text-[var(--adm-ink-aux)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--adm-icon)] transition-colors hover:bg-[var(--adm-bg)] hover:text-[var(--adm-ink)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="adm-badge-danger rounded-xl px-4 py-2.5 text-xs font-medium"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="adm-btn-primary mt-1 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <span>Entrar no Painel</span>
                )}
              </button>
            </form>

            <p className="mt-7 border-t border-[var(--adm-border)] pt-4 text-xs leading-relaxed text-[var(--adm-ink-secondary)]">
              Sessão protegida por hash criptográfico e validação no servidor. Nenhuma credencial fica exposta no
              navegador.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
