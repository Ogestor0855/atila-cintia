import { useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import { useMessages } from '../context/MessagesContext';
import { siteConfig } from '../config/site';

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { messages, approveMessage, rejectMessage } = useMessages();
  const pending = messages.filter((m) => !m.approved);
  const approved = messages.filter((m) => m.approved);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (password === siteConfig.adminPassword) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Senha incorreta.');
    }
  };

  if (!unlocked) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
        <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/70" onClick={onClose} />
        <form
          onSubmit={handleUnlock}
          className="gold-frame relative w-full max-w-sm rounded-3xl bg-navy p-6 text-center"
        >
          <Lock className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
          <h3 className="font-display mt-3 text-lg text-offwhite">Painel dos Noivos</h3>
          <p className="mt-1 text-xs text-offwhite/60">Digite a senha para moderar as mensagens.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha"
            autoFocus
            className="focus-visible:ring-gold-light mt-4 w-full rounded-full border border-offwhite/25 bg-navy-deep/60 px-4 py-2.5 text-center text-sm text-offwhite placeholder:text-offwhite/40 focus:border-gold focus:outline-none focus-visible:ring-2"
          />
          {error && <p className="mt-2 text-xs text-rose">{error}</p>}
          <button
            type="submit"
            className="gold-frame mt-4 w-full rounded-full bg-gradient-to-b from-gold-light to-gold-deep py-2.5 text-sm font-semibold text-navy-deep"
          >
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fechar painel" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="gold-frame relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-navy p-5 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg text-offwhite">Moderação de Mensagens</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="focus-visible:ring-gold-light rounded-full text-offwhite/70 hover:text-offwhite focus-visible:outline-none focus-visible:ring-2"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
        <p className="mb-3 text-xs text-offwhite/60">
          Painel local (sem backend): visível só neste navegador. Aprove para publicar na seção "Deixe seu Carinho".
        </p>

        <h4 className="text-sm font-semibold text-gold-light">Pendentes ({pending.length})</h4>
        <ul className="mt-2 space-y-2">
          {pending.length === 0 && <li className="text-xs text-offwhite/50">Nenhuma mensagem pendente.</li>}
          {pending.map((m) => (
            <li key={m.id} className="gold-frame rounded-xl bg-ink/50 p-3">
              <p className="text-sm text-offwhite">{m.text}</p>
              <p className="mt-1 text-xs text-offwhite/60">— {m.name}</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => approveMessage(m.id)}
                  className="rounded-full bg-gold-deep px-3 py-1 text-xs font-semibold text-navy-deep"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  onClick={() => rejectMessage(m.id)}
                  className="rounded-full border border-rose/50 px-3 py-1 text-xs text-rose"
                >
                  Rejeitar
                </button>
              </div>
            </li>
          ))}
        </ul>

        <h4 className="mt-5 text-sm font-semibold text-gold-light">Publicadas ({approved.length})</h4>
        <ul className="mt-2 space-y-2">
          {approved.map((m) => (
            <li key={m.id} className="rounded-xl bg-ink/30 p-3">
              <p className="text-sm text-offwhite/80">{m.text}</p>
              <p className="mt-1 text-xs text-offwhite/50">— {m.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
