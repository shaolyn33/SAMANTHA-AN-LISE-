import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyManualIdentification,
  calculateOverallGrade,
  clampScore,
  getGradeEquivalence,
  getPsaNumericLabel,
  requiresManualIdentification,
  sanitizeExternalUrl,
} from './grading.ts';
import type { CardAnalysisRecord, GradeCriterion } from '../types/card.ts';

test('clampScore keeps grades between 1.0 and 10.0 rounded to one decimal', () => {
  assert.equal(clampScore(12.4), 10.0);
  assert.equal(clampScore(-2), 1.0);
  assert.equal(clampScore(8.76), 8.8);
  assert.equal(clampScore(Number.NaN), 5.0);
});

test('calculateOverallGrade applies official-style weights across all five criteria', () => {
  const criteria: GradeCriterion[] = [
    { key: 'corners', label: 'Cantos', score: 10, observation: '' },
    { key: 'borders', label: 'Bordas', score: 9, observation: '' },
    { key: 'surface', label: 'Superfície', score: 9, observation: '' },
    { key: 'print', label: 'Impressão', score: 10, observation: '' },
    { key: 'colors', label: 'Cores', score: 10, observation: '' },
  ];
  // 10*0.25 + 9*0.25 + 9*0.25 + 10*0.15 + 10*0.10 = 9.5
  assert.equal(calculateOverallGrade(criteria), 9.5);
});

test('getGradeEquivalence maps scores accurately to PSA, BGS and TAG tiers', () => {
  assert.equal(getGradeEquivalence(9.7).id, 'gem-mint');
  assert.equal(getGradeEquivalence(9.5).psaLabel, 'PSA 10');
  assert.equal(getGradeEquivalence(9.0).id, 'mint');
  assert.equal(getGradeEquivalence(8.2).id, 'near-mint');
  assert.equal(getGradeEquivalence(7.1).id, 'excellent');
  assert.equal(getGradeEquivalence(5.2).id, 'fine-good');
  assert.equal(getPsaNumericLabel(9.6), '10');
  assert.equal(getPsaNumericLabel(7.0), '7');
});

test('requiresManualIdentification detects low confidence or missing metadata', () => {
  assert.equal(
    requiresManualIdentification({
      cardName: 'Pikachu',
      collection: 'Base Set',
      confidence: 'high',
    }),
    false
  );
  assert.equal(
    requiresManualIdentification({
      cardName: 'Pikachu',
      collection: 'Base Set',
      confidence: 'low',
    }),
    true
  );
  assert.equal(
    requiresManualIdentification({
      cardName: 'Não identificada',
      collection: 'Desconhecida',
      confidence: 'medium',
    }),
    true
  );
});

test('applyManualIdentification merges user card number and collection cleanly', () => {
  const baseRecord: CardAnalysisRecord = {
    id: 'test-1',
    createdAt: '2026-12-29T12:00:00.000Z',
    imageDataUrl: 'data:image/jpeg;base64,abc',
    isCardDetected: true,
    game: 'Outros',
    cardName: 'Não identificada',
    cardNumber: '—',
    collection: 'Desconhecida',
    year: '2026',
    identificationConfidence: 'low',
    needsManualIdentification: true,
    centeringRatio: '52/48',
    overallScore: 8.8,
    equivalenceId: 'mint',
    criteria: [],
    summaryNote: 'Boa conservação.',
  };

  const updated = applyManualIdentification(baseRecord, {
    cardNumber: ' 025/198 ',
    collection: ' Scarlet & Violet ',
    cardName: 'Pikachu',
    game: 'Pokémon',
  });

  assert.equal(updated.cardNumber, '025/198');
  assert.equal(updated.collection, 'Scarlet & Violet');
  assert.equal(updated.cardName, 'Pikachu');
  assert.equal(updated.game, 'Pokémon');
  assert.equal(updated.needsManualIdentification, false);
  assert.equal(updated.identificationConfidence, 'high');

  const riftboundCard = applyManualIdentification(baseRecord, {
    cardNumber: '012/140',
    collection: 'Origins',
    cardName: 'Jinx',
    game: 'Riftbound',
  });
  assert.equal(riftboundCard.game, 'Riftbound');

  const dragonBallCard = applyManualIdentification(baseRecord, {
    cardNumber: 'BT2-123',
    collection: 'Cross Worlds',
    cardName: 'Goku',
    game: 'Dragon Ball',
  });
  assert.equal(dragonBallCard.game, 'Dragon Ball');
});

test('sanitizeExternalUrl blocks unsafe schemes and preserves valid http/https URLs', () => {
  assert.equal(
    sanitizeExternalUrl('https://www.pokemon.com/br/noticias'),
    'https://www.pokemon.com/br/noticias'
  );
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), undefined);
  assert.equal(sanitizeExternalUrl('not a url'), undefined);
});
