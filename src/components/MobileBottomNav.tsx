import { BookOpen, Camera, Home, Library } from 'lucide-react';
import type { AppScreen } from '../types/card.ts';

interface MobileBottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const MOBILE_TABS: Array<{
  screen: AppScreen;
  label: string;
  icon: typeof Home;
}> = [
  { screen: 'home', label: 'Início', icon: Home },
  { screen: 'capture', label: 'Analisar', icon: Camera },
  { screen: 'collection', label: 'Minhas', icon: Library },
  { screen: 'guide', label: 'Guia', icon: BookOpen },
];

export function MobileBottomNav({ currentScreen, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegação inferior"
      className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 border-t border-pink-200/80 bg-white/95 backdrop-blur-md md:hidden dark:border-[#33202D] dark:bg-[#120B10]/95"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          currentScreen === tab.screen ||
          (tab.screen === 'collection' && currentScreen === 'result');
        return (
          <button
            key={tab.screen}
            type="button"
            onClick={() => onNavigate(tab.screen)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pink-500 ${
              isActive
                ? 'text-pink-600 dark:text-pink-400'
                : 'text-slate-600 hover:text-pink-900 dark:text-pink-200/60 dark:hover:text-pink-100'
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
