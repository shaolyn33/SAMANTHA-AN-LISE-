import { useMemo, useState } from 'react';
import { Camera, Library, Search, Trash2 } from 'lucide-react';
import type { CardAnalysisRecord, TcgGame } from '../types/card.ts';
import {
  formatBrazilianDate,
  formatGradeScore,
  getGradeEquivalence,
  TCG_GAMES,
} from '../utils/grading.ts';

interface CollectionViewProps {
  cards: CardAnalysisRecord[];
  onOpenCard: (record: CardAnalysisRecord) => void;
  onDeleteCard: (id: string) => void;
  onAnalyzeNew: () => void;
}

const GAME_FILTERS: Array<'Todas' | TcgGame> = ['Todas', ...TCG_GAMES];

export function CollectionView({
  cards,
  onOpenCard,
  onDeleteCard,
  onAnalyzeNew,
}: CollectionViewProps) {
  const [selectedGame, setSelectedGame] = useState<'Todas' | TcgGame>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'highest' | 'lowest'>('recent');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filteredCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = cards.filter((card) => {
      if (selectedGame !== 'Todas' && card.game !== selectedGame) return false;
      if (!query) return true;
      return (
        card.cardName.toLowerCase().includes(query) ||
        card.collection.toLowerCase().includes(query) ||
        card.cardNumber.toLowerCase().includes(query) ||
        card.game.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'highest') return b.overallScore - a.overallScore;
      if (sortBy === 'lowest') return a.overallScore - b.overallScore;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [cards, selectedGame, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Minhas cartas analisadas
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Histórico salvo no seu dispositivo com foto, data, coleção e nota estimada.
          </p>
        </div>
        <button
          type="button"
          onClick={onAnalyzeNew}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-700 whitespace-nowrap dark:bg-pink-600 dark:hover:bg-pink-500"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>Analisar nova carta</span>
        </button>
      </div>

      {/* Filtros e busca */}
      {cards.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-pink-200/75 bg-white p-4 sm:p-5 dark:border-[#33202D] dark:bg-[#1C1219]">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nome, coleção ou número..."
                aria-label="Buscar cartas analisadas"
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white pl-10 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="sort-cards"
                className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
              >
                Ordenar por:
              </label>
              <select
                id="sort-cards"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'highest' | 'lowest')}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
              >
                <option value="recent">Mais recentes</option>
                <option value="highest">Maior nota</option>
                <option value="lowest">Menor nota</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por jogo">
            {GAME_FILTERS.map((game) => {
              const active = selectedGame === game;
              return (
                <button
                  key={game}
                  type="button"
                  onClick={() => setSelectedGame(game)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-pink-600 text-white dark:bg-pink-500 dark:text-white'
                      : 'bg-pink-50 text-slate-700 hover:bg-slate-200 dark:bg-[#2B1C26] dark:text-slate-300 dark:hover:bg-[#362330]'
                  }`}
                >
                  {game}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Lista de cartas salvas */}
      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-[#422A3A] dark:bg-[#1C1219]">
          <Library className="mb-4 h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Sua coleção ainda está vazia
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
            Tire uma foto ou envie uma imagem de carta colecionável para gerar sua primeira análise.
          </p>
          <button
            type="button"
            onClick={onAnalyzeNew}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-pink-600 px-6 py-3 text-sm font-semibold text-white hover:bg-pink-700 dark:bg-pink-600 dark:hover:bg-pink-500"
          >
            <Camera className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Analisar primeira carta</span>
          </button>
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-pink-200/75 bg-white px-6 py-12 text-center dark:border-[#33202D] dark:bg-[#1C1219]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Nenhuma carta corresponde ao filtro atual.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGame('Todas');
              setSearchQuery('');
            }}
            className="mt-3 text-sm font-semibold text-pink-700 hover:underline dark:text-pink-400"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div
          data-testid="saved-cards-grid"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredCards.map((card) => {
            const tier = getGradeEquivalence(card.overallScore);
            const isConfirming = pendingDeleteId === card.id;
            return (
              <article
                key={card.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-pink-200/75 bg-white transition-colors hover:border-pink-300 dark:border-[#33202D] dark:bg-[#1C1219] dark:hover:border-pink-700/60"
              >
                <button
                  type="button"
                  onClick={() => onOpenCard(card)}
                  className="group relative aspect-[4/3] w-full overflow-hidden bg-pink-50/50 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pink-500 dark:bg-[#241720]"
                >
                  <img
                    src={card.imageDataUrl}
                    alt={card.cardName}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenCard(card)}
                        className="text-left font-display text-base font-bold leading-snug text-slate-950 hover:text-pink-700 dark:text-white dark:hover:text-pink-400"
                      >
                        {card.cardName}
                      </button>
                      <span className="shrink-0 font-mono text-lg font-bold text-pink-700 dark:text-pink-400">
                        {formatGradeScore(card.overallScore)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{card.game}</span>
                      <span aria-hidden="true">·</span>
                      <span>{card.collection}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">#{card.cardNumber}</span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {tier.title} ({tier.psaLabel}) · {formatBrazilianDate(card.createdAt)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-[#33202D]">
                    <button
                      type="button"
                      onClick={() => onOpenCard(card)}
                      className="min-h-[38px] text-sm font-semibold text-pink-700 hover:underline dark:text-pink-400"
                    >
                      Abrir relatório
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCard(card.id);
                            setPendingDeleteId(null);
                          }}
                          className="min-h-[36px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-[#422A3A] dark:text-slate-300"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(card.id)}
                        aria-label={`Excluir ${card.cardName}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
