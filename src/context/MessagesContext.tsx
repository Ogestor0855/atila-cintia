import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { recordActivityEvent, toggleFavoriteMessageId } from '../services/weddingDataHub';
import type { GuestMessage } from '../types';

interface MessagesContextValue {
  messages: GuestMessage[];
  approvedMessages: GuestMessage[];
  addMessage: (name: string, text: string) => void;
  approveMessage: (id: string) => void;
  rejectMessage: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function MessagesProvider({ children }: { children: ReactNode }) {
  // Sem mensagens fictícias: armazena exclusivamente mensagens reais enviadas pelos convidados
  const [rawMessages, setMessages] = useLocalStorage<GuestMessage[]>('casamento:mensagens', []);
  const messages = useMemo(() => (Array.isArray(rawMessages) ? rawMessages : []), [rawMessages]);

  const addMessage = useCallback(
    (name: string, text: string) => {
      const message: GuestMessage = {
        id: createMessageId(),
        name,
        text,
        approved: false,
        isFavorite: false,
        source: 'messages',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [message, ...(Array.isArray(prev) ? prev : [])]);
      recordActivityEvent({
        type: 'message_received',
        actorName: name,
        summary: `${name} enviou uma mensagem aos noivos.`,
      });
    },
    [setMessages],
  );

  const approveMessage = useCallback(
    (id: string) =>
      setMessages((prev) =>
        (Array.isArray(prev) ? prev : []).map((m) => (m.id === id ? { ...m, approved: true } : m)),
      ),
    [setMessages],
  );

  const rejectMessage = useCallback(
    (id: string) => setMessages((prev) => (Array.isArray(prev) ? prev : []).filter((m) => m.id !== id)),
    [setMessages],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      toggleFavoriteMessageId(id);
      setMessages((prev) =>
        (Array.isArray(prev) ? prev : []).map((m) =>
          m.id === id ? { ...m, isFavorite: !m.isFavorite } : m,
        ),
      );
    },
    [setMessages],
  );

  const approvedMessages = useMemo(() => messages.filter((m) => m.approved), [messages]);

  const value = useMemo<MessagesContextValue>(
    () => ({
      messages,
      approvedMessages,
      addMessage,
      approveMessage,
      rejectMessage,
      toggleFavorite,
    }),
    [addMessage, approveMessage, approvedMessages, messages, rejectMessage, toggleFavorite],
  );

  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

export function useMessages() {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error('useMessages deve ser usado dentro de MessagesProvider');
  return ctx;
}
