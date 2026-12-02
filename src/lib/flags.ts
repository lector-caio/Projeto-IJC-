import { useEffect, useState } from 'react';

/** Flag de admin "Habilitar a funcionalidade de formulários" (Configurações › Customizações). Protótipo: fica no navegador. */
const CHAVE = 'lector-flag-formularios';
const EVENTO = 'lector-flag-formularios-mudou';

export const lerFlagFormularios = (): boolean => {
  try {
    return localStorage.getItem(CHAVE) !== '0';
  } catch {
    return true;
  }
};

export function gravarFlagFormularios(v: boolean) {
  try {
    localStorage.setItem(CHAVE, v ? '1' : '0');
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function useFlagFormularios(): boolean {
  const [v, setV] = useState(lerFlagFormularios);
  useEffect(() => {
    const f = () => setV(lerFlagFormularios());
    window.addEventListener(EVENTO, f);
    return () => window.removeEventListener(EVENTO, f);
  }, []);
  return v;
}
