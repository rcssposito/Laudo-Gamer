import type { AttributeMeta, CategoryMeta } from '../types/laudo';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'classicos',
    code: 'CAT-01',
    name: 'Clássicos e Pioneiros',
    shortName: 'Clássicos',
    subtitle: 'Arcades, 8/16 bits e dor na lombar desde os anos 80.',
  },
  {
    id: 'plataforma',
    code: 'CAT-02',
    name: 'Plataforma e Aventura',
    shortName: 'Plataforma',
    subtitle: 'Mascotes coloridos, pulo milimétrico e apego à infância.',
  },
  {
    id: 'rpg',
    code: 'CAT-03',
    name: 'RPG e JRPG',
    shortName: 'RPG/JRPG',
    subtitle: 'Tramas de 90 horas para evitar lidar com os próprios problemas.',
  },
  {
    id: 'acao',
    code: 'CAT-04',
    name: 'Ação e Mundo Aberto',
    shortName: 'Ação/Mundo Aberto',
    subtitle: 'Mapas entupidos de ícones e alergia severa à missão principal.',
  },
  {
    id: 'terror',
    code: 'CAT-05',
    name: 'Terror e Sobrevivência',
    shortName: 'Terror',
    subtitle: 'Pagar para passar mal no escuro e chamar isso de lazer.',
  },
  {
    id: 'fps',
    code: 'CAT-06',
    name: 'FPS e Tiro',
    shortName: 'FPS/Tiro',
    subtitle: 'Reflexo, adrenalina e xingamento em chat de voz.',
  },
  {
    id: 'luta',
    code: 'CAT-07',
    name: 'Luta, Combate e Soulslike',
    shortName: 'Luta & Souls',
    subtitle: 'Frame data, ego frágil e masoquismo disfarçado de superação.',
  },
  {
    id: 'estrategia',
    code: 'CAT-08',
    name: 'Estratégia e Simulação',
    shortName: 'Estratégia/Sim',
    subtitle: 'Planilhas, microgestão e trabalho não-remunerado após o expediente.',
  },
  {
    id: 'corrida',
    code: 'CAT-09',
    name: 'Corrida, Esportes e Ritmo',
    shortName: 'Corrida/Esportes',
    subtitle: 'Assinatura anual de boleto e plástico em forma de guitarra.',
  },
  {
    id: 'modernos',
    code: 'CAT-10',
    name: 'Fenômenos Modernos, Gacha e Indies',
    shortName: 'Indies & Modernos',
    subtitle: 'Palestrinha sobre pixel art, vício em passe de batalha e roleta digital.',
  },
];

export const ATTRIBUTE_META: AttributeMeta[] = [
  {
    key: 'masoquismo',
    label: 'Masoquismo Recreativo',
    shortLabel: 'Masoquismo',
  },
  {
    key: 'pretensao',
    label: 'Pretensão Intelectual',
    shortLabel: 'Pretensão Intelectual',
  },
  {
    key: 'nostalgia',
    label: 'Dependência de Nostalgia',
    shortLabel: 'Nostalgia',
  },
  {
    key: 'socializacao',
    label: 'Capacidade de Socialização',
    shortLabel: 'Socialização',
    invertedGood: true,
  },
  {
    key: 'emocional',
    label: 'Comprometimento Emocional',
    shortLabel: 'Comprometimento Emocional',
  },
  {
    key: 'financeiro',
    label: 'Responsabilidade Financeira',
    shortLabel: 'Resp. Financeira',
    invertedGood: true,
  },
  {
    key: 'validacao',
    label: 'Necessidade de Validação',
    shortLabel: 'Validação Externa',
  },
  {
    key: 'protagonista',
    label: 'Síndrome de Protagonista',
    shortLabel: 'Síndrome Protagonista',
  },
];
