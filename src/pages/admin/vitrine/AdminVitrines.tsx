import React, { useEffect, useState } from 'react';
import { ArrowLeft, SearchX } from 'lucide-react';
import { VitrineImersiva } from './VitrineImersiva';
import { novaVitrine, vitrineStore, type Vitrine } from './vitrineStore';
import './vitrine.css';

/**
 * Seção Vitrines do admin (#vitrines): sempre o editor imersivo, sem listagem nem seletor de modelos.
 * - `#vitrines` (e o antigo `#vitrines/nova`) — abre a vitrine Espectro (ou a primeira que existir);
 *   as outras se abrem e se criam pelo menu Explorar do editor;
 * - `#vitrines/<id>` — editor; id inexistente mostra "Vitrine não encontrada".
 */

/** Vitrine aberta ao entrar em Vitrines. */
const PADRAO_ID = 'vit-espectro';

function NaoEncontrada() {
  return (
    <div className="vt-empty-page is-nf">
      <span className="vt-empty-ico" aria-hidden="true">
        <SearchX size={28} />
      </span>
      <h1>Vitrine não encontrada</h1>
      <p>Ela pode ter sido excluída, ou o endereço está incorreto.</p>
      <a href="#vitrines" className="vt-btn-new">
        <ArrowLeft size={18} aria-hidden="true" />
        Voltar para Vitrines
      </a>
    </div>
  );
}

function EditorExistente({ id }: { id: string; key?: string }) {
  // Retrato no momento de abrir: o editor trabalha num rascunho até salvar.
  const [inicial] = useState(() => vitrineStore.obter(id)) as [Vitrine | undefined];
  if (!inicial) return <NaoEncontrada />;
  return <VitrineImersiva inicial={inicial} novo={false} />;
}

/** Sem id: vai para a vitrine padrão (troca o endereço, sem deixar a entrada no histórico). */
function AbrirPadrao() {
  const destino = vitrineStore.obter(PADRAO_ID)?.id ?? vitrineStore.listar()[0]?.id;
  const [vazia] = useState(() => (destino ? null : novaVitrine())) as [Vitrine | null];
  useEffect(() => {
    if (destino) window.location.replace(`#vitrines/${destino}`);
  }, [destino]);
  return vazia ? <VitrineImersiva inicial={vazia} novo /> : null;
}

export function AdminVitrines({ sub }: { sub: string }) {
  if (!sub || sub === 'nova') return <AbrirPadrao />;
  return <EditorExistente key={sub} id={sub} />;
}

export default AdminVitrines;
