import { useEffect, useState } from 'react';

const STORAGE_KEY = 'casamento:convidado';

/**
 * Nome do convidado, se presente em `?convidado=Nome` na URL (persistido localmente
 * para sobreviver à navegação interna do funil). Vazio quando não há dado real —
 * nunca inventamos um nome.
 */
export function useGuestName() {
  const [name, setName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('convidado')?.trim();
    if (fromUrl) {
      setName(fromUrl);
      try {
        window.localStorage.setItem(STORAGE_KEY, fromUrl);
      } catch {
        // segue sem persistir
      }
    }
  }, []);

  return name;
}
