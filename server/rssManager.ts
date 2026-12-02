import fs from 'fs';
import path from 'path';
import dns from 'dns/promises';
import net from 'net';
import type { NewsItem } from '../src/types.ts';
import { parseRssXml, classifyNewsCategory, buildCriticalAnalysis } from './rssParser.ts';
import { translateRssItemsToPortuguese } from './geminiTranslator.ts';

export interface RssFeedSource {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  lastFetchedAt?: string;
  lastStatus?: 'ok' | 'error' | 'pending';
  lastError?: string;
  itemsCount?: number;
}

export interface RssStoreState {
  feeds: RssFeedSource[];
  items: Array<NewsItem & { translatedWithAi?: boolean }>;
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  syncIntervalHours: number;
  lastSyncMode?: 'daily-auto' | 'manual' | 'startup';
  translationModel?: string;
  translationWarning?: string;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 60 * 60 * 1000; // Check every hour if 24h elapsed

const DEFAULT_FEEDS: RssFeedSource[] = [
  {
    id: 'feed-eff',
    name: 'EFF Deeplinks (Privacidade & Vigilância)',
    url: 'https://www.eff.org/rss/updates.xml',
    enabled: true,
    lastStatus: 'pending',
  },
  {
    id: 'feed-wired',
    name: 'Wired Security & IA',
    url: 'https://www.wired.com/feed/category/security/latest/rss',
    enabled: true,
    lastStatus: 'pending',
  },
  {
    id: 'feed-ars',
    name: 'Ars Technica Technology Lab',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    enabled: true,
    lastStatus: 'pending',
  },
  {
    id: 'feed-yt-ai',
    name: 'Two Minute Papers (YouTube RSS Vídeo)',
    url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCbfYPyITQ-7l4upoX8nvctg',
    enabled: true,
    lastStatus: 'pending',
  },
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'rss-store.json');

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    return (
      normalized === '::1' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe80')
    );
  }
  return true;
}

export async function validateSafePublicRssUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('URL de feed RSS inválido.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Apenas protocolos http:// ou https:// são permitidos.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Endereços locais ou internos não são permitidos.');
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error('Endereços IP privados não são permitidos.');
    }
  } else {
    try {
      const lookup = await dns.lookup(hostname, { all: true });
      for (const addr of lookup) {
        if (isPrivateIp(addr.address)) {
          throw new Error('O domínio resolve para um endereço IP privado.');
        }
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('privado')) {
        throw err;
      }
      // If DNS fails in offline environment, fetch itself will report cleanly
    }
  }

  return parsed;
}

