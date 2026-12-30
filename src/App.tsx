/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader.tsx';
import { CaptureView } from './components/CaptureView.tsx';
import { CollectionView } from './components/CollectionView.tsx';
import { GuideView } from './components/GuideView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { MobileBottomNav } from './components/MobileBottomNav.tsx';
import { ResultView } from './components/ResultView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { SEED_EXAMPLE_CARDS } from './data/seedCards.ts';
import type { AppScreen, AppSettings, CardAnalysisRecord } from './types/card.ts';
import { OFFICIAL_DISCLAIMER } from './utils/grading.ts';
import {
  DEFAULT_SETTINGS,
  loadSavedCards,
  loadSettings,
  saveAllCards,
  saveSettings,
} from './utils/storage.ts';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('home');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings() ?? DEFAULT_SETTINGS);
  const [cards, setCards] = useState<CardAnalysisRecord[]>([]);
  const [hasLoadedCards, setHasLoadedCards] = useState(false);
  const [activeResult, setActiveResult] = useState<CardAnalysisRecord | null>(null);

  // Sincroniza tema claro/escuro na raiz <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Carrega coleção salva (IndexedDB / fallback localStorage) ou insere exemplo inicial
  useEffect(() => {
    let active = true;
    void loadSavedCards().then((stored) => {
      if (!active) return;
      if (stored.length > 0) {
        const migrated = stored.map((card) =>
          card.id === 'exemplo-sapphire-drake' && card.isExample
            ? SEED_EXAMPLE_CARDS[0]
            : card
        );
        setCards(migrated);
      } else {
        setCards(SEED_EXAMPLE_CARDS);
      }
      setHasLoadedCards(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persiste mudanças na coleção após o carregamento inicial
  useEffect(() => {
    if (!hasLoadedCards) return;
    void saveAllCards(cards);
  }, [cards, hasLoadedCards]);

  function navigateTo(screen: AppScreen) {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAnalysisComplete(record: CardAnalysisRecord) {
    setActiveResult(record);
    if (settings.autoSaveAnalyses) {
      setCards((prev) => {
        const exists = prev.some((c) => c.id === record.id);
        return exists ? prev : [record, ...prev];
      });
    }
    navigateTo('result');
  }

  function handleSaveCard(record: CardAnalysisRecord) {
    setCards((prev) => {
      if (prev.some((c) => c.id === record.id)) return prev;
      return [record, ...prev];
    });
  }

  function handleUpdateCard(updated: CardAnalysisRecord) {
    setActiveResult(updated);
    setCards((prev) => {
      const exists = prev.some((c) => c.id === updated.id);
      if (!exists) return prev;
      return prev.map((c) => (c.id === updated.id ? updated : c));
    });
  }

  function handleDeleteCard(id: string) {
    setCards((prev) => prev.filter((c) => c.id !== id));
    if (activeResult?.id === id) {
      setActiveResult(null);
    }
  }

  function handleOpenCard(record: CardAnalysisRecord) {
    setActiveResult(record);
    navigateTo('result');
  }

  function handleImportCards(imported: CardAnalysisRecord[]) {
    setCards((prev) => {
      const map = new Map<string, CardAnalysisRecord>();
      for (const item of imported) map.set(item.id, item);
      for (const existing of prev) {
        if (!map.has(existing.id)) map.set(existing.id, existing);
      }
      return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }

  function handleClearAllCards() {
    setCards([]);
    setActiveResult(null);
  }

  const isActiveResultSaved = activeResult
    ? cards.some((card) => card.id === activeResult.id)
    : false;

  return (
    <div className="flex min-h-screen flex-col bg-[#FDF8FA] text-[#1F1219] dark:bg-[#120B10] dark:text-[#FCEEF4]">
      <AppHeader currentScreen={currentScreen} onNavigate={navigateTo} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pt-10 md:pb-16 lg:px-8">
        {currentScreen === 'home' && (
          <HomeView
            collectorName={settings.collectorName}
            savedCount={cards.length}
            onNavigate={navigateTo}
          />
        )}

        {currentScreen === 'capture' && (
          <CaptureView settings={settings} onAnalysisComplete={handleAnalysisComplete} />
        )}

        {currentScreen === 'result' && activeResult && (
          <ResultView
            record={activeResult}
            defaultGrader={settings.defaultGrader}
            isSaved={isActiveResultSaved}
            onSaveCard={handleSaveCard}
            onUpdateCard={handleUpdateCard}
            onAnalyzeAnother={() => navigateTo('capture')}
            onGoToCollection={() => navigateTo('collection')}
          />
        )}

        {currentScreen === 'result' && !activeResult && (
          <CollectionView
            cards={cards}
            onOpenCard={handleOpenCard}
            onDeleteCard={handleDeleteCard}
            onAnalyzeNew={() => navigateTo('capture')}
          />
        )}

        {currentScreen === 'collection' && (
          <CollectionView
            cards={cards}
            onOpenCard={handleOpenCard}
            onDeleteCard={handleDeleteCard}
            onAnalyzeNew={() => navigateTo('capture')}
          />
        )}

        {currentScreen === 'guide' && <GuideView defaultGrader={settings.defaultGrader} />}

        {currentScreen === 'settings' && (
          <SettingsView
            settings={settings}
            cards={cards}
            onChangeSettings={setSettings}
            onImportCards={handleImportCards}
            onClearAllCards={handleClearAllCards}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-pink-200/70 bg-white dark:border-[#33202D] dark:bg-[#120B10]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-8 dark:text-pink-200/70">
          <p className="font-display font-bold text-pink-950 dark:text-pink-100">
            SAMANTHA ANALISE GRADUATION
          </p>
          <p className="max-w-2xl sm:text-right">{OFFICIAL_DISCLAIMER}</p>
        </div>
      </footer>

      <MobileBottomNav currentScreen={currentScreen} onNavigate={navigateTo} />
    </div>
  );
}
