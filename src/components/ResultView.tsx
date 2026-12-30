import { useState, type FormEvent } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Camera,
  CornerDownRight,
  FileText,
  Hand,
  Palette,
  Pencil,
  Ruler,
} from 'lucide-react';
import type {
  CardAnalysisRecord,
  GradeCriterion,
  GradingCompany,
  TcgGame,
} from '../types/card.ts';
import {
  applyManualIdentification,
  formatBrazilianDate,
  formatGradeScore,
  getGradeEquivalence,
  getPsaNumericLabel,
  GRADE_EQUIVALENCE_TIERS,
  OFFICIAL_DISCLAIMER,
  TCG_GAMES,
} from '../utils/grading.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface ResultViewProps {
  record: CardAnalysisRecord;
  defaultGrader: GradingCompany;
  isSaved: boolean;
  onSaveCard: (record: CardAnalysisRecord) => void;
  onUpdateCard: (record: CardAnalysisRecord) => void;
  onAnalyzeAnother: () => void;
  onGoToCollection: () => void;
}

const CRITERION_ICON_MAP: Record<GradeCriterion['key'], typeof Ruler> = {
  borders: Ruler,
  colors: Palette,
  corners: CornerDownRight,
  surface: Hand,
  print: FileText,
};

export function ResultView({
  record,
  defaultGrader,
  isSaved,
  onSaveCard,
  onUpdateCard,
  onAnalyzeAnother,
  onGoToCollection,
}: ResultViewProps) {
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [editName, setEditName] = useState(record.cardName);
  const [editNumber, setEditNumber] = useState(record.cardNumber === '—' ? '' : record.cardNumber);
  const [editCollection, setEditCollection] = useState(
    record.collection === 'Desconhecida' ? '' : record.collection
  );
  const [editGame, setEditGame] = useState<TcgGame>(record.game);

  const equivalence = getGradeEquivalence(record.overallScore);
  const psaNum = getPsaNumericLabel(record.overallScore);

  const defaultGraderLabel =
    defaultGrader === 'BGS'
      ? equivalence.bgsLabel
      : defaultGrader === 'TAG'
        ? equivalence.tagLabel
        : equivalence.psaLabel;

  function handleSaveMeta(event: FormEvent) {
    event.preventDefault();
    const updated = applyManualIdentification(record, {
      cardName: editName,
      cardNumber: editNumber || '—',
      collection: editCollection || 'Não informada',
      game: editGame,
    });
    onUpdateCard(updated);
    setIsEditingMeta(false);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Cabeçalho e ações principais */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-pink-700 dark:text-pink-400">
            Resultado da análise visual · {formatBrazilianDate(record.createdAt)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {record.cardName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span>{record.game}</span>
            <span aria-hidden="true">·</span>
            <span>{record.collection}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Nº {record.cardNumber}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSaveCard(record)}
            disabled={isSaved}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 ${
              isSaved
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-pink-600 text-white hover:bg-pink-700 dark:bg-pink-600 dark:hover:bg-pink-500'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>Salva em Minhas Cartas</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>Salvar carta</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onAnalyzeAnother}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-pink-50/50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#422A3A] dark:bg-[#1C1219] dark:text-slate-100 dark:hover:bg-[#2B1C26]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Nova análise</span>
          </button>
        </div>
      </div>

      {/* Aviso oficial obrigatório */}
      <div
        role="note"
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-100"
      >
        <p className="leading-relaxed">{OFFICIAL_DISCLAIMER}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Coluna Esquerda: Preview em formato case protetor (slab) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-pink-200 bg-gradient-to-b from-pink-50 to-white p-4 shadow-sm dark:border-[#422A3A] dark:from-[#2B1C26] dark:to-[#1C1219]">
            {/* Etiqueta do topo */}
            <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-pink-200/75 bg-white px-3.5 py-3 dark:border-[#422A3A] dark:bg-[#241720]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandLogo size="md" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold tracking-wide text-pink-700 dark:text-pink-400 truncate">
                    SAMANTHA ANALISE GRADUATION · {record.game}
                  </p>
                  <p className="truncate font-display text-sm font-bold text-slate-950 dark:text-white">
                    {record.cardName}
                  </p>
                  <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                    {record.collection} · <span className="font-mono">#{record.cardNumber}</span>
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-[11px] font-semibold text-pink-700 dark:text-pink-400">
                  {equivalence.title}
                </p>
                <p className="font-mono text-2xl font-bold leading-none text-slate-950 dark:text-white">
                  {formatGradeScore(record.overallScore)}
                </p>
              </div>
            </div>

            {/* Foto da carta */}
            <div className="overflow-hidden rounded-xl border border-pink-200/75 bg-white dark:border-[#33202D] dark:bg-slate-950">
              <img
                src={record.imageDataUrl}
                alt={`Carta analisada: ${record.cardName}`}
                className="aspect-[3/4] w-full object-contain"
              />
            </div>

            <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Referência {defaultGrader}: <strong className="font-mono text-slate-900 dark:text-white">{defaultGraderLabel}</strong>
              </span>
              <span>
                Centralização: <strong className="font-mono text-slate-900 dark:text-white">{record.centeringRatio}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditName(record.cardName);
              setEditNumber(record.cardNumber === '—' ? '' : record.cardNumber);
              setEditCollection(record.collection === 'Desconhecida' ? '' : record.collection);
              setEditGame(record.game);
              setIsEditingMeta((prev) => !prev);
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-pink-200/75 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-pink-50/50 dark:border-[#33202D] dark:bg-[#1C1219] dark:text-slate-300 dark:hover:bg-[#2B1C26]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Corrigir nome, número ou coleção</span>
          </button>

          {isEditingMeta && (
            <form
              onSubmit={handleSaveMeta}
              className="space-y-3 rounded-2xl border border-pink-200/75 bg-white p-5 dark:border-[#33202D] dark:bg-[#1C1219]"
            >
              <div className="space-y-1">
                <label
                  htmlFor="edit-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Nome da carta
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="edit-number"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Número
                  </label>
                  <input
                    id="edit-number"
                    type="text"
                    required
                    value={editNumber}
                    onChange={(e) => setEditNumber(e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="edit-game"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Jogo
                  </label>
                  <select
                    id="edit-game"
                    value={editGame}
                    onChange={(e) => setEditGame(e.target.value as TcgGame)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  >
                    {TCG_GAMES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="edit-collection"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Coleção
                </label>
                <input
                  id="edit-collection"
                  type="text"
                  required
                  value={editCollection}
                  onChange={(e) => setEditCollection(e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-h-[40px] rounded-lg bg-pink-600 px-3 py-2 text-xs font-semibold text-white hover:bg-pink-700"
                >
                  Salvar alterações
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingMeta(false)}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 dark:border-[#422A3A] dark:text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Coluna Direita: Relatório detalhado e equivalência */}
        <div className="space-y-6 lg:col-span-7">
          {/* Resumo da Nota */}
          <div className="rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-pink-200/75 pb-5 dark:border-[#33202D]">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Nota aproximada estimada
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono text-4xl font-bold text-slate-950 dark:text-white">
                    {formatGradeScore(record.overallScore)}
                  </span>
                  <span className="font-display text-lg font-bold text-pink-700 dark:text-pink-400">
                    {equivalence.title} (PSA {psaNum})
                  </span>
                </div>
              </div>
              <div className="text-left sm:text-right text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <div>
                  BGS: <strong className="font-mono text-slate-900 dark:text-white">{equivalence.bgsLabel}</strong>
                </div>
                <div>
                  TAG: <strong className="font-mono text-slate-900 dark:text-white">{equivalence.tagLabel}</strong>
                </div>
              </div>
            </div>

            <p className="pt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {record.summaryNote}
            </p>
          </div>

          {/* Relatório dos 5 critérios obrigatórios */}
          <div className="rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-5">
              Relatório detalhado
            </h2>
            <div className="divide-y divide-pink-100 dark:divide-[#33202D]">
              {record.criteria.map((item) => {
                const Icon = CRITERION_ICON_MAP[item.key] ?? FileText;
                const percent = Math.max(10, Math.min(100, (item.score / 10) * 100));
                return (
                  <div key={item.key} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400"
                          aria-hidden="true"
                        />
                        <span className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-mono text-base font-bold text-slate-950 dark:text-white">
                        {formatGradeScore(item.score)} / 10
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-2 w-full overflow-hidden rounded-full bg-pink-50 dark:bg-[#2B1C26]"
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.score >= 9.0
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : item.score >= 7.5
                              ? 'bg-pink-600 dark:bg-pink-500'
                              : 'bg-amber-600 dark:bg-amber-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.observation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Equivalência entre graduadoras */}
          <div className="rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-4">
              Equivalência com graduadoras
            </h2>
            <div className="divide-y divide-pink-100 dark:divide-[#33202D]">
              {GRADE_EQUIVALENCE_TIERS.map((tier) => {
                const isCurrent = tier.id === equivalence.id;
                return (
                  <div
                    key={tier.id}
                    className={`flex flex-col gap-1.5 px-3 py-3.5 sm:flex-row sm:items-center sm:justify-between rounded-lg transition-colors ${
                      isCurrent
                        ? 'bg-pink-50/90 ring-1 ring-inset ring-pink-200 dark:bg-pink-950/45 dark:ring-pink-800'
                        : ''
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-display text-sm font-bold ${
                            isCurrent
                              ? 'text-pink-900 dark:text-pink-200'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {tier.title} ({tier.psaLabel})
                        </span>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-pink-700 dark:text-pink-400">
                            · Faixa estimada desta carta
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{tier.summary}</p>
                    </div>
                    <div className="shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {tier.bgsLabel} / {tier.tagLabel}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onGoToCollection}
                className="text-sm font-semibold text-pink-700 hover:underline dark:text-pink-400"
              >
                Ver todas em Minhas Cartas
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
