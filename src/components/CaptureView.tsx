import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ScanSearch,
  Upload,
  X,
} from 'lucide-react';
import { SAMPLE_CARD_IMAGE_URL } from '../data/seedCards.ts';
import type {
  AppSettings,
  CardAnalysisRecord,
  ManualCardOverride,
  TcgGame,
} from '../types/card.ts';
import {
  captureVideoFrame,
  compressImageFile,
  loadImageUrlAsCompressedDataUrl,
} from '../utils/image.ts';
import { TCG_GAMES } from '../utils/grading.ts';

interface CaptureViewProps {
  settings: AppSettings;
  onAnalysisComplete: (record: CardAnalysisRecord) => void;
}

export function CaptureView({ settings, onAnalysisComplete }: CaptureViewProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [previewMimeType, setPreviewMimeType] = useState<'image/jpeg'>('image/jpeg');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Estado para identificação manual quando a identificação automática não basta
  const [needsManualId, setNeedsManualId] = useState(false);
  const [pendingResult, setPendingResult] = useState<CardAnalysisRecord | null>(null);
  const [manualNumber, setManualNumber] = useState('');
  const [manualCollection, setManualCollection] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualGame, setManualGame] = useState<TcgGame>('Pokémon');
  const [manualFormError, setManualFormError] = useState<string | null>(null);

  function stopCamera() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    setErrorMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraFallbackInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      setPreviewDataUrl(null);
      setPendingResult(null);
      setNeedsManualId(false);
      // Liga stream no elemento de vídeo assim que renderizar
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      // Fallback amigável para câmera nativa do celular / seletor de arquivo
      setErrorMessage(
        'Não foi possível abrir a câmera diretamente aqui. Você pode usar o botão abaixo para abrir a câmera do aparelho ou escolher uma foto da galeria.'
      );
      cameraFallbackInputRef.current?.click();
    }
  }

  function handleSnapPhoto() {
    if (!videoRef.current) return;
    try {
      const result = captureVideoFrame(videoRef.current, settings.imageQuality);
      setPreviewDataUrl(result.dataUrl);
      setPreviewMimeType(result.mimeType);
      stopCamera();
      setErrorMessage(null);
      setNeedsManualId(false);
      setPendingResult(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao capturar foto.');
    }
  }

  async function handleFileSelected(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Por favor, selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
      return;
    }
    setErrorMessage(null);
    stopCamera();
    setPendingResult(null);
    setNeedsManualId(false);
    try {
      const compressed = await compressImageFile(file, settings.imageQuality);
      setPreviewDataUrl(compressed.dataUrl);
      setPreviewMimeType(compressed.mimeType);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível carregar esta imagem.'
      );
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    void handleFileSelected(file);
    event.target.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFileSelected(file);
  }

  async function handleLoadSampleCard() {
    setErrorMessage(null);
    stopCamera();
    setPendingResult(null);
    setNeedsManualId(false);
    try {
      const compressed = await loadImageUrlAsCompressedDataUrl(
        SAMPLE_CARD_IMAGE_URL,
        settings.imageQuality
      );
      setPreviewDataUrl(compressed.dataUrl);
      setPreviewMimeType(compressed.mimeType);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível carregar a carta de exemplo.'
      );
    }
  }

  async function runAnalysis(manualOverride?: ManualCardOverride) {
    if (!previewDataUrl) return;
    setIsAnalyzing(true);
    setErrorMessage(null);
    setManualFormError(null);

    try {
      const response = await fetch('/api/analyze-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewDataUrl,
          mimeType: previewMimeType,
          manualOverride,
        }),
      });

      const data = (await response.json()) as Partial<CardAnalysisRecord> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          data.error ||
            'Não foi possível identificar a carta automaticamente. Informe o número e a coleção abaixo.'
        );
      }

      const record: CardAnalysisRecord = {
        id: `carta-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        imageDataUrl: previewDataUrl,
        isCardDetected: data.isCardDetected ?? true,
        game: data.game ?? 'Outros',
        cardName: data.cardName ?? 'Não identificada',
        cardNumber: data.cardNumber ?? '—',
        collection: data.collection ?? 'Desconhecida',
        year: data.year ?? String(new Date().getFullYear()),
        identificationConfidence: data.identificationConfidence ?? 'low',
        needsManualIdentification: Boolean(data.needsManualIdentification),
        centeringRatio: data.centeringRatio ?? '50/50',
        overallScore: typeof data.overallScore === 'number' ? data.overallScore : 7.5,
        equivalenceId: data.equivalenceId ?? 'excellent',
        criteria: Array.isArray(data.criteria) ? data.criteria : [],
        summaryNote:
          data.summaryNote ?? 'Análise visual estimada concluída com base na imagem enviada.',
      };

      if (record.needsManualIdentification && !manualOverride) {
        setPendingResult(record);
        setManualName(record.cardName === 'Não identificada' ? '' : record.cardName);
        setManualNumber(record.cardNumber === '—' ? '' : record.cardNumber);
        setManualCollection(record.collection === 'Desconhecida' ? '' : record.collection);
        setManualGame(record.game);
        setNeedsManualId(true);
        return;
      }

      onAnalysisComplete(record);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao analisar a foto. Verifique sua conexão e tente novamente.'
      );
      setNeedsManualId(true);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSubmitManualForm(event: FormEvent) {
    event.preventDefault();
    const cleanNum = manualNumber.trim();
    const cleanCol = manualCollection.trim();

    if (!cleanNum || !cleanCol) {
      setManualFormError('Informe tanto o número da carta quanto a coleção para continuar.');
      return;
    }

    setManualFormError(null);

    if (pendingResult) {
      const updated: CardAnalysisRecord = {
        ...pendingResult,
        cardNumber: cleanNum,
        collection: cleanCol,
        cardName: manualName.trim() || pendingResult.cardName || `Carta ${cleanNum}`,
        game: manualGame,
        identificationConfidence: 'high',
        needsManualIdentification: false,
      };
      onAnalysisComplete(updated);
      return;
    }

    void runAnalysis({
      cardNumber: cleanNum,
      collection: cleanCol,
      cardName: manualName.trim() || undefined,
      game: manualGame,
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          Capturar ou enviar foto da carta
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          O sistema identifica automaticamente a carta e avalia bordas, cores, cantos, superfície e
          impressão.
        </p>
      </div>

      {/* Instrução obrigatória bem clara */}
      {settings.showAlignmentTips && (
        <div className="flex items-start gap-3 rounded-xl border border-pink-200 bg-pink-50/80 p-4 text-sm text-pink-950 dark:border-pink-900/60 dark:bg-pink-950/35 dark:text-pink-100">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-pink-700 dark:text-pink-400"
            aria-hidden="true"
          />
          <p className="font-medium leading-relaxed">
            Coloque a carta sobre uma superfície branca e bem iluminada. Alinhe as bordas dentro do
            quadro!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Quadro de captura / preview */}
        <div className="lg:col-span-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
              isDragging
                ? 'border-pink-600 bg-pink-50 dark:bg-pink-950/45'
                : 'border-slate-300 bg-white dark:border-[#422A3A] dark:bg-[#1C1219]'
            }`}
          >
            {isCameraActive ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                {/* Guia visual de alinhamento da carta */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center p-8"
                >
                  <div className="relative aspect-[63/88] w-full max-w-[280px] rounded-xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]">
                    <span className="absolute -left-0.5 -top-0.5 h-6 w-6 rounded-tl-xl border-l-4 border-t-4 border-pink-400" />
                    <span className="absolute -right-0.5 -top-0.5 h-6 w-6 rounded-tr-xl border-r-4 border-t-4 border-pink-400" />
                    <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-xl border-b-4 border-l-4 border-pink-400" />
                    <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-xl border-b-4 border-r-4 border-pink-400" />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3 px-4">
                  <button
                    type="button"
                    onClick={handleSnapPhoto}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-pink-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-pink-700"
                  >
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    <span>Capturar Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    aria-label="Fechar câmera"
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : previewDataUrl ? (
              <>
                <img
                  src={previewDataUrl}
                  alt="Prévia da carta selecionada para análise"
                  className="h-full w-full object-contain bg-pink-50/50 p-3 dark:bg-[#241720]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreviewDataUrl(null);
                    setPendingResult(null);
                    setNeedsManualId(false);
                    setErrorMessage(null);
                  }}
                  aria-label="Trocar foto"
                  className="absolute right-3 top-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-pink-200/75 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-white dark:border-[#422A3A] dark:bg-[#241720]/95 dark:text-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Trocar</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <div
                  aria-hidden="true"
                  className="relative mb-6 flex aspect-[63/88] w-36 items-center justify-center rounded-xl border border-slate-300 bg-pink-50/50 dark:border-[#422A3A] dark:bg-[#2B1C26]/50"
                >
                  <span className="absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-pink-600 dark:border-pink-400" />
                  <span className="absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-pink-600 dark:border-pink-400" />
                  <span className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-pink-600 dark:border-pink-400" />
                  <span className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-pink-600 dark:border-pink-400" />
                  <Camera className="h-8 w-8 text-slate-400" />
                </div>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Alinhe sua carta neste quadro
                </p>
                <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                  Tire uma foto agora ou arraste uma imagem da galeria para começar.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Controles e fallback de identificação manual */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3 rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Escolher imagem
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void startCamera()}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:bg-pink-50 dark:text-slate-950 dark:hover:bg-white"
              >
                <Camera className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Tirar foto</span>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-pink-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#422A3A] dark:bg-[#2B1C26] dark:text-slate-100 dark:hover:bg-[#362330]"
              >
                <Upload className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Enviar da galeria</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleLoadSampleCard()}
              className="w-full min-h-[44px] rounded-xl border border-pink-200/75 bg-pink-50/50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-pink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 dark:border-[#33202D] dark:bg-[#241720] dark:text-slate-300 dark:hover:bg-[#2B1C26]"
            >
              Usar carta de exemplo para testar
            </button>

            {/* Inputs ocultos para câmera nativa e galeria */}
            <input
              ref={cameraFallbackInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleInputChange}
              className="hidden"
              aria-label="Capturar foto pela câmera do dispositivo"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleInputChange}
              className="hidden"
              aria-label="Enviar imagem da galeria"
            />

            {previewDataUrl && !needsManualId && (
              <div className="space-y-3 border-t border-pink-200/75 pt-4 dark:border-[#33202D]">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void runAnalysis()}
                  className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-pink-700 disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 dark:bg-pink-600 dark:hover:bg-pink-500"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>Identificando e analisando...</span>
                    </>
                  ) : (
                    <>
                      <ScanSearch className="h-5 w-5" aria-hidden="true" />
                      <span>Identificar e analisar carta</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setNeedsManualId(true)}
                  className="w-full text-center text-xs font-medium text-slate-600 hover:text-pink-700 hover:underline dark:text-slate-400 dark:hover:text-pink-400"
                >
                  Prefiro informar o número da carta e a coleção manualmente
                </button>
              </div>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <p className="leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {/* Formulário de identificação manual quando não for possível identificar sozinho */}
          {needsManualId && previewDataUrl && (
            <form
              onSubmit={handleSubmitManualForm}
              className="space-y-4 rounded-2xl border border-pink-200/75 bg-white p-6 dark:border-[#33202D] dark:bg-[#1C1219]"
            >
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Identificação manual da carta
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {pendingResult
                    ? 'Não conseguimos confirmar todos os dados automaticamente. Informe o número da carta e a coleção para finalizar o relatório:'
                    : 'Informe o número da carta e a coleção para acompanhar a análise visual:'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-card-number"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Número da carta *
                  </label>
                  <input
                    id="manual-card-number"
                    type="text"
                    required
                    value={manualNumber}
                    onChange={(e) => setManualNumber(e.target.value)}
                    placeholder="Ex.: 025/198"
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-collection"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Coleção *
                  </label>
                  <input
                    id="manual-collection"
                    type="text"
                    required
                    value={manualCollection}
                    onChange={(e) => setManualCollection(e.target.value)}
                    placeholder="Ex.: Scarlet & Violet 151"
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-card-name"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Nome da carta (opcional)
                  </label>
                  <input
                    id="manual-card-name"
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Ex.: Pikachu"
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="manual-game"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Jogo
                  </label>
                  <select
                    id="manual-game"
                    value={manualGame}
                    onChange={(e) => setManualGame(e.target.value as TcgGame)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-pink-600 focus:outline-none focus:ring-2 focus:ring-pink-500/25 dark:border-[#422A3A] dark:bg-[#241720] dark:text-white"
                  >
                    {TCG_GAMES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {manualFormError && (
                <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
                  {manualFormError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-3 text-sm font-bold text-white hover:bg-pink-700 disabled:opacity-70 dark:bg-pink-600 dark:hover:bg-pink-500"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Analisando...</span>
                    </>
                  ) : (
                    <span>{pendingResult ? 'Concluir resultado' : 'Analisar com estes dados'}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setNeedsManualId(false)}
                  className="min-h-[48px] rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-pink-50/50 dark:border-[#422A3A] dark:text-slate-300 dark:hover:bg-[#2B1C26]"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
