import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { rssManager } from './server/rssManager.ts';
import {
  translateTextsBatch,
  translateChapterWithAi,
  translateNewsListWithAi,
  LITE_MODEL,
} from './server/geminiTranslator.ts';
import type { Chapter, NewsItem } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Start the once-a-day RSS scheduler
  rssManager.startDailyScheduler();

  // API: Get RSS status, feeds, items, and daily sync schedule
  app.get('/api/rss/status', (_req, res) => {
    res.json(rssManager.getStatus());
  });

  // API: Trigger immediate sync of all enabled RSS feeds
  app.post('/api/rss/sync', async (_req, res) => {
    try {
      const result = await rssManager.syncAllFeeds('manual');
      res.json({
        ok: true,
        syncedCount: result.syncedCount,
        ...rssManager.getStatus(),
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao sincronizar feeds RSS.',
      });
    }
  });

  // API: Add a new RSS feed URL
  app.post('/api/rss/feeds', async (req, res) => {
    try {
      const { name, url } = req.body as { name?: string; url?: string };
      if (!url || typeof url !== 'string') {
        res.status(400).json({ ok: false, error: 'O URL do feed RSS é obrigatório.' });
        return;
      }
      const feed = await rssManager.addFeed(typeof name === 'string' ? name : '', url);
      // Immediately fetch the newly added feed
      await rssManager.syncAllFeeds('manual');
      res.status(201).json({
        ok: true,
        feed,
        ...rssManager.getStatus(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'URL de feed RSS inválido.',
      });
    }
  });

  // API: Toggle RSS feed enabled/disabled
  app.patch('/api/rss/feeds/:id', (req, res) => {
    const feed = rssManager.toggleFeed(req.params.id);
    if (!feed) {
      res.status(404).json({ ok: false, error: 'Feed não encontrado.' });
      return;
    }
    res.json({ ok: true, feed, ...rssManager.getStatus() });
  });

  // API: Delete an RSS feed
  app.delete('/api/rss/feeds/:id', (req, res) => {
    rssManager.removeFeed(req.params.id);
    res.json({ ok: true, ...rssManager.getStatus() });
  });

  // API: Translate UI texts batch with Gemini Flash-Lite
  app.post('/api/translate/texts', async (req, res) => {
    try {
      const { texts, targetLanguage } = req.body as {
        texts?: Record<string, string>;
        targetLanguage?: string;
      };
      if (!texts || !targetLanguage) {
        res.status(400).json({ ok: false, error: 'Parâmetros texts e targetLanguage são obrigatórios.' });
        return;
      }
      const translated = await translateTextsBatch(texts, targetLanguage);
      res.json({ ok: true, model: LITE_MODEL, translated });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao traduzir textos com Gemini Flash-Lite.',
      });
    }
  });

  // API: Translate a full book chapter with Gemini Flash-Lite
  app.post('/api/translate/chapter', async (req, res) => {
    try {
      const { chapter, targetLanguage } = req.body as {
        chapter?: Chapter;
        targetLanguage?: string;
      };
      if (!chapter || !targetLanguage) {
        res.status(400).json({ ok: false, error: 'Parâmetros chapter e targetLanguage são obrigatórios.' });
        return;
      }
      const translatedChapter = await translateChapterWithAi(chapter, targetLanguage);
      res.json({ ok: true, model: LITE_MODEL, chapter: translatedChapter });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao traduzir capítulo com Gemini Flash-Lite.',
      });
    }
  });

  // API: Translate news items batch with Gemini Flash-Lite
  app.post('/api/translate/news', async (req, res) => {
    try {
      const { news, targetLanguage } = req.body as {
        news?: NewsItem[];
        targetLanguage?: string;
      };
      if (!Array.isArray(news) || !targetLanguage) {
        res.status(400).json({ ok: false, error: 'Parâmetros news e targetLanguage são obrigatórios.' });
        return;
      }
      const translatedNews = await translateNewsListWithAi(news, targetLanguage);
      res.json({ ok: true, model: LITE_MODEL, news: translatedNews });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Erro ao traduzir notícias com Gemini Flash-Lite.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[2028 - A Ditadura do Algoritmo] Servidor ativo na porta ${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});
