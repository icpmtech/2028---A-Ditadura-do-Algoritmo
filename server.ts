import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { rssManager } from './server/rssManager.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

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
