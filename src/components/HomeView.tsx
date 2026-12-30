import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  ExternalLink,
  ImageOff,
  Library,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { INITIAL_NEWS_BY_GAME, NEWS_TABS } from '../data/news.ts';
import type { AppScreen, NewsArticle, NewsTabId } from '../types/card.ts';
import { sanitizeExternalUrl } from '../utils/grading.ts';

interface HomeViewProps {
  collectorName: string;
  savedCount: number;
  onNavigate: (screen: AppScreen) => void;
}

export function HomeView({ collectorName, savedCount, onNavigate }: HomeViewProps) {
  const [activeTab, setActiveTab] = useState<NewsTabId>('pokemon');
  const [newsByGame, setNewsByGame] =
    useState<Record<NewsTabId, NewsArticle[]>>(INITIAL_NEWS_BY_GAME);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const currentTabMeta = NEWS_TABS.find((t) => t.id === activeTab) ?? NEWS_TABS[0];
  const currentArticles = newsByGame[activeTab] ?? [];
  const leadArticle = currentArticles[0];
  const secondaryArticles = currentArticles.slice(1);
  const leadImageUrl = leadArticle?.imageUrl || currentTabMeta.imageUrl;

  async function handleRefreshNews() {
    setIsRefreshing(true);
    setRefreshMessage(null);
    try {
      const response = await fetch(`/api/news?game=${encodeURIComponent(activeTab)}`);
      const data = (await response.json()) as {
        articles?: NewsArticle[];
        error?: string;
      };
      if (!response.ok || !Array.isArray(data.articles) || data.articles.length === 0) {
        throw new Error(
          data.error || 'Não foi possível buscar novidades agora. Exibindo destaques salvos.'
        );
      }
      setNewsByGame((prev) => ({
        ...prev,
        [activeTab]: data.articles!.map((article, index) => ({
          ...article,
          imageUrl: index === 0 ? currentTabMeta.imageUrl : undefined,
        })),
      }));
      setRefreshMessage({
        type: 'success',
        text: `Notícias de ${currentTabMeta.label} atualizadas.`,
      });
    } catch (err) {
      setRefreshMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Não foi possível atualizar agora. Exibindo destaques salvos.',
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Seção Hero com ações grandes e fáceis de usar */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch pt-2 md:pt-4">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-sm font-medium text-pink-700 dark:text-pink-400">
              {collectorName ? `Olá, ${collectorName}` : 'Avaliação visual para colecionadores'}
            </p>
            <h1 className="font-display text-balance text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.1] tracking-tight text-slate-950 dark:text-white">
              SAMANTHA ANALISE GRADUATION
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Fotografe sua carta sobre uma superfície branca para identificação automática e
              estimativa detalhada nos padrões PSA, BGS e TAG.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Botão primário destacado */}
            <button
              type="button"
              onClick={() => onNavigate('capture')}
              className="sm:col-span-2 group flex min-h-[64px] items-center justify-between gap-4 rounded-xl bg-pink-600 px-6 py-4 text-left text-white transition-colors hover:bg-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 dark:bg-pink-600 dark:hover:bg-pink-500 dark:focus-visible:ring-offset-[#120B10]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-base sm:text-lg font-bold leading-snug">
                    Analisar uma carta agora
                  </div>
                  <div className="text-sm text-pink-100">
                    Tirar foto ou enviar imagem da galeria
                  </div>
                </div>
              </div>
              <ArrowRight
                className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            {/* Botões secundários grandes */}
            <button
              type="button"
              onClick={() => onNavigate('collection')}
              className="flex min-h-[76px] items-center gap-4 rounded-xl border border-pink-200/75 bg-white px-5 py-4 text-left transition-colors hover:border-pink-300 hover:bg-pink-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#33202D] dark:bg-[#1C1219] dark:hover:border-pink-700/60 dark:hover:bg-[#2B1C26]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-700 dark:bg-[#2B1C26] dark:text-pink-300">
                <Library className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Minhas cartas analisadas
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums font-medium">{savedCount}</span>{' '}
                  {savedCount === 1 ? 'carta salva' : 'cartas salvas'}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="flex min-h-[76px] items-center gap-4 rounded-xl border border-pink-200/75 bg-white px-5 py-4 text-left transition-colors hover:border-pink-300 hover:bg-pink-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#33202D] dark:bg-[#1C1219] dark:hover:border-pink-700/60 dark:hover:bg-[#2B1C26]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-700 dark:bg-[#2B1C26] dark:text-pink-300">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Guia de notas
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Padrões PSA, BGS e TAG
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="sm:col-span-2 flex min-h-[60px] items-center justify-between gap-4 rounded-xl border border-pink-200/75 bg-white px-5 py-3.5 text-left transition-colors hover:border-pink-300 hover:bg-pink-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#33202D] dark:bg-[#1C1219] dark:hover:border-pink-700/60 dark:hover:bg-[#2B1C26]"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-700 dark:bg-[#2B1C26] dark:text-pink-300">
                  <Settings className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Configurações
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Graduadora padrão, tema, backup e qualidade da foto
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Destaque visual editorial à direita no desktop */}
        <div className="hidden lg:block lg:col-span-5">
          <div className="relative h-full min-h-[360px] overflow-hidden rounded-2xl border border-pink-200/75 bg-white dark:border-[#33202D] dark:bg-[#1C1219]">
            {!brokenImages[currentTabMeta.imageUrl] ? (
              <img
                src={currentTabMeta.imageUrl}
                alt={`Coleção em destaque de ${currentTabMeta.label}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, [currentTabMeta.imageUrl]: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-pink-50 p-8 text-center dark:bg-[#2B1C26]">
                <ImageOff className="h-8 w-8 text-slate-400 mb-2" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {currentTabMeta.label}
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
              <p className="text-xs font-medium text-slate-200">
                Critérios visuais · 5 pilares
              </p>
              <p className="mt-1 font-display text-lg font-bold leading-snug">
                Bordas, cores, cantos, superfície e impressão analisados em segundos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Notícias Recentes */}
      <section aria-labelledby="news-heading" className="space-y-6 border-t border-pink-200/75 pt-10 dark:border-[#33202D]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2
              id="news-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              Notícias recentes do mundo das cartas
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {currentTabMeta.leadText}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefreshNews}
            disabled={isRefreshing}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start sm:self-auto rounded-lg border border-pink-200/75 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-pink-50/50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 whitespace-nowrap shrink-0 dark:border-[#422A3A] dark:bg-[#1C1219] dark:text-slate-200 dark:hover:bg-[#2B1C26]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar notícias'}</span>
          </button>
        </div>

        {/* Abas interativas de notícias */}
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="Filtrar notícias por jogo"
            className="inline-flex min-w-full sm:min-w-0 items-center gap-1 rounded-xl bg-pink-50 p-1.5 sm:flex-wrap dark:bg-[#241720]"
          >
            {NEWS_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setRefreshMessage(null);
                  }}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 ${
                    isSelected
                      ? 'bg-white text-slate-950 shadow-sm dark:bg-[#2B1C26] dark:text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {refreshMessage && (
          <p
            role="status"
            className={`text-sm font-medium ${
              refreshMessage.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {refreshMessage.text}
          </p>
        )}

        {/* Grade editorial de notícias */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {leadArticle && (
            <article className="overflow-hidden rounded-2xl border border-pink-200/75 bg-white lg:col-span-7 dark:border-[#33202D] dark:bg-[#1C1219]">
              <div className="aspect-[16/9] w-full overflow-hidden bg-pink-50 dark:bg-[#2B1C26]">
                {!brokenImages[leadImageUrl] ? (
                  <img
                    src={leadImageUrl}
                    alt={leadArticle.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [leadImageUrl]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImageOff className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="space-y-3 p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{currentTabMeta.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.publishedAt}</span>
                </div>
                <h3 className="font-display text-xl font-bold leading-snug text-slate-950 dark:text-white">
                  {leadArticle.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {leadArticle.summary}
                </p>
                {sanitizeExternalUrl(leadArticle.url) && (
                  <a
                    href={sanitizeExternalUrl(leadArticle.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-pink-700 hover:underline dark:text-pink-400"
                  >
                    <span>Ler fonte original</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          )}

          <div className="flex flex-col divide-y divide-pink-100 rounded-2xl border border-pink-200/75 bg-white lg:col-span-5 dark:divide-[#33202D] dark:border-[#33202D] dark:bg-[#1C1219]">
            {secondaryArticles.map((article) => {
              const safeUrl = sanitizeExternalUrl(article.url);
              return (
                <article key={article.id} className="flex flex-1 flex-col justify-between gap-3 p-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{article.source}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.publishedAt}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">
                      {article.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {article.summary}
                    </p>
                  </div>
                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-pink-700 hover:underline dark:text-pink-400"
                    >
                      <span>Ver notícia</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
