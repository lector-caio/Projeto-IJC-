import type { ItemCarrossel } from '../contrato';
import type { Bloco, Vitrine } from '../vitrineStore';
import { NUMEROS } from '../../../../data/ijc/jornada';

const TRILHA_IJC: ItemCarrossel = {
  uid: 'ijc-jornada-trilha',
  tipo: 'trilha',
  refId: 'tr-ijc-jornada',
  titulo: 'Jornada IJC · Método IJC de Suporte Familiar para TEA',
  descricao: `${NUMEROS.semanas} etapas, da Semana 0 à 25. Cada semana tem um treinamento com microaulas, guias, manuais, questões e os formulários da família e da equipe.`,
  imagem: '/images/ijc/capa-jornada.svg',
  categoria: 'Suporte familiar · TEA',
  cargaHoraria: '60:00:00',
  autor: 'Instituto Jô Clemente',
  preco: 0,
};

export function vitrineIjcJornada(): Vitrine {
  return {
    id: 'vit-ijc-jornada',
    nome: 'IJC · Jornada de Suporte Familiar para TEA',
    tipo: 'Vitrine',
    categoria: 'Saúde e inclusão',
    idiomas: ['Português'],
    temaId: 'lector-claro',
    fonte: 'poppins',
    cores: {
      fundo: '#FFF3F8',
      fundoCartao: '#FFFFFF',
      bordaCartao: '#F6D3E1',
      fonte: '#3C3C3C',
      fonteSecundaria: '#6B5B66',
      fonteTitulos: '#32005F',
    },
    destaque: '#E64783',
    navbar: {
      fundo: '#E64783',
      texto: '#FFFFFF',
      destaque: '#FF8035',
      logo: '/images/ijc/logo-ijc-horizontal-branco.png',
    },
    estiloPadrao: 'avancado',
    permissoes: { publica: true, grupos: [], perfis: [] },
    capa: '/images/ijc/capa-jornada.svg',
    paiId: 'explorar-raiz',
    atualizadoEm: '2026-11-27T14:30:00.000Z',
    blocos: [
      {
        id: 'blk-ijc-trilha',
        tipo: 'carrossel',
        titulo: 'Sua trilha',
        mostrarTitulo: true,
        descricao: 'Uma trilha só, com as 26 semanas da jornada. Cada etapa é um treinamento com os formulários e materiais da semana.',
        mostrarDescricao: true,
        estilo: 'avancado',
        itens: [TRILHA_IJC],
      },
    ],
  };
}
