import { createContext, useContext, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { GuestMessage } from '../types';

// Mensagens de exemplo: ficam pendentes de aprovação como qualquer mensagem real
// de convidado — nunca aparecem publicamente sem os noivos aprovarem no painel.
const SEED: GuestMessage[] = [
  {
    id: 'seed-1',
    name: 'Rafael Costa',
    text: 'Um casal incrível! Que essa nova fase seja cheia de amor, respeito e conquistas!',
    approved: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    name: 'Mariana Silva',
    text: 'Que Deus abençoe sempre essa união! Que seja o início de uma linda e eterna caminhada juntos!',
    approved: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-3',
    name: 'Ana Beatriz',
    text: 'Estamos muito felizes por fazer parte desse momento tão especial!',
    approved: false,
    createdAt: new Date().toISOString(),
  },
];

interface MessagesContextValue {
  messages: GuestMessage[];
  approvedMessages: GuestMessage[];
  addMessage: (name: string, text: string) => void;
  approveMessage: (id: string) => void;
  rejectMessage: (id: string) => void;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

export function MessagesProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useLocalStorage<GuestMessage[]>('casamento:mensagens', SEED);

  const addMessage = (name: string, text: string) => {
    const message: GuestMessage = {
      id: crypto.randomUUID(),
      name,
      text,
      approved: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [message, ...prev]);
  };

  const approveMessage = (id: string) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, approved: true } : m)));

  const rejectMessage = (id: string) => setMessages((prev) => prev.filter((m) => m.id !== id));

  return (
    <MessagesContext.Provider
      value={{
        messages,
        approvedMessages: messages.filter((m) => m.approved),
        addMessage,
        approveMessage,
        rejectMessage,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessages() {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error('useMessages deve ser usado dentro de MessagesProvider');
  return ctx;
}
