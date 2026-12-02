/**
 * Monta a Lívia — a mesma da Vitrine, com a RAG de /api/livia-chat — nas telas
 * que não são React: minha-area.html e social.html. Antes elas tinham uma cópia
 * inline do chat que respondia por palavra-chave, sem passar pela API.
 *
 * O widget renderiza o próprio botão flutuante e o modal, então aqui só entra
 * o nó onde ele monta.
 */
import { createRoot } from 'react-dom/client';
import { LiviaWidget } from './components/livia/LiviaWidget';

const root = document.createElement('div');
root.id = 'livia-root';
document.body.appendChild(root);

createRoot(root).render(<LiviaWidget />);

// O tour dessas páginas (?livia-tour=1) chama isto ao terminar; mantido para
// não quebrar esse fluxo, agora abrindo o chat pelo botão do próprio widget.
declare global {
  interface Window {
    openLiviaChatWithPostTourMsg?: () => void;
  }
}

window.openLiviaChatWithPostTourMsg = () => {
  document.querySelector<HTMLButtonElement>('.livia-fab')?.click();
};
