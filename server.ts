import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  calculateOverallGrade,
  clampScore,
  getGradeEquivalence,
  requiresManualIdentification,
  sanitizeExternalUrl,
} from './src/utils/grading.ts';
import type { GradeCriterion, NewsTabId, TcgGame } from './src/types/card.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_GAMES = new Set<TcgGame>([
  'Pokémon',
  'Lorcana',
  'Magic',
  'Yu-Gi-Oh',
  'Riftbound',
  'Demon Slayer',
  'Naruto',
  'Hello Kitty',
  'Dragon Ball',
  'Outros',
]);
const MAX_IMAGE_BASE64_CHARS = 10_000_000; // ~7.5MB binário

const NEWS_GAME_QUERIES: Record<NewsTabId, { label: string; query: string }> = {
  pokemon: {
    label: 'Pokémon TCG',
    query:
      'últimas notícias e lançamentos recentes de Pokémon TCG cartas colecionáveis e graduação PSA',
  },
  lorcana: {
    label: 'Disney Lorcana',
    query:
      'últimas notícias e coleções recentes de Disney Lorcana TCG cartas colecionáveis',
  },
  magic: {
    label: 'Magic: The Gathering',
    query:
      'últimas notícias e edições recentes de Magic The Gathering MTG cartas colecionáveis',
  },
  yugioh: {
    label: 'Yu-Gi-Oh! TCG',
    query:
      'últimas notícias e lançamentos recentes de Yu-Gi-Oh TCG cartas colecionáveis',
  },
  riftbound: {
    label: 'Riftbound TCG',
    query:
      'últimas notícias e lançamentos recentes de Riftbound League of Legends TCG cartas colecionáveis',
  },
  'demon-slayer': {
    label: 'Demon Slayer',
    query:
      'últimas notícias e coleções recentes de cartas colecionáveis Demon Slayer Kimetsu no Yaiba TCG',
  },
  naruto: {
    label: 'Naruto',
    query:
      'últimas notícias e coleções recentes de cartas colecionáveis Naruto Kayou TCG',
  },
  'hello-kitty': {
    label: 'Hello Kitty / Sanrio',
    query:
      'últimas notícias e coleções recentes de cartas colecionáveis Hello Kitty Sanrio',
  },
  'dragon-ball': {
    label: 'Dragon Ball',
    query:
      'últimas notícias e lançamentos recentes de Dragon Ball Super TCG cartas colecionáveis',
  },
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function cleanText(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : fallback;
}

function extractCitations(interaction: {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      annotations?: Array<{ type?: string; url?: string; title?: string }>;
    }>;
  }>;
}): Array<{ url: string; title?: string }> {
  const sources: Array<{ url: string; title?: string }> = [];
  const seen = new Set<string>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url) {
              const safeUrl = sanitizeExternalUrl(ann.url);
              if (safeUrl && !seen.has(safeUrl)) {
                seen.add(safeUrl);
                sources.push({ url: safeUrl, title: ann.title });
              }
            }
          }
        }
      }
    }
  }
  return sources;
}

