import { useEffect, useRef, useState } from 'react';

/**
 * Ferramenta de teste: um playerzinho quase invisível no canto direito. Ao clicar no ▶, ele preenche sozinho,
 * na tela, o formulário/termo aberto (campo a campo), avança as etapas e envia, seguindo para o próximo termo.
 * Passe o mouse para ele aparecer. O "R" liga o modo recusa (marca "Não aceito participar").
 */
const esperar = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

function setValor(el: HTMLInputElement | HTMLTextAreaElement, v: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const rotuloDe = (el: Element) => (el.closest('.ijc-campo')?.querySelector('label, .ijc-rotulo')?.textContent ?? (el as HTMLInputElement).placeholder ?? '').toLowerCase();

const FRASES = [
  'No café da manhã ele pediu o pão apontando para o pote, e eu esperei antes de entregar.',
  'Usamos o quadro de rotina antes de sair para a escola e a transição foi mais tranquila.',
  'Ele ficou agitado com o barulho do liquidificador; avisamos antes e deu certo.',
  'Oferecemos duas opções na hora do banho e ele escolheu sozinho.',
  'Na hora de dormir mantivemos a mesma sequência e ele dormiu mais cedo.',
  'Combinamos manter a meta e observar mais uma semana antes de mudar.',
];
let frase = 0;
/** Nome da família na tela (faixa da equipe) ou do usuário logado. */
function nomeFamilia(): string {
  const daFaixa = document.querySelector('.sw-faixa-fam b')?.textContent?.replace(/\s*\(.*$/, '');
  if (daFaixa) return daFaixa;
  try {
    return (JSON.parse(localStorage.getItem('ijc-usuario-v1') ?? 'null') as { nome?: string } | null)?.nome ?? 'Mariana Costa';
  } catch {
    return 'Mariana Costa';
  }
}
function textoPara(r: string): string {
  if (/cpf|documento|rg/.test(r)) return '123.456.789-09';
  if (/telefone|celular|whats|contato/.test(r)) return '(11) 9 8765-4321';
  if (/e-?mail/.test(r)) return 'familia@email.com';
  if (/avaliador/.test(r)) return 'Lucas';
  if (/multiplicador/.test(r)) return 'Guilherme';
  if (/cuidador|quem (preencheu|est[aá] respondendo)|respons[aá]vel|nome/.test(r)) return nomeFamilia();
  if (/canal/.test(r)) return 'Videochamada';
  return FRASES[frase++ % FRASES.length];
}
const hojeIso = () => new Date().toISOString().slice(0, 10);
const RISCO = /(risco|urg[eê]ncia|pensamento de|se machucar|se ferir|morto|suic|violenc)|^9\./;
/** Na demonstração, o roteiro liga `window.__ijcRisco` para registrar um sinal de risco de propósito. */
const comRisco = () => !!(window as unknown as { __ijcRisco?: boolean }).__ijcRisco;

export function AutoPreencher() {
  const [rodando, setRodando] = useState(false);
  const [recusa, setRecusa] = useState(false);
  const vivo = useRef(false);
  const recusaRef = useRef(false);
  recusaRef.current = recusa;

  useEffect(() => {
    vivo.current = rodando;
    if (!rodando) return;
    let parado = false;
    let semFormulario = 0;

    const foco = (el: Element) => el.scrollIntoView({ block: 'center', behavior: 'smooth' });

    /** Preenche o próximo campo pendente da etapa atual; devolve false se não há mais nada a preencher. */
    async function preencherUm(corpo: Element): Promise<boolean> {
      const texto = [...corpo.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[type=text],input[type=tel],input[type=email],input:not([type]),textarea')].find(
        (el) => !el.disabled && !el.readOnly && !el.value && el.offsetParent !== null,
      );
      if (texto) {
        foco(texto);
        await esperar(180);
        setValor(texto, textoPara(rotuloDe(texto)));
        return true;
      }
      const data = [...corpo.querySelectorAll<HTMLInputElement>('input[type=date]')].find((el) => !el.disabled && !el.value);
      if (data) {
        foco(data);
        await esperar(180);
        setValor(data, /nascimento/.test(rotuloDe(data)) ? '2018-05-14' : hojeIso());
        return true;
      }
      const hora = [...corpo.querySelectorAll<HTMLInputElement>('input[type=time]')].find((el) => !el.disabled && !el.value);
      if (hora) {
        setValor(hora, '10:00');
        return true;
      }
      const grupos = new Map<string, HTMLInputElement[]>();
      corpo.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((r) => {
        if (r.disabled) return;
        grupos.set(r.name, [...(grupos.get(r.name) ?? []), r]);
      });
      for (const g of grupos.values()) {
        if (g.some((r) => r.checked)) continue;
        const txt = (r: HTMLInputElement) => (r.closest('label')?.textContent ?? '').trim();
        const recusar = recusaRef.current ? g.find((r) => /^n[ãa]o (aceito|quero) participar/i.test(txt(r))) : undefined;
        const pergunta = `${rotuloDe(g[0])} ${(g[0].closest('.ijc-sec')?.querySelector('h3')?.textContent ?? '').toLowerCase()}`;
        let alvo = recusar;
        if (!alvo && RISCO.test(pergunta)) alvo = comRisco() ? g.find((r) => /^sim/i.test(txt(r))) ?? g[g.length - 1] : g.find((r) => /^(n[ãa]o|0)/i.test(txt(r))) ?? g[0];
        // Escalas (0 · Nenhuma vez, 1 · Vários dias…): uma resposta do meio, como numa aplicação real.
        if (!alvo && /^\d/.test(txt(g[0]))) alvo = g[Math.min(g.length - 1, Math.floor(Math.random() * 3))];
        alvo = alvo ?? g.find((r) => /^(sim|aceito|concordo|autorizo|m[ãa]e|pai)/i.test(txt(r))) ?? g[0];
        foco(alvo);
        await esperar(180);
        alvo.click();
        return true;
      }
      const caixa = [...corpo.querySelectorAll<HTMLInputElement>('input[type=checkbox]')].find((c) => !c.checked && !c.disabled);
      if (caixa) {
        foco(caixa);
        await esperar(180);
        caixa.click();
        return true;
      }
      return false;
    }

    async function ciclo() {
      while (!parado && vivo.current) {
        await esperar(260);
        const corpo = document.querySelector('.ijc-painel__corpo');
        if (!corpo) {
          // Entre um termo e outro (ou carregando) o painel some por instantes; depois de uns segundos, para.
          if (++semFormulario > 14) break;
          continue;
        }
        semFormulario = 0;
        const mexeu = await preencherUm(corpo);
        if (mexeu) continue;
        await esperar(350);
        // Na tela da semana o formulário não tem rodapé: quem avança é a seta lateral.
        const seta = document.querySelector<HTMLButtonElement>('.sw-seta--prox:not(:disabled)');
        const botao =
          [...document.querySelectorAll<HTMLButtonElement>('.ijc-painel__pe button')].find((b) => /Continuar|Enviar|Registrar/.test(b.textContent ?? '')) ??
          (seta && /etapa|Enviar|Registrar/i.test(seta.getAttribute('aria-label') ?? '') ? seta : undefined);
        if (!botao) break;
        botao.click();
        await esperar(700);
      }
      if (!parado) setRodando(false);
    }
    void ciclo();
    return () => {
      parado = true;
    };
  }, [rodando]);

  return (
    <div className="ijc-auto" aria-label="Ferramenta de teste: preenchimento automático">
      <button type="button" title={rodando ? 'Pausar preenchimento automático' : 'Preencher sozinho'} onClick={() => setRodando((r) => !r)}>
        {rodando ? '❚❚' : '▶'}
      </button>
      <button type="button" className={recusa ? 'is-on' : ''} title="Modo recusa: marca “Não aceito participar”" aria-pressed={recusa} onClick={() => setRecusa((r) => !r)}>
        R
      </button>
    </div>
  );
}
