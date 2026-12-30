/**
 * Tipos compartilhados do aplicativo SAMANTHA ANALISE GRADUATION.
 */

export type TcgGame =
  | 'Pokémon'
  | 'Lorcana'
  | 'Magic'
  | 'Yu-Gi-Oh'
  | 'Riftbound'
  | 'Demon Slayer'
  | 'Naruto'
  | 'Hello Kitty'
  | 'Dragon Ball'
  | 'Outros';

export type NewsTabId =
  | 'pokemon'
  | 'lorcana'
  | 'magic'
  | 'yugioh'
  | 'riftbound'
  | 'demon-slayer'
  | 'naruto'
  | 'hello-kitty'
  | 'dragon-ball';

export type GradingCompany = 'PSA' | 'BGS' | 'TAG';

export type AppScreen =
  | 'home'
  | 'capture'
  | 'result'
  | 'collection'
  | 'guide'
  | 'settings';

export type IdentificationConfidence = 'high' | 'medium' | 'low';

export interface GradeCriterion {
  key: 'borders' | 'colors' | 'corners' | 'surface' | 'print';
  label: string;
  score: number; // 0.0 a 10.0
  observation: string;
}

export interface GradeEquivalenceTier {
  id: 'gem-mint' | 'mint' | 'near-mint' | 'excellent' | 'fine-good';
  title: string;
  psaLabel: string;
  bgsLabel: string;
  tagLabel: string;
  minScore: number;
  maxScore: number;
  summary: string;
}

export interface CardAnalysisRecord {
  id: string;
  createdAt: string; // ISO string
  imageDataUrl: string;
  isCardDetected: boolean;
  game: TcgGame;
  cardName: string;
  cardNumber: string;
  collection: string;
  year: string;
  identificationConfidence: IdentificationConfidence;
  needsManualIdentification: boolean;
  centeringRatio: string; // ex: "52/48"
  overallScore: number; // 1.0 a 10.0
  equivalenceId: GradeEquivalenceTier['id'];
  criteria: GradeCriterion[];
  summaryNote: string;
  isExample?: boolean;
}

export interface ManualCardOverride {
  cardNumber: string;
  collection: string;
  cardName?: string;
  game?: TcgGame;
}

export interface NewsArticle {
  id: string;
  game: NewsTabId;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url?: string;
  imageUrl?: string;
}

export interface AppSettings {
  collectorName: string;
  defaultGrader: GradingCompany;
  autoSaveAnalyses: boolean;
  showAlignmentTips: boolean;
  imageQuality: 'compact' | 'standard' | 'high';
  theme: 'light' | 'dark';
}