async function startServer() {
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Limite de corpo maior apenas na rota de análise de imagem
  app.post(
    '/api/analyze-card',
    express.json({ limit: '12mb' }),
    async (req: Request, res: Response) => {
      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        manualOverride?: {
          cardNumber?: unknown;
          collection?: unknown;
          cardName?: unknown;
          game?: unknown;
        };
      };

      const rawBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';

      if (!rawBase64 || rawBase64.length > MAX_IMAGE_BASE64_CHARS) {
        res.status(400).json({
          error: 'Imagem inválida ou muito grande. Envie uma foto de até 7 MB.',
        });
        return;
      }

      if (!ALLOWED_MIME_TYPES.has(rawMime)) {
        res.status(400).json({
          error: 'Formato de imagem não suportado. Use JPG, PNG ou WebP.',
        });
        return;
      }

      // Remove prefixo data URI caso tenha sido enviado
      const cleanedBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (!/^[A-Za-z0-9+/=\s]+$/.test(cleanedBase64)) {
        res.status(400).json({ error: 'Codificação de imagem inválida.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'O serviço de análise automática não está configurado no momento. Verifique a chave em Settings > Secrets.',
        });
        return;
      }

      const manualNumber = cleanText(body?.manualOverride?.cardNumber, '', 40);
      const manualCollection = cleanText(body?.manualOverride?.collection, '', 100);
      const manualName = cleanText(body?.manualOverride?.cardName, '', 120);
      const manualGame = cleanText(body?.manualOverride?.game, '', 30);

      const overrideNote =
        manualNumber || manualCollection || manualName
          ? `\nO usuário informou manualmente: Nome="${manualName}", Número="${manualNumber}", Coleção="${manualCollection}", Jogo="${manualGame}". Use essas informações se forem coerentes com a carta na foto.`
          : '';

      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction:
            'Você é um especialista cuidadoso em identificação e pré-avaliação visual de cartas colecionáveis (Pokémon, Disney Lorcana, Magic: The Gathering, Yu-Gi-Oh, Riftbound, Demon Slayer, Naruto, Hello Kitty/Sanrio, Dragon Ball e outros TCGs/colecionáveis). Analise a imagem com rigor realista e nunca invente defeitos absurdos nem dê 10.0 em tudo se houver reflexos, cantos suaves ou descentralização. Responda sempre em português do Brasil.',
          input: [
            {
              type: 'image',
              mime_type: rawMime,
              data: cleanedBase64,
            },
            {
              type: 'text',
              text:
                'Identifique a carta colecionável nesta foto e avalie visualmente o estado de conservação nos 5 critérios abaixo (notas de 1.0 a 10.0, com uma casa decimal): Bordas/Centralização (borders), Cores (colors), Cantos (corners), Superfície (surface) e Impressão (print). ' +
                'Se não for possível ler com segurança o nome ou a coleção da carta na imagem, marque identificationConfidence como "low". ' +
                'Se não parecer uma carta colecionável, marque isCardDetected como false.' +
                overrideNote,
            },
          ],
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                isCardDetected: { type: 'boolean' },
                game: {
                  type: 'string',
                  description:
                    'Um de: Pokémon, Lorcana, Magic, Yu-Gi-Oh, Riftbound, Demon Slayer, Naruto, Hello Kitty, Dragon Ball, Outros',
                },
                cardName: { type: 'string' },
                cardNumber: { type: 'string' },
                collection: { type: 'string' },
                year: { type: 'string' },
                identificationConfidence: {
                  type: 'string',
                  description: 'high, medium ou low',
                },
                centeringRatio: {
                  type: 'string',
                  description: 'Estimativa de centralização ex: 52/48',
                },
                bordersScore: { type: 'number' },
                bordersObservation: { type: 'string' },
                colorsScore: { type: 'number' },
                colorsObservation: { type: 'string' },
                cornersScore: { type: 'number' },
                cornersObservation: { type: 'string' },
                surfaceScore: { type: 'number' },
                surfaceObservation: { type: 'string' },
                printScore: { type: 'number' },
                printObservation: { type: 'string' },
                summaryNote: { type: 'string' },
              },
              required: [
                'isCardDetected',
                'game',
                'cardName',
                'cardNumber',
                'collection',
                'identificationConfidence',
                'centeringRatio',
                'bordersScore',
                'bordersObservation',
                'colorsScore',
                'colorsObservation',
                'cornersScore',
                'cornersObservation',
                'surfaceScore',
                'surfaceObservation',
                'printScore',
                'printObservation',
                'summaryNote',
              ],
            },
          },
        });

        const rawJson = interaction.output_text?.trim();
        if (!rawJson) {
          res.status(502).json({
            error: 'Não foi possível concluir a leitura visual desta foto. Tente uma imagem mais nítida.',
          });
          return;
        }

        const parsed = JSON.parse(rawJson) as Record<string, unknown>;

        const rawGame = cleanText(parsed.game, 'Outros', 24) as TcgGame;
        const game: TcgGame = ALLOWED_GAMES.has(rawGame)
          ? rawGame
          : ALLOWED_GAMES.has(manualGame as TcgGame)
            ? (manualGame as TcgGame)
            : 'Outros';

        const cardName = manualName || cleanText(parsed.cardName, 'Não identificada', 120);
        const cardNumber = manualNumber || cleanText(parsed.cardNumber, '—', 40);
        const collection = manualCollection || cleanText(parsed.collection, 'Desconhecida', 100);
        const year = cleanText(parsed.year, String(new Date().getFullYear()), 12);

        const rawConfidence = cleanText(parsed.identificationConfidence, 'low', 12).toLowerCase();
        const confidence: 'high' | 'medium' | 'low' =
          manualNumber && manualCollection
            ? 'high'
            : rawConfidence === 'high' || rawConfidence === 'medium'
              ? rawConfidence
              : 'low';

        const criteria: GradeCriterion[] = [
          {
            key: 'borders',
            label: 'Bordas',
            score: clampScore(Number(parsed.bordersScore)),
            observation: cleanText(
              parsed.bordersObservation,
              'Bordas avaliadas dentro da visibilidade da foto.',
              240
            ),
          },
          {
            key: 'colors',
            label: 'Cores',
            score: clampScore(Number(parsed.colorsScore)),
            observation: cleanText(
              parsed.colorsObservation,
              'Saturação e contraste compatíveis com boa conservação.',
              240
            ),
          },
          {
            key: 'corners',
            label: 'Cantos',
            score: clampScore(Number(parsed.cornersScore)),
            observation: cleanText(
              parsed.cornersObservation,
              'Cantos inspecionados para possíveis sinais de desgaste.',
              240
            ),
          },
          {
            key: 'surface',
            label: 'Superfície',
            score: clampScore(Number(parsed.surfaceScore)),
            observation: cleanText(
              parsed.surfaceObservation,
              'Superfície verificada quanto a reflexos, marcas ou riscos visíveis.',
              240
            ),
          },
          {
            key: 'print',
            label: 'Impressão',
            score: clampScore(Number(parsed.printScore)),
            observation: cleanText(
              parsed.printObservation,
              'Nitidez de impressão e alinhamento analisados visualmente.',
              240
            ),
          },
        ];

        const overallScore = calculateOverallGrade(criteria);
        const equivalence = getGradeEquivalence(overallScore);

        res.json({
          isCardDetected: Boolean(parsed.isCardDetected),
          game,
          cardName,
          cardNumber,
          collection,
          year,
          identificationConfidence: confidence,
          needsManualIdentification:
            !(manualNumber && manualCollection) &&
            requiresManualIdentification({ cardName, collection, cardNumber, confidence }),
          centeringRatio: cleanText(parsed.centeringRatio, '50/50', 20),
          overallScore,
          equivalenceId: equivalence.id,
          criteria,
          summaryNote: cleanText(
            parsed.summaryNote,
            'Pré-avaliação visual concluída. Para confirmação oficial, considere enviar a carta para uma graduadora física.',
            360
          ),
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : '';
        console.error('Erro na rota /api/analyze-card:', message);

        if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(message)) {
          res.status(502).json({
            error:
              'Verifique a configuração da chave da API no painel Settings > Secrets e tente novamente.',
          });
          return;
        }
        if (/RESOURCE_EXHAUSTED|429/i.test(message)) {
          res.status(429).json({
            error: 'Limite de uso atingido temporariamente. Aguarde alguns instantes e tente de novo.',
          });
          return;
        }
        res.status(502).json({
          error:
            'Não foi possível analisar a foto agora. Tente novamente com boa iluminação ou informe os dados manualmente.',
        });
      }
    }
  );

  app.get('/api/news', async (req: Request, res: Response) => {
    const rawGame = typeof req.query.game === 'string' ? req.query.game.toLowerCase() : 'pokemon';
    const gameKey: NewsTabId =
      rawGame in NEWS_GAME_QUERIES ? (rawGame as NewsTabId) : 'pokemon';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Atualização de notícias indisponível no momento.',
      });
      return;
    }

    const topic = NEWS_GAME_QUERIES[gameKey];

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input:
          `Liste 3 notícias recentes e verificáveis sobre ${topic.query}. ` +
          'Responda em JSON válido contendo um array "articles" com objetos { title, summary, source, publishedAt } em português do Brasil. Resuma em 1 a 2 frases objetivas por item.',
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const sources = extractCitations(interaction as Parameters<typeof extractCitations>[0]);
      const rawText = interaction.output_text?.trim() ?? '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        res.status(502).json({ error: 'Formato inesperado ao consultar notícias recentes.' });
        return;
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        articles?: Array<{
          title?: unknown;
          summary?: unknown;
          source?: unknown;
          publishedAt?: unknown;
        }>;
      };

      const articles = (parsed.articles ?? []).slice(0, 3).map((item, idx) => ({
        id: `${gameKey}-live-${Date.now()}-${idx}`,
        game: gameKey,
        title: cleanText(item.title, `Atualização de ${topic.label}`, 120),
        summary: cleanText(item.summary, 'Confira os destaques recentes para colecionadores.', 240),
        source: cleanText(item.source, sources[idx]?.title || topic.label, 60),
        publishedAt: cleanText(item.publishedAt, 'Recente', 32),
        url: sources[idx]?.url,
      }));

      if (articles.length === 0) {
        res.status(502).json({ error: 'Nenhuma notícia recente retornada.' });
        return;
      }

      res.json({ game: gameKey, articles, sources });
    } catch (err) {
      console.error('Erro na rota /api/news:', err instanceof Error ? err.message : err);
      res.status(502).json({
        error: 'Não foi possível atualizar as notícias agora. Exibindo destaques salvos.',
      });
    }
  });

  // Vite em desenvolvimento; arquivos estáticos em produção
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAMANTHA ANALISE GRADUATION ativo na porta ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Falha ao iniciar o servidor:', err);
  process.exit(1);
});
