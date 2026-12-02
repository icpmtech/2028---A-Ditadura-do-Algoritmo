export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
  approved?: boolean;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  content: string; // Markdown or paragraphs separated by \n\n
  author: string;
  readTime: string;
  facts: string[];
  keyTakeaways: string[];
  quotes: string[];
  comments: Comment[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  date: string;
  category: 'Vigilância' | 'Câmaras de Eco' | 'Dopamina' | 'Regulação' | 'Deepfakes';
  aiAnalysis: string;
  importanceScore: number; // 1 to 5
  imageUrl?: string;
  imageCaption?: string;
  videoUrl?: string;
  videoTitle?: string;
  videoDuration?: string;
  translatedWithAi?: boolean;
}

export type ReaderTheme = 'paper' | 'dark' | 'sepia';
export type FontSize = 'sm' | 'md' | 'lg' | 'xl';
export type FontStyle = 'serif' | 'sans' | 'mono';

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: FontSize;
  fontStyle: FontStyle;
  soundEnabled: boolean;
}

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

export interface RssSyncStatus {
  feeds: RssFeedSource[];
  items: NewsItem[];
  lastSyncAt: string | null;
  nextSyncAt: string | null;
  syncIntervalHours: number;
  lastSyncMode?: 'daily-auto' | 'manual' | 'startup';
  isSyncing?: boolean;
  translationModel?: string;
  translationWarning?: string;
}
