/**
 * Contexto da família na Jornada IJC (protótipo, sem servidor).
 * Tudo o que é da família (progresso, respostas, termos, documentos) fica guardado com o id da família:
 *  · o Cuidador logado usa a família dele;
 *  · a equipe (Multiplicador, Avaliador, Supervisor) usa a família que escolheu no Gerenciar (?familia=).
 * Este arquivo não importa nada, para poder ser usado pelos dados da jornada sem dependência circular.
 */
const K_USUARIO = 'ijc-usuario-v1';
const K_CONTEXTO = 'ijc-contexto-familia';
/** Família usada quando alguém entra como Cuidador sem família definida (ex.: troca de perfil no menu). */
export const FAMILIA_PADRAO = 'f1';

function lerJson<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

/** Família de que a tela está tratando agora. */
export function familiaAtual(): string {
  const u = lerJson<{ perfil?: string; familia?: string }>(K_USUARIO);
  if (!u || u.perfil === 'cuidador') return u?.familia ?? FAMILIA_PADRAO;
  try {
    const daUrl = new URLSearchParams(window.location.search).get('familia');
    if (daUrl) {
      localStorage.setItem(K_CONTEXTO, daUrl);
      return daUrl;
    }
    return localStorage.getItem(K_CONTEXTO) ?? FAMILIA_PADRAO;
  } catch {
    return FAMILIA_PADRAO;
  }
}

export function definirFamiliaContexto(id: string) {
  try {
    localStorage.setItem(K_CONTEXTO, id);
  } catch {
    /* sem armazenamento */
  }
}

/** Chaves do que é de cada família. */
export const chaveDaFamilia = {
  progresso: (f = familiaAtual()) => `ijc-prog-${f}`,
  resposta: (form: string, f = familiaAtual()) => `ijc-resp-${f}-${form}`,
  rascunho: (form: string, f = familiaAtual()) => `ijc-form-${f}-${form}`,
  termos: (f = familiaAtual()) => `ijc-termos-${f}`,
  documentos: (f = familiaAtual()) => `ijc-docs-${f}`,
};
