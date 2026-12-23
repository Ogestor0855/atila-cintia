import { useState, type FormEvent } from 'react';
import { CheckCircle2, Database, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { changeAdminPassword, type AdminOperationLog } from '../../services/adminAuthService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { useToast } from '../../context/ToastContext';

function formatDateTime(iso: string): string {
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

export function SettingsPage({
  username,
  operations,
  onPasswordChanged,
}: {
  username: string;
  operations: AdminOperationLog[];
  onPasswordChanged: () => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { showToast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setSuccessMsg('');

    if (!currentPassword || !newPassword) {
      setError('Preencha a senha atual e a nova senha.');
      return;
    }
    if (newPassword.length < 6) {
      setError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('A confirmação da nova senha não coincide.');
      return;
    }

    setSaving(true);
    const res = await changeAdminPassword(currentPassword, newPassword);
    setSaving(false);

    if (!res.ok) {
      setError(res.error || 'Não foi possível alterar a senha.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMsg('Senha atualizada com sucesso e armazenada com novo hash criptográfico.');
    showToast({ title: 'Senha alterada com sucesso!' });
    onPasswordChanged();
  };

  return (
    <div className="ios-page-enter grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Formulário de alteração de senha */}
      <section className="adm-card-static p-6 lg:col-span-6">
        <div className="flex items-center gap-3 border-b border-[var(--adm-border)] pb-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-section-bg)] text-[var(--adm-icon)]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[var(--adm-ink)]">Alterar Senha</h2>
            <p className="text-xs text-[var(--adm-ink-secondary)]">Conta autenticada: {username}</p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="cfg-cur-pass" className="mb-1.5 block text-sm font-medium text-[var(--adm-ink)]">
              Senha atual
            </label>
            <input
              id="cfg-cur-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Digite sua senha atual"
              className="adm-input min-h-11 w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-[var(--adm-ink-aux)]"
            />
          </div>

          <div>
            <label htmlFor="cfg-new-pass" className="mb-1.5 block text-sm font-medium text-[var(--adm-ink)]">
              Nova senha (mínimo 6 caracteres)
            </label>
            <input
              id="cfg-new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Digite a nova senha"
              className="adm-input min-h-11 w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-[var(--adm-ink-aux)]"
            />
          </div>

          <div>
            <label htmlFor="cfg-confirm-pass" className="mb-1.5 block text-sm font-medium text-[var(--adm-ink)]">
              Confirmar nova senha
            </label>
            <input
              id="cfg-confirm-pass"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a nova senha"
              className="adm-input min-h-11 w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-[var(--adm-ink-aux)]"
            />
          </div>

          {error && (
            <p role="alert" className="adm-badge-danger rounded-xl px-4 py-2.5 text-xs font-medium">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="adm-badge-success flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="adm-btn-primary mt-2 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? 'Atualizando...' : 'Salvar Nova Senha'}</span>
          </button>
        </form>
      </section>

      {/* Status de Segurança & Auditoria */}
      <section className="space-y-5 lg:col-span-6">
        <div className="adm-card-static p-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--adm-border)] pb-4">
            <Database className="h-5 w-5 text-[var(--adm-icon)]" />
            <h2 className="text-lg font-semibold text-[var(--adm-ink)]">Integração e Segurança</h2>
          </div>

          <ul className="mt-4 space-y-3 text-xs">
            <li className="adm-card-subtle flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="text-[var(--adm-ink-secondary)]">Modo de persistência</span>
              <strong className="text-sm text-[var(--adm-ink)]">
                {isSupabaseConfigured ? 'Supabase Postgres + Realtime' : 'Local Sincronizado + API Node'}
              </strong>
            </li>
            <li className="adm-card-subtle flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="text-[var(--adm-ink-secondary)]">Proteção de senha</span>
              <strong className="text-sm text-[#1F6D42]">
                {isSupabaseConfigured ? 'Hash bcrypt (pgcrypto)' : 'Hash scrypt + Salt único'}
              </strong>
            </li>
            <li className="adm-card-subtle flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="text-[var(--adm-ink-secondary)]">Sessão administrativa</span>
              <strong className="text-sm text-[#1F6D42]">Cookie HttpOnly / Token Assinado</strong>
            </li>
          </ul>
        </div>

        <div className="adm-card-static p-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--adm-border)] pb-4">
            <ShieldCheck className="h-5 w-5 text-[var(--adm-icon)]" />
            <h2 className="text-lg font-semibold text-[var(--adm-ink)]">Auditoria Administrativa</h2>
          </div>

          {operations.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--adm-ink-secondary)]">Nenhum registro administrativo recente.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[var(--adm-border)] text-xs">
              {operations.slice(0, 8).map((op) => (
                <li key={op.id} className="flex items-center justify-between gap-2 py-3">
                  <span className="font-medium text-[var(--adm-ink)]">
                    {op.detail || op.action}{' '}
                    <span className="font-normal text-[var(--adm-ink-secondary)]">({op.username})</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[var(--adm-ink-secondary)]">
                    {formatDateTime(op.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
