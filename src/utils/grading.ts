/**
 * Funções puras de cálculo de nota, equivalência entre graduadoras (PSA, BGS, TAG),
 * validação de dados e higienização de URLs externas.
 */

import type {
  CardAnalysisRecord,
  GradeCriterion,
  GradeEquivalenceTier,
  ManualCardOverride,
  TcgGame,
} from '../types/card.ts';

export const TCG_GAMES: TcgGame[] = [
  'Pokémon',
  'Lorcana',
  'Magic',
  'Yu-Gi-Oh',
  'Riftbound',
  'Demon Slayer',
  'Naruto',
  'Hello Kitty',
  'Dragon Ball',
  'Outros',
];

export const OFFICIAL_DISCLAIMER =
  '⚠️ Essa nota é apenas uma estimativa automática. A nota oficial só é dada por uma graduadora profissional como PSA, BGS ou TAG após análise física!';

export const GRADE_EQUIVALENCE_TIERS: GradeEquivalenceTier[] = [
  {
    id: 'gem-mint',
    title: 'GEM MINT',
    psaLabel: 'PSA 10',
    bgsLabel: 'BGS 9.5–10',
    tagLabel: 'TAG 10',
    minScore: 9.5,
    maxScore: 10.0,
    summary:
      'Carta virtualmente perfeita: cantos afiados, bordas nítidas, centralização equilibrada e superfície impecável.',
  },
  {
    id: 'mint',
    title: 'MINT',
    psaLabel: 'PSA 9',
    bgsLabel: 'BGS 9',
    tagLabel: 'TAG 9',
    minScore: 8.6,
    maxScore: 9.4,
    summary:
      'Excelente preservação com apenas um detalhe quase imperceptível, como leve desvio de corte ou micro-marca.',
  },
  {
    id: 'near-mint',
    title: 'NEAR MINT',
    psaLabel: 'PSA 8',
    bgsLabel: 'BGS 8–8.5',
    tagLabel: 'TAG 8',
    minScore: 7.6,
    maxScore: 8.5,
    summary:
      'Ótimo visual geral, podendo apresentar leve embranquecimento pontual em um canto ou micro-risco superficial.',
  },
  {
    id: 'excellent',
    title: 'EXCELLENT',
    psaLabel: 'PSA 7',
    bgsLabel: 'BGS 7–7.5',
    tagLabel: 'TAG 7',
    minScore: 6.5,
    maxScore: 7.5,
    summary:
      'Desgaste discreto e aceitável nas bordas ou superfície, ainda com cores vivas e boa apresentação no fichário.',
  },
  {
    id: 'fine-good',
    title: 'FINE / GOOD',
    psaLabel: 'PSA 4–6',
    bgsLabel: 'BGS 4–6.5',
    tagLabel: 'TAG 4–6',
    minScore: 1.0,
    maxScore: 6.4,
    summary:
      'Sinais visíveis de manuseio, cantos arredondados, marcas de superfície ou descentralização acentuada.',
  },
];

// Pesos inspirados nos critérios oficiais das graduadoras profissionais.
const CRITERION_WEIGHTS: Record<GradeCriterion['key'], number> = {
  corners: 0.25,
  borders: 0.25,
  surface: 0.25,
  print: 0.15,
  colors: 0.1,
};

/**
 * Limita uma nota individual ao intervalo [1.0, 10.0] com uma casa decimal.
 */
export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 5.0;
  const clamped = Math.min(10, Math.max(1, value));
  return Math.round(clamped * 10) / 10;
}

/**
 * Calcula a nota geral ponderada a partir dos 5 critérios avaliados.
 */
export function calculateOverallGrade(criteria: GradeCriterion[]): number {
  if (criteria.length === 0) return 5.0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const item of criteria) {
    const weight = CRITERION_WEIGHTS[item.key] ?? 0.2;
    weightedSum += clampScore(item.score) * weight;
    totalWeight += weight;
  }

  if (totalWeight <= 0) return 5.0;
  return clampScore(weightedSum / totalWeight);
}

/**
 * Mapeia a nota numérica estimada para a faixa equivalente PSA / BGS / TAG.
 */
export function getGradeEquivalence(score: number): GradeEquivalenceTier {
  const normalized = clampScore(score);
  for (const tier of GRADE_EQUIVALENCE_TIERS) {
    if (normalized >= tier.minScore) {
      return tier;
    }
  }
  return GRADE_EQUIVALENCE_TIERS[GRADE_EQUIVALENCE_TIERS.length - 1];
}

/**
 * Normaliza o rótulo numérico no formato brasileiro/internacional com 1 decimal.
 */
export function formatGradeScore(score: number): string {
  return clampScore(score).toFixed(1);
}

/**
 * Indica a nota inteira equivalente na escala PSA para exibição resumida.
 */
export function getPsaNumericLabel(score: number): string {
  const s = clampScore(score);
  if (s >= 9.5) return '10';
  if (s >= 8.6) return '9';
  if (s >= 7.6) return '8';
  if (s >= 6.5) return '7';
  if (s >= 5.5) return '6';
  if (s >= 4.5) return '5';
  if (s >= 3.5) return '4';
  if (s >= 2.5) return '3';
  if (s >= 1.5) return '2';
  return '1';
}

/**
 * Indica se o resultado ainda precisa que o usuário informe número e coleção.
 */
export function requiresManualIdentification(input: {
  cardName?: string;
  collection?: string;
  cardNumber?: string;
  confidence?: string;
}): boolean {
  if (input.confidence === 'low') return true;
  const cleanName = (input.cardName ?? '').trim().toLowerCase();
  const cleanCollection = (input.collection ?? '').trim().toLowerCase();
  const unknownTokens = ['não identificada', 'desconhecida', 'desconhecido', 'unknown', ''];
  if (unknownTokens.includes(cleanName) || unknownTokens.includes(cleanCollection)) {
    return true;
  }
  return false;
}

/**
 * Mescla dados manuais informados pelo usuário ao registro da análise.
 */
export function applyManualIdentification(
  record: CardAnalysisRecord,
  override: ManualCardOverride
): CardAnalysisRecord {
  const trimmedNumber = override.cardNumber.trim().slice(0, 40);
  const trimmedCollection = override.collection.trim().slice(0, 100);
  const trimmedName = override.cardName?.trim().slice(0, 120);
  const nextGame =
    override.game && TCG_GAMES.includes(override.game) ? override.game : record.game;

  return {
    ...record,
    game: nextGame,
    cardNumber: trimmedNumber || record.cardNumber,
    collection: trimmedCollection || record.collection,
    cardName: trimmedName || record.cardName || `Carta ${trimmedNumber}`,
    identificationConfidence: 'high',
    needsManualIdentification: false,
  };
}

/**
 * Permite apenas links externos seguros com protocolo http: ou https:.
 */
export function sanitizeExternalUrl(raw?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Formata uma data ISO para leitura amigável em português (ex.: 29/12/2026).
 */
export function formatBrazilianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Data indisponível';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
