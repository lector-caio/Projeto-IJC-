import React, { useMemo, useState } from 'react';
import { Check as CheckIcon, CirclePlay, GraduationCap, Route, Star, type LucideIcon } from 'lucide-react';
import { MINHA_AREA, type AtalhoMinhaArea } from '../biblioteca';
import { useNivel, useSujo } from '../pilha';
import { BotaoCancelar, Rodape, Selo, Tela } from '../ui';

/** Atalhos da Minha área para o carrossel (seleção múltipla em cartões). */

const ICONES: Record<string, LucideIcon> = {
  'ma-treinamentos': GraduationCap,
  'ma-trilhas': Route,
  'ma-habilidades': Star,
};

export function TelaMinhaArea({ jaIncluidos, onSelecionados }: { jaIncluidos: string[]; onSelecionados: (itens: AtalhoMinhaArea[]) => void }) {
  const nivel = useNivel();
  const [sel, setSel] = useState<string[]>([]);
  const [aviso, setAviso] = useState('');
  const ja = useMemo(() => new Set(jaIncluidos), [jaIncluidos]);
  useSujo(sel.length > 0);

  const confirmar = () => {
    if (!sel.length) {
      setAviso('Escolha pelo menos um atalho.');
      return;
    }
    nivel.concluir(() => onSelecionados(MINHA_AREA.filter((a) => sel.includes(a.id))));
  };

  return (
    <Tela
      tipo="minha-area"
      titulo="Adicionar atalhos da Minha área"
      subtitulo="Cada atalho vira um cartão no carrossel e leva o aluno direto para a área escolhida."
      rodape={
        <Rodape aviso={aviso} info={<span className="vf-cont-sel"><strong>{sel.length}</strong> {sel.length === 1 ? 'selecionado' : 'selecionados'}</span>}>
          <BotaoCancelar />
          <button type="button" className="adm-btn is-primary" onClick={confirmar}>
            Adicionar{sel.length ? ` (${sel.length})` : ''}
          </button>
        </Rodape>
      }
    >
      <div className="vf-atalhos" role="group" aria-label="Atalhos da Minha área">
        {MINHA_AREA.map((a) => {
          const I = ICONES[a.id] ?? CirclePlay;
          const bloqueado = ja.has(a.id);
          const marcado = bloqueado || sel.includes(a.id);
          return (
            <label key={a.id} className={`vf-atalho${marcado && !bloqueado ? ' is-sel' : ''}${bloqueado ? ' is-off' : ''}`}>
              <input
                type="checkbox"
                className="adm-check"
                checked={marcado}
                disabled={bloqueado}
                onChange={() => {
                  setAviso('');
                  setSel((s: string[]) => (s.includes(a.id) ? s.filter((x) => x !== a.id) : [...s, a.id]));
                }}
              />
              <span className="vf-atalho-ico" aria-hidden="true">
                <I />
              </span>
              <span className="vf-atalho-txt">
                <strong>{a.titulo}</strong>
                <small>{a.descricao}</small>
                {bloqueado && (
                  <Selo variante="ja" Icone={CheckIcon}>
                    Já no carrossel
                  </Selo>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </Tela>
  );
}
