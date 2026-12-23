import { useEffect, useState } from 'react';

const STORAGE_KEY = 'casamento:convidado';

function readInitialGuestName(): string {
  if (typeof window === 'undefined') return '';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('convidado')?.trim();
    if (fromUrl) return fromUrl;
    return window.localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function useGuestName(): string {
  const [name] = useState<string>(readInitialGuestName);

  useEffect(() => {
    if (!name) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, name);
    } catch {
      // ignora quando localStorage não está disponível
    }
  }, [name]);

  return name;
}
