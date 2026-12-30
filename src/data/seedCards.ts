import type { CardAnalysisRecord } from '../types/card.ts';

export const SAMPLE_CARD_IMAGE_URL = '/src/assets/images/real_photo_sample_card_1798610269899.jpg';

export const SEED_EXAMPLE_CARDS: CardAnalysisRecord[] = [
  {
    id: 'exemplo-pikachu-base-set',
    createdAt: '2026-12-28T15:30:00.000Z',
    imageDataUrl: SAMPLE_CARD_IMAGE_URL,
    isCardDetected: true,
    game: 'Pokémon',
    cardName: 'Pikachu — Base Set (Exemplo)',
    cardNumber: '58/102',
    collection: 'Base Set',
    year: '1999',
    identificationConfidence: 'high',
    needsManualIdentification: false,
    centeringRatio: '51/49',
    overallScore: 9.2,
    equivalenceId: 'mint',
    isExample: true,
    summaryNote:
      'Exemplo de demonstração: foto superior sobre folha branca A4 com bordas amarelas bem centralizadas, cantos preservados e superfície limpa.',
    criteria: [
      {
        key: 'borders',
        label: 'Bordas',
        score: 9.2,
        observation: 'Bordas amarelas bem alinhadas (≈ 51/49) com excelente contraste sobre o papel branco.',
      },
      {
        key: 'colors',
        label: 'Cores',
        score: 9.4,
        observation: 'Amarelo clássico vibrante e ilustração de floresta com boa profundidade de cor.',
      },
      {
        key: 'corners',
        label: 'Cantos',
        score: 9.1,
        observation: 'Quatro cantos arredondados de forma simétrica, sem amassados aparentes na frente.',
      },
      {
        key: 'surface',
        label: 'Superfície',
        score: 9.0,
        observation: 'Sem riscos profundos ou manchas evidentes sob iluminação difusa.',
      },
      {
        key: 'print',
        label: 'Impressão',
        score: 9.2,
        observation: 'Boa nitidez na tipografia principal, selo de energia e caixa de texto.',
      },
    ],
  },
];
