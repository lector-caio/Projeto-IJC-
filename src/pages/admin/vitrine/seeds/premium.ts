import type { ItemCarrossel } from '../contrato';
import type { Vitrine } from '../vitrineStore';

/**
 * "Vitrine Lector Premium" (criada no editor imersivo em 24/11 e colocada no primeiro nível do Explorar).
 * Vira seed para existir em qualquer navegador; mesmos ids e mesma data da versão salva, então quem já
 * a tem (ou a editar depois) continua com a sua cópia.
 */
export function vitrinePremium(itens: (prefixo: string, refs: string[]) => ItemCarrossel[]): Vitrine {
  return {
    id: 'vit-mwuyqh7l-ylwal',
    nome: 'Vitrine Lector Premium',
    tipo: 'Vitrine',
    categoria: 'Institucional',
    idiomas: ['Português'],
    temaId: 'lector-noite',
    fonte: 'inter',
    cores: { fundo: '#041433', fundoCartao: '#0F294E', bordaCartao: '#1F3B66', fonte: '#FFFFFF', fonteSecundaria: '#A9B8D0', fonteTitulos: '#FFFFFF' },
    estiloPadrao: 'completo',
    permissoes: { publica: true, grupos: [], perfis: [] },
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-24T17:42:40.427Z',
    blocos: [
      {
        id: 'blk-mwuyqh7k-pvlas',
        tipo: 'hero',
        selo: 'Lector Academy',
        titulo: 'Aprenda o que move a sua carreira.',
        destaque: 'move',
        texto: 'Trilhas, treinamentos e certificações criados para o seu dia a dia — no seu ritmo, de qualquer lugar.',
        botao: 'Começar agora',
        link: '',
        botao2: 'Ver trilhas',
        imagem: '/images/capa-profissional.jpg',
        layout: 'lado',
        alinhamento: 'esquerda',
        altura: 'alta',
        escurecer: 45,
      },
      {
        id: 'blk-mwuyqh7k-cv1yf',
        tipo: 'numeros',
        estilo: 'linha',
        itens: [
          { id: 'nm-mwuyqh7k-czedt', valor: '+120', rotulo: 'treinamentos' },
          { id: 'nm-mwuyqh7k-t2nxp', valor: '48', rotulo: 'trilhas completas' },
          { id: 'nm-mwuyqh7k-e74uw', valor: '4,9', rotulo: 'avaliação média' },
          { id: 'nm-mwuyqh7k-vdrna', valor: '24h', rotulo: 'acesso todos os dias' },
        ],
      },
      {
        id: 'blk-mwuyqh7k-5mohd',
        tipo: 'carrossel',
        titulo: 'Continue de onde parou',
        mostrarTitulo: true,
        descricao: 'Os treinamentos mais procurados pelo seu time neste mês.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: itens('it-mwuyqh7k-5tavj', ['a1-0', 'a1-1', 'a1-3', 'a1-5', 'a1-9']),
      },
      {
        id: 'blk-mwuyqh7k-qom39',
        tipo: 'recursos',
        titulo: 'Por que aprender com a Lector',
        mostrarTitulo: true,
        descricao: '',
        colunas: 3,
        estilo: 'cartoes',
        itens: [
          { id: 'rc-mwuyqh7k-wxzgw', icone: 'sparkles', titulo: 'Conteúdo com IA', texto: 'Recomendações que entendem o seu momento e o que você precisa aprender agora.' },
          { id: 'rc-mwuyqh7k-f29iq', icone: 'target', titulo: 'Trilhas sob medida', texto: 'Jornadas completas, do básico ao avançado, com começo, meio e fim.' },
          { id: 'rc-mwuyqh7k-ugywq', icone: 'award', titulo: 'Certificados reconhecidos', texto: 'Comprove o que aprendeu e leve a sua evolução para o currículo.' },
        ],
      },
      {
        id: 'blk-mwuyqh7k-y339p',
        tipo: 'carrossel',
        titulo: 'Trilhas em destaque',
        mostrarTitulo: true,
        descricao: '',
        mostrarDescricao: false,
        estilo: 'padrao',
        itens: itens('it-mwuyqh7k-t6oeg', ['t1-0', 't1-1', 't1-5', 't1-8']),
      },
      {
        id: 'blk-mwuyqh7k-t3vy7',
        tipo: 'pesquisa',
        titulo: 'Encontre o seu próximo passo',
        destaque: 'próximo passo',
        texto: 'Mais de 120 treinamentos e 48 trilhas esperando por você.',
        placeholder: 'O que você quer aprender hoje?',
        botao: 'Buscar',
        fundo: 'tema',
      },
      {
        id: 'blk-mwuyqh7k-9gc1n',
        tipo: 'chamada',
        titulo: 'Pronto para o próximo nível?',
        texto: 'Comece hoje uma trilha completa e conquiste o seu certificado.',
        botao: 'Explorar trilhas',
        link: '',
        cor: 'laranja',
        alinhamento: 'centro',
      },
    ],
  };
}
