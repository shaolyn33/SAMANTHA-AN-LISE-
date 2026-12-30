import type { AppSettings, CardAnalysisRecord } from '../types/card.ts';

const CARDS_STORAGE_KEY = 'samantha_graduation_cards_v1';
const SETTINGS_STORAGE_KEY = 'samantha_graduation_settings_v1';
const IDB_NAME = 'samantha-graduation-db';
const IDB_STORE = 'cards';
const IDB_VERSION = 1;

export const DEFAULT_SETTINGS: AppSettings = {
  collectorName: '',
  defaultGrader: 'PSA',
  autoSaveAnalyses: true,
  showAlignmentTips: true,
  imageQuality: 'standard',
  theme: 'light',
};

function openCardsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadSavedCards(): Promise<CardAnalysisRecord[]> {
  const db = await openCardsDb();
  if (db) {
    try {
      const rows = await new Promise<CardAnalysisRecord[]>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as CardAnalysisRecord[]) ?? []);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (rows.length > 0) {
        return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }
      // Se IndexedDB ainda estiver vazio, tenta fallback legado do localStorage
      const legacy = loadCardsFromLocalStorage();
      if (legacy.length > 0) return legacy;
      return [];
    } catch {
      db.close();
    }
  }
  return loadCardsFromLocalStorage();
}

export async function saveAllCards(cards: CardAnalysisRecord[]): Promise<void> {
  const db = await openCardsDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        store.clear();
        for (const card of cards) {
          store.put(card);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      // Espelha metadados leves no localStorage como backup opcional
      try {
        window.localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards.slice(0, 10)));
      } catch {
        // Ignora limite de quota do localStorage quando IndexedDB já persistiu tudo
      }
      return;
    } catch {
      db.close();
    }
  }
  saveCardsToLocalStorage(cards);
}

function loadCardsFromLocalStorage(): CardAnalysisRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CardAnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

function saveCardsToLocalStorage(cards: CardAnalysisRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Limite excedido no localStorage; usuário ainda pode exportar backup em JSON
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      collectorName:
        typeof parsed.collectorName === 'string' ? parsed.collectorName.slice(0, 60) : '',
      defaultGrader:
        parsed.defaultGrader === 'BGS' || parsed.defaultGrader === 'TAG'
          ? parsed.defaultGrader
          : 'PSA',
      autoSaveAnalyses:
        typeof parsed.autoSaveAnalyses === 'boolean' ? parsed.autoSaveAnalyses : true,
      showAlignmentTips:
        typeof parsed.showAlignmentTips === 'boolean' ? parsed.showAlignmentTips : true,
      imageQuality:
        parsed.imageQuality === 'compact' || parsed.imageQuality === 'high'
          ? parsed.imageQuality
          : 'standard',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignora falha de escrita em modo privado restrito
  }
}

export function exportCardsAsJson(cards: CardAnalysisRecord[], collectorName: string): void {
  const payload = {
    app: 'SAMANTHA ANALISE GRADUATION',
    exportedAt: new Date().toISOString(),
    collectorName: collectorName || 'Colecionador',
    totalCards: cards.length,
    cards,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `samantha-analise-graduation-colecao-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