class RssManager {
  private state: RssStoreState;
  private isSyncing = false;
  private schedulerTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): RssStoreState {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        const parsed = JSON.parse(raw) as RssStoreState;
        if (Array.isArray(parsed.feeds) && Array.isArray(parsed.items)) {
          return {
            feeds: parsed.feeds,
            items: parsed.items,
            lastSyncAt: parsed.lastSyncAt || null,
            nextSyncAt: parsed.nextSyncAt || null,
            syncIntervalHours: 24,
            lastSyncMode: parsed.lastSyncMode,
            translationModel: parsed.translationModel,
            translationWarning: parsed.translationWarning,
          };
        }
      }
    } catch (err) {
      console.warn('[RSS Manager] Failed to read rss-store.json, using defaults:', err);
    }

    return {
      feeds: DEFAULT_FEEDS,
      items: [],
      lastSyncAt: null,
      nextSyncAt: null,
      syncIntervalHours: 24,
    };
  }

  private saveState(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[RSS Manager] Failed to persist rss-store.json:', err);
    }
  }

  public getStatus(): RssStoreState & { isSyncing: boolean } {
    return {
      ...this.state,
      isSyncing: this.isSyncing,
    };
  }

  public async addFeed(name: string, url: string): Promise<RssFeedSource> {
    const safeUrl = await validateSafePublicRssUrl(url.trim());
    const normalizedUrl = safeUrl.toString();

    const exists = this.state.feeds.find(f => f.url === normalizedUrl);
    if (exists) {
      throw new Error('Este feed RSS já está registado.');
    }

    const newFeed: RssFeedSource = {
      id: `feed-${Date.now()}`,
      name: name.trim() || safeUrl.hostname,
      url: normalizedUrl,
      enabled: true,
      lastStatus: 'pending',
    };

    this.state.feeds.push(newFeed);
    this.saveState();
    return newFeed;
  }

  public removeFeed(feedId: string): void {
    this.state.feeds = this.state.feeds.filter(f => f.id !== feedId);
    this.saveState();
  }

  public toggleFeed(feedId: string): RssFeedSource | null {
    const feed = this.state.feeds.find(f => f.id === feedId);
    if (!feed) return null;
    feed.enabled = !feed.enabled;
    this.saveState();
    return feed;
  }

  private async fetchSingleFeed(feed: RssFeedSource): Promise<NewsItem[]> {
    await validateSafePublicRssUrl(feed.url);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(feed.url, {
        signal: controller.signal,
        headers: {
          'User-Agent': '2028-DitaduraDoAlgoritmo-RSSReader/1.0',
          'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const xml = await response.text();
      const entries = parseRssXml(xml, 6);

      feed.lastFetchedAt = new Date().toISOString();
      feed.lastStatus = 'ok';
      feed.lastError = undefined;
      feed.itemsCount = entries.length;

      return entries.map((entry, idx) => {
        const category = classifyNewsCategory(entry.title, entry.summary);
        const importanceScore = entry.videoUrl ? 5 : 4;
        return {
          id: `rss-${feed.id}-${Buffer.from(entry.url !== '#' ? entry.url : entry.title).toString('base64').slice(0, 14)}-${idx}`,
          title: entry.title,
          summary: entry.summary,
          source: `${feed.name} • RSS`,
          url: entry.url,
          date: entry.date,
          category,
          aiAnalysis: buildCriticalAnalysis(category, feed.name),
          importanceScore,
          imageUrl: entry.imageUrl,
          imageCaption: entry.imageCaption,
          videoUrl: entry.videoUrl,
          videoTitle: entry.videoTitle,
          videoDuration: entry.videoUrl ? 'RSS Vídeo' : undefined,
        };
      });
    } catch (err) {
      feed.lastFetchedAt = new Date().toISOString();
      feed.lastStatus = 'error';
      feed.lastError = err instanceof Error ? err.message : 'Falha de rede ao ler RSS';
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  public async syncAllFeeds(mode: 'daily-auto' | 'manual' | 'startup' = 'manual'): Promise<{
    syncedCount: number;
    state: RssStoreState;
  }> {
    if (this.isSyncing) {
      return { syncedCount: 0, state: this.state };
    }

    this.isSyncing = true;
    try {
      const enabledFeeds = this.state.feeds.filter(f => f.enabled);
      const results = await Promise.all(enabledFeeds.map(feed => this.fetchSingleFeed(feed)));
      const incoming = results.flat();

      if (incoming.length > 0) {
        const existingMap = new Map<string, NewsItem & { translatedWithAi?: boolean }>();
        for (const item of this.state.items) {
          const key = item.url && item.url !== '#' ? item.url : item.title.toLowerCase();
          existingMap.set(key, item);
        }

        // Only send items that haven't been AI-translated yet
        const itemsNeedingTranslation: NewsItem[] = [];
        for (const item of incoming) {
          const key = item.url && item.url !== '#' ? item.url : item.title.toLowerCase();
          const prev = existingMap.get(key);
          if (prev?.translatedWithAi) {
            existingMap.set(key, prev);
          } else {
            itemsNeedingTranslation.push(item);
          }
        }

        // Also translate any legacy cached items from before AI translation was enabled
        for (const prev of existingMap.values()) {
          if (!prev.translatedWithAi && !itemsNeedingTranslation.some(x => x.id === prev.id)) {
            itemsNeedingTranslation.push(prev);
          }
        }

        if (itemsNeedingTranslation.length > 0) {
          try {
            // Batch in chunks of 12 for fast gemini-3.1-flash-lite translation
            const translatedItems: Array<NewsItem & { translatedWithAi?: boolean }> = [];
            for (let i = 0; i < itemsNeedingTranslation.length; i += 12) {
              const chunk = itemsNeedingTranslation.slice(i, i + 12);
              const translatedChunk = await translateRssItemsToPortuguese(chunk);
              for (const t of translatedChunk) {
                translatedItems.push({ ...t, translatedWithAi: true });
              }
            }
            for (const t of translatedItems) {
              const key = t.url && t.url !== '#' ? t.url : t.title.toLowerCase();
              existingMap.set(key, t);
            }
            this.state.translationModel = 'gemini-3.1-flash-lite';
            this.state.translationWarning = undefined;
          } catch (err) {
            this.state.translationWarning =
              err instanceof Error ? err.message : 'Falha na tradução AI dos feeds RSS.';
            for (const item of itemsNeedingTranslation) {
              const key = item.url && item.url !== '#' ? item.url : item.title.toLowerCase();
              if (!existingMap.has(key)) {
                existingMap.set(key, item);
              }
            }
          }
        }

        // Keep newest first, max 40 live RSS entries
        this.state.items = Array.from(existingMap.values())
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 40);
      }

      const now = new Date();
      this.state.lastSyncAt = now.toISOString();
      this.state.nextSyncAt = new Date(now.getTime() + ONE_DAY_MS).toISOString();
      this.state.lastSyncMode = mode;
      this.saveState();

      return { syncedCount: incoming.length, state: this.state };
    } finally {
      this.isSyncing = false;
    }
  }

  public needsDailySync(): boolean {
    if (!this.state.lastSyncAt) return true;
    const lastMs = new Date(this.state.lastSyncAt).getTime();
    if (Number.isNaN(lastMs)) return true;
    return Date.now() - lastMs >= ONE_DAY_MS;
  }

  public startDailyScheduler(): void {
    if (this.schedulerTimer) return;

    // On startup, sync if > 24h since last sync (or never synced)
    if (this.needsDailySync()) {
      void this.syncAllFeeds('startup');
    }

    // Check every hour whether 24 hours have passed since the last sync
    this.schedulerTimer = setInterval(() => {
      if (this.needsDailySync()) {
        console.log('[RSS Scheduler] 24h elapsed — executing scheduled daily RSS read.');
        void this.syncAllFeeds('daily-auto');
      }
    }, CHECK_INTERVAL_MS);
  }
}

export const rssManager = new RssManager();
