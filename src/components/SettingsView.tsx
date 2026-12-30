import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react';
import type { AppSettings, CardAnalysisRecord, GradingCompany } from '../types/card.ts';
import { exportCardsAsJson } from '../utils/storage.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface SettingsViewProps {
  settings: AppSettings;
  cards: CardAnalysisRecord[];
  onChangeSettings: (next: AppSettings) => void;
  onImportCards: (imported: CardAnalysisRecord[]) => void;
  onClearAllCards: () => void;
}

export function SettingsView({
  settings,
  cards,
  onChangeSettings,
  onImportCards,
  onClearAllCards,
}: SettingsViewProps) {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    onChangeSettings({ ...settings, [key]: value });
  }

  function handleExport() {
    exportCardsAsJson(cards, settings.collectorName);
    setFeedback({ type: 'success', text: 'Backup da coleção exportado em formato JSON.' });
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { cards?: unknown };
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.cards)
          ? parsed.cards
          : null;

      if (!list) {
        throw new Error('Arquivo inválido. Selecione um backup exportado pelo aplicativo.');
      }

      const validCards = list.filter(
        (item): item is CardAnalysisRecord =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as CardAnalysisRecord).id === 'string' &&
          typeof (item as CardAnalysisRecord).cardName === 'string' &&
          typeof (item as CardAnalysisRecord).imageDataUrl === 'string' &&
          (item as CardAnalysisRecord).imageDataUrl.startsWith('data:image/')
      );

      if (validCards.length === 0) {
        throw new Error('Nenhuma carta válida encontrada nesse arquivo.');
      }

      onImportCards(validCards);
      setFeedback({
        type: 'success',
        text: `${validCards.length} ${validCards.length === 1 ? 'carta importada' : 'cartas importadas'} com sucesso.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível importar o arquivo.',
      });
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Configurações
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          Ajuste suas preferências de exibição, análise e backup local da coleção.
        </p>
      </div>

      {/* Identidade do Aplicativo */}
      <section className="flex items-center gap-4 rounded-2xl border border-pink-200/75 bg-white p-5 dark:border-[#33202D] dark:bg-[#1C1219]">
        <BrandLogo size="lg" />
        <div className="min-w-0 space-y-1">
          <h2 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
            SAMANTHA ANALISE GRADUATION
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-pink-100/70">
            Paleta rosa oficial · Análise visual para Pokémon, Lorcana, Magic, Yu-Gi-Oh,
            Riftbound, Demon Slayer, Naruto, Hello Kitty, Dragon Ball e Outros.
          </p>
        </div>
      </section>

      {/* Preferências gerais */}
      <section className="divide-y divide-pink-100 rounded-2xl border border-pink-200/75 bg-white px-6 dark:divide-[#33202D] dark:border-[#33202D] dark:bg-[#1C1219]">
        <div className="py-5 space-y-2">
          <label
            htmlFor="collector-name"
            className="block font-display text-sm font-bold text-slate-900 dark:text-white"
          >
            Nome do colecionador
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Usado na saudação inicial e no arquivo de backup exportado.
          </p>
          <input
            id="collector-name"
            type="text"
            value={settings.collectorName}
            onChange={(e) => update('collectorName', e.target.value)}
            placeholder="Ex.: Samantha"
            maxLength={60}
            className="mt-1 w-full max-w-sm min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
          />
        </div>

        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Graduadora de referência padrão
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Define qual escala aparece em destaque nos resultados e no guia.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-pink-50 p-1 w-fit dark:bg-[#241720]">
            {(['PSA', 'BGS', 'TAG'] as GradingCompany[]).map((company) => (
              <button
                key={company}
                type="button"
                onClick={() => update('defaultGrader', company)}
                className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-bold transition-colors ${
                  settings.defaultGrader === company
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-[#2B1C26] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {company}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Tema da interface
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alterne entre visual claro para o dia e escuro para ambientes com pouca luz.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-pink-50 p-1 w-fit dark:bg-[#241720]">
            <button
              type="button"
              onClick={() => update('theme', 'light')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-[#2B1C26] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Claro</span>
            </button>
            <button
              type="button"
              onClick={() => update('theme', 'dark')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-white text-slate-950 shadow-sm dark:bg-[#2B1C26] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Escuro</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Salvar análises automaticamente
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guarda cada nova carta analisada diretamente em Minhas Cartas.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoSaveAnalyses}
            aria-label="Salvar análises automaticamente"
            onClick={() => update('autoSaveAnalyses', !settings.autoSaveAnalyses)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1C1219] ${
              settings.autoSaveAnalyses ? 'bg-pink-600 dark:bg-pink-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                settings.autoSaveAnalyses ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Exibir dicas de alinhamento na captura
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mostra o aviso da superfície branca na tela de foto.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showAlignmentTips}
            aria-label="Exibir dicas de alinhamento na captura"
            onClick={() => update('showAlignmentTips', !settings.showAlignmentTips)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1C1219] ${
              settings.showAlignmentTips ? 'bg-pink-600 dark:bg-pink-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                settings.showAlignmentTips ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Qualidade das fotos salvas
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Qualidade padrão equilibra nitidez e espaço no dispositivo.
            </p>
          </div>
          <select
            aria-label="Qualidade das fotos salvas"
            value={settings.imageQuality}
            onChange={(e) =>
              update('imageQuality', e.target.value as AppSettings['imageQuality'])
            }
            className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
          >
            <option value="compact">Compacta (mais leve)</option>
            <option value="standard">Padrão (recomendada)</option>
            <option value="high">Alta definição</option>
          </select>
        </div>
      </section>

      {/* Backup e dados locais */}
      <section className="space-y-4 rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
        <div>
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
            Dados e backup local
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Suas cartas analisadas ficam salvas neste navegador ({cards.length}{' '}
            {cards.length === 1 ? 'registro' : 'registros'}). Você pode exportar ou restaurar um
            backup quando quiser.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            disabled={cards.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-pink-50/50 disabled:opacity-50 dark:border-[#422A3A] dark:bg-[#2B1C26] dark:text-slate-100 dark:hover:bg-[#362330]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Exportar coleção (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-pink-50/50 dark:border-[#422A3A] dark:bg-[#2B1C26] dark:text-slate-100 dark:hover:bg-[#362330]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Importar backup</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
            aria-label="Importar arquivo JSON de backup"
          />

          {confirmClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAllCards();
                  setConfirmClear(false);
                  setFeedback({
                    type: 'success',
                    text: 'Todas as cartas salvas foram removidas deste dispositivo.',
                  });
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirmar exclusão
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 dark:border-[#422A3A] dark:text-slate-300"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={cards.length === 0}
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Limpar coleção</span>
            </button>
          )}
        </div>

        {feedback && (
          <p
            role="status"
            className={`text-sm font-medium ${
              feedback.type === 'success'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-700 dark:text-red-400'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </section>
    </div>
  );
}
