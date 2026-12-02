import { useEffect, useState } from 'react';

/**
 * Perfil ativo do protótipo (o mesmo "Selecionar perfil" do menu do usuário).
 * Só os perfis da vitrine IJC aparecem no menu (Aluno e Administrador foram retirados). Cuidador, Multiplicador, Supervisor e Avaliador são os
 * perfis da vitrine IJC (Jornada de Suporte Familiar para TEA): cada um vê status e ações diferentes
 * dentro de cada etapa. É navegação de perfil para demonstração, não autorização.
 */
export type PerfilId = 'aluno' | 'administrador' | 'cuidador' | 'multiplicador' | 'supervisor' | 'avaliador';
export type PerfilIjc = Extract<PerfilId, 'cuidador' | 'multiplicador' | 'supervisor' | 'avaliador'>;

export const PERFIS_PLATAFORMA: { id: PerfilId; label: string; sub: string }[] = [
  { id: 'cuidador', label: 'Cuidador', sub: 'IJC · Jornada TEA' },
  { id: 'multiplicador', label: 'Multiplicador', sub: 'IJC · Jornada TEA' },
  { id: 'supervisor', label: 'Supervisor', sub: 'IJC · Jornada TEA' },
  { id: 'avaliador', label: 'Avaliador', sub: 'IJC · Jornada TEA' },
];

const CHAVE = 'lector_perfil_ativo';
const EVENTO = 'lector-perfil-ativo';
const VALIDOS = new Set<string>(PERFIS_PLATAFORMA.map((p) => p.id));
export const URL_VITRINE_IJC = '/?vitrine=vit-ijc-jornada';

export const ehPerfilIjc = (p: string): p is PerfilIjc => p === 'cuidador' || p === 'multiplicador' || p === 'supervisor' || p === 'avaliador';

/** Na vitrine IJC, quem entra como Aluno é tratado como Cuidador (o participante da jornada). */
export const perfilIjcDe = (p: PerfilId): PerfilIjc => (ehPerfilIjc(p) ? p : 'cuidador');

export function lerPerfilAtivo(): PerfilId {
  try {
    const v = localStorage.getItem(CHAVE);
    return v && VALIDOS.has(v) ? (v as PerfilId) : 'cuidador';
  } catch {
    return 'cuidador';
  }
}

export function gravarPerfilAtivo(p: PerfilId) {
  try {
    localStorage.setItem(CHAVE, p);
  } catch {
    /* sem armazenamento: vale só nesta página */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: p }));
}

/** Perfis da equipe IJC: trabalham no painel (admin), cada um vendo só o que a sua permissão libera. */
export const ehPerfilEquipe = (p: PerfilId) => p === 'multiplicador' || p === 'avaliador' || p === 'supervisor';

/** Nome de cada pessoa da equipe IJC no protótipo. */
export const NOME_DO_PERFIL: Partial<Record<PerfilId, string>> = { supervisor: 'Alex', multiplicador: 'Guilherme', avaliador: 'Lucas' };

const K_USUARIO = 'ijc-usuario-v1';
const K_JORNADA = 'ijc-jornada-perfil-v1';
/** Nome do perfil na tela da jornada (a família é o cuidador). */
const PERFIL_JORNADA: Record<PerfilIjc, string> = { cuidador: 'familia', multiplicador: 'multiplicadora', avaliador: 'avaliador', supervisor: 'supervisor' };

/** Mantém o "usuário" do protótipo e o perfil da jornada iguais ao perfil escolhido no menu. */
function sincronizarComJornada(p: PerfilId) {
  if (!ehPerfilIjc(p)) return;
  try {
    localStorage.setItem(K_JORNADA, PERFIL_JORNADA[p]);
    const atual = JSON.parse(localStorage.getItem(K_USUARIO) ?? 'null') as { login: string; nome: string; perfil: string } | null;
    const rotulo = PERFIS_PLATAFORMA.find((x) => x.id === p)?.label ?? p;
    const mudou = atual?.perfil !== p;
    // Cuidador pelo menu: entra como a família de demonstração (Ana Paula Ribeiro, mãe do Davi, na Semana 7).
    const nome = NOME_DO_PERFIL[p] ?? (mudou ? 'Ana Paula Ribeiro' : atual?.nome) ?? rotulo;
    const familia = p === 'cuidador' ? (mudou ? 'f1' : (atual as { familia?: string } | null)?.familia ?? 'f1') : undefined;
    localStorage.setItem(K_USUARIO, JSON.stringify({ login: atual?.login ?? `${p}@teste.com`, nome, perfil: p, familia }));
  } catch {
    /* sem armazenamento */
  }
}

/** Janela de cima: dentro do iframe da navbar a navegação tem de acontecer na página, não no iframe. */
const janela = (): Window => {
  try {
    return window.top && window.top.location.origin === window.location.origin ? window.top : window;
  } catch {
    return window;
  }
};

/** Para onde cada perfil vai: a tela dele. null = fica onde está. */
export function destinoDoPerfil(p: PerfilId): string | null {
  const w = janela();
  const caminho = w.location.pathname;
  const noAdmin = caminho.startsWith('/admin');
  const naJornada = caminho.startsWith('/ijc') || new URLSearchParams(w.location.search).get('vitrine') === 'vit-ijc-jornada';
  if (p === 'administrador') return noAdmin ? '#vitrines' : '/admin.html#vitrines';
  if (ehPerfilEquipe(p)) return noAdmin ? '#trilhas' : '/admin.html#trilhas';
  if (p === 'cuidador') return caminho.startsWith('/ijc') ? null : URL_JORNADA_IJC;
  // Aluno (Lector): sai do painel e da jornada; nas demais telas do aluno só troca o perfil.
  return noAdmin || naJornada ? '/?tab=Explorar' : null;
}

export const URL_JORNADA_IJC = '/ijc/semana/0';

/**
 * Troca de perfil do menu do usuário, igual em todas as navbars: grava o perfil e leva a pessoa à tela dele
 * (Cuidador: jornada; Multiplicador, Avaliador e Supervisor: painel; Administrador: painel; Aluno: vitrine).
 * É navegação de perfil para demonstração, não autorização. Devolve true quando a página vai mudar.
 */
export function selecionarPerfil(p: PerfilId): boolean {
  gravarPerfilAtivo(p);
  sincronizarComJornada(p);
  const destino = destinoDoPerfil(p);
  if (!destino) return false;
  const w = janela();
  if (destino.startsWith('#')) {
    w.location.hash = destino;
    return false;
  }
  w.location.href = destino;
  return true;
}

/** Perfil ativo, sincronizado entre componentes e abas. */
export function usePerfilAtivo(): [PerfilId, (p: PerfilId) => void] {
  const [perfil, setPerfil] = useState<PerfilId>(() => lerPerfilAtivo());
  useEffect(() => {
    const local = (e: Event) => setPerfil((e as CustomEvent<PerfilId>).detail);
    const outraAba = (e: StorageEvent) => {
      if (e.key === CHAVE) setPerfil(lerPerfilAtivo());
    };
    window.addEventListener(EVENTO, local);
    window.addEventListener('storage', outraAba);
    return () => {
      window.removeEventListener(EVENTO, local);
      window.removeEventListener('storage', outraAba);
    };
  }, []);
  return [perfil, (p: PerfilId) => selecionarPerfil(p)];
}
