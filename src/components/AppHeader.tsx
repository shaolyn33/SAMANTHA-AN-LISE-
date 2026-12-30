import { Camera, Settings } from 'lucide-react';
import type { AppScreen } from '../types/card.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface AppHeaderProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const NAV_ITEMS: Array<{ screen: AppScreen; label: string }> = [
  { screen: 'home', label: 'Início' },
  { screen: 'collection', label: 'Minhas Cartas' },
  { screen: 'guide', label: 'Guia de Notas' },
  { screen: 'settings', label: 'Configurações' },
];

export function AppHeader({ currentScreen, onNavigate }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-pink-200/80 bg-white/92 backdrop-blur-md dark:border-[#33202D] dark:bg-[#120B10]/92">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 md:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zona 1: Logo + Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-[12px] sm:text-base lg:text-lg font-extrabold tracking-tight text-[#1F1219] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 rounded-lg dark:text-white dark:focus-visible:ring-offset-[#120B10]"
        >
          <BrandLogo size="sm" />
          <span>SAMANTHA ANALISE GRADUATION</span>
        </button>

        {/* Zona 2: Links de navegação desktop */}
        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentScreen === item.screen ||
              (item.screen === 'collection' && currentScreen === 'result');
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 rounded dark:focus-visible:ring-offset-[#120B10] ${
                  isActive
                    ? 'text-pink-700 dark:text-pink-300'
                    : 'text-slate-600 hover:text-pink-900 dark:text-pink-100/70 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-pink-600 dark:bg-pink-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zona 3: Ação principal (desktop) / Configurações (mobile) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('capture')}
            className="hidden md:inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 dark:bg-pink-600 dark:hover:bg-pink-500 dark:focus-visible:ring-offset-[#120B10]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Analisar Carta</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Abrir Configurações"
            className={`inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 ${
              currentScreen === 'settings'
                ? 'bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300'
                : 'text-slate-700 hover:bg-pink-50 dark:text-pink-100/80 dark:hover:bg-pink-950/40'
            }`}
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
