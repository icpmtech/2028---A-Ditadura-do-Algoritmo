/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Chapter, NewsItem, ReaderSettings, RssSyncStatus } from './types';
import { INITIAL_CHAPTERS, INITIAL_NEWS } from './data/mockData';
import { Navbar } from './components/Navbar';
import { BookCover } from './components/BookCover';
import { ChapterReader } from './components/ChapterReader';
import { NewsFeed } from './components/NewsFeed';
import { AdminPanel } from './components/AdminPanel';
import { AlgorithmQuizModal } from './components/AlgorithmQuizModal';
import { Footer } from './components/Footer';
import { TranslationProvider, useTranslation } from './i18n/TranslationContext';
import { AlertTriangle, X, Sparkles } from 'lucide-react';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function mergeLiveAndLocalNews(localNews: NewsItem[], liveItems: NewsItem[]): NewsItem[] {
  if (!liveItems || liveItems.length === 0) return localNews;
  const seen = new Set<string>();
  const combined: NewsItem[] = [];

  for (const item of [...liveItems, ...localNews]) {
    const key = item.url && item.url !== '#' ? item.url : item.id;
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }
  return combined;
}

interface AppContentProps {
  chapters: Chapter[];
  news: NewsItem[];
  rssStatus: RssSyncStatus | null;
  isSyncingRss: boolean;
  handleSyncRssNow: () => Promise<void>;
  handleAddRssFeed: (name: string, url: string) => Promise<void>;
  handleDeleteRssFeed: (feedId: string) => Promise<void>;
  handleToggleRssFeed: (feedId: string) => Promise<void>;
  handleAddChapter: (newCh: Omit<Chapter, 'id' | 'comments'>) => Chapter;
  handleUpdateChapter: (updated: Chapter) => void;
  handleDeleteChapter: (chapterId: string) => void;
  handleMoveChapter: (chapterId: string, direction: 'up' | 'down') => void;
  handleAddComment: (chapterId: string, commentData: { author: string; text: string }) => void;
  handleDeleteComment: (chapterId: string, commentId: string) => void;
  handleAddNewsItem: (itemData: Omit<NewsItem, 'id'>) => void;
  handleDeleteNews: (newsId: string) => void;
  handleExportData: () => void;
  handleResetData: () => void;
}

function AppContent({
  chapters,
  news,
  rssStatus,
  isSyncingRss,
  handleSyncRssNow,
  handleAddRssFeed,
  handleDeleteRssFeed,
  handleToggleRssFeed,
  handleAddChapter,
  handleUpdateChapter,
  handleDeleteChapter,
  handleMoveChapter,
  handleAddComment,
  handleDeleteComment,
  handleAddNewsItem,
  handleDeleteNews,
  handleExportData,
  handleResetData,
}: AppContentProps) {
  const [currentView, setCurrentView] = useState<'cover' | 'reader' | 'news' | 'admin' | 'quiz'>('cover');
  const [currentChapterId, setCurrentChapterId] = useState<string>(chapters[0]?.id || 'ch-1');
  const [showQuizModal, setShowQuizModal] = useState<boolean>(false);

  const [settings, setSettings] = useState<ReaderSettings>({
    theme: 'dark',
    fontSize: 'md',
    fontStyle: 'serif',
    soundEnabled: true,
  });

  const { isTranslating, translationError, clearTranslationError, language } = useTranslation();

  return (
    <div className="min-h-screen bg-[#0f1117] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        settings={settings}
        setSettings={setSettings}
        onOpenQuiz={() => setShowQuizModal(true)}
        bookmarkedCount={0}
      />

      {isTranslating && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-200 flex items-center justify-center gap-2 font-mono">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>A traduzir obra, interface e feed RSS para {language.toUpperCase()} com Gemini 3.1 Flash-Lite...</span>
        </div>
      )}

      {translationError && (
        <div className="bg-red-950/70 border-b border-red-500/40 px-4 py-2.5 text-xs text-red-200 flex items-center justify-between max-w-full">
          <div className="flex items-center gap-2 mx-auto">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{translationError}</span>
          </div>
          <button
            onClick={clearTranslationError}
            className="p-1 rounded hover:bg-red-900/60 text-red-300"
            title="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {currentView === 'cover' && (
          <BookCover
            chapters={chapters}
            onOpenReader={(id) => {
              setCurrentChapterId(id);
              setCurrentView('reader');
            }}
            onOpenNews={() => setCurrentView('news')}
            onOpenQuiz={() => setShowQuizModal(true)}
            onOpenAdmin={() => setCurrentView('admin')}
          />
        )}

        {currentView === 'reader' && (
          <ChapterReader
            chapters={chapters}
            currentChapterId={currentChapterId}
            onSelectChapter={(id) => setCurrentChapterId(id)}
            settings={settings}
            setSettings={setSettings}
            onAddComment={handleAddComment}
            onOpenQuiz={() => setShowQuizModal(true)}
          />
        )}

        {currentView === 'news' && (
          <NewsFeed
            news={news}
            onAddNewsItem={handleAddNewsItem}
            settings={settings}
            rssStatus={rssStatus}
            onSyncRssNow={handleSyncRssNow}
            isSyncingRss={isSyncingRss}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanel
            chapters={chapters}
            news={news}
            onUpdateChapter={handleUpdateChapter}
            onAddChapter={(newCh) => {
              const created = handleAddChapter(newCh);
              setCurrentChapterId(created.id);
              setCurrentView('reader');
            }}
            onDeleteChapter={(id) => {
              handleDeleteChapter(id);
              if (currentChapterId === id) {
                const remaining = chapters.filter(ch => ch.id !== id);
                if (remaining[0]) setCurrentChapterId(remaining[0].id);
              }
            }}
            onMoveChapter={handleMoveChapter}
            onDeleteNews={handleDeleteNews}
            onAddNews={handleAddNewsItem}
            onDeleteComment={handleDeleteComment}
            onExportData={handleExportData}
            onResetData={handleResetData}
            rssStatus={rssStatus}
            onSyncRssNow={handleSyncRssNow}
            onAddRssFeed={handleAddRssFeed}
            onDeleteRssFeed={handleDeleteRssFeed}
            onToggleRssFeed={handleToggleRssFeed}
            isSyncingRss={isSyncingRss}
          />
        )}
      </main>

      <Footer />

      {showQuizModal && (
        <AlgorithmQuizModal
          onClose={() => setShowQuizModal(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  const [chapters, setChapters] = useState<Chapter[]>(() => {
    const saved = localStorage.getItem('ditadura_2028_chapters_v2');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return INITIAL_CHAPTERS;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    const saved = localStorage.getItem('ditadura_2028_news_v2');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return INITIAL_NEWS;
  });

  const [rssStatus, setRssStatus] = useState<RssSyncStatus | null>(null);
  const [isSyncingRss, setIsSyncingRss] = useState(false);

  useEffect(() => {
    localStorage.setItem('ditadura_2028_chapters_v2', JSON.stringify(chapters));
  }, [chapters]);

  useEffect(() => {
    localStorage.setItem('ditadura_2028_news_v2', JSON.stringify(news));
  }, [news]);

  const applyRssStatus = useCallback((status: RssSyncStatus) => {
    setRssStatus(status);
    if (status.items && status.items.length > 0) {
      setNews(prev => mergeLiveAndLocalNews(prev, status.items));
    }
  }, []);

  const handleSyncRssNow = useCallback(async () => {
    setIsSyncingRss(true);
    try {
      const res = await fetch('/api/rss/sync', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as RssSyncStatus;
        applyRssStatus(data);
      }
    } catch (err) {
      console.warn('Erro ao sincronizar RSS:', err);
    } finally {
      setIsSyncingRss(false);
    }
  }, [applyRssStatus]);

  // Initial load of RSS status + daily 24h auto-check
  useEffect(() => {
    let cancelled = false;
    async function initRss() {
      try {
        const res = await fetch('/api/rss/status');
        if (!res.ok || cancelled) return;
        const status = (await res.json()) as RssSyncStatus;
        if (cancelled) return;
        applyRssStatus(status);

        const lastMs = status.lastSyncAt ? new Date(status.lastSyncAt).getTime() : 0;
        if (!status.lastSyncAt || Date.now() - lastMs >= ONE_DAY_MS) {
          await handleSyncRssNow();
        }
      } catch (err) {
        console.warn('RSS API indisponível no momento:', err);
      }
    }
    void initRss();
    return () => {
      cancelled = true;
    };
  }, [applyRssStatus, handleSyncRssNow]);

  const handleAddRssFeed = async (name: string, url: string) => {
    const res = await fetch('/api/rss/feeds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, url }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Erro ao adicionar feed RSS.');
    }
    applyRssStatus(data as RssSyncStatus);
  };

  const handleDeleteRssFeed = async (feedId: string) => {
    const res = await fetch(`/api/rss/feeds/${encodeURIComponent(feedId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as RssSyncStatus;
      applyRssStatus(data);
    }
  };

  const handleToggleRssFeed = async (feedId: string) => {
    const res = await fetch(`/api/rss/feeds/${encodeURIComponent(feedId)}`, {
      method: 'PATCH',
    });
    if (res.ok) {
      const data = (await res.json()) as RssSyncStatus;
      applyRssStatus(data);
    }
  };

  const handleAddChapter = (newCh: Omit<Chapter, 'id' | 'comments'>): Chapter => {
    const created: Chapter = {
      ...newCh,
      id: `ch-${Date.now()}`,
      comments: [],
    };
    setChapters(prev => [...prev, created]);
    return created;
  };

  const handleUpdateChapter = (updated: Chapter) => {
    setChapters(prev => prev.map(ch => (ch.id === updated.id ? updated : ch)));
  };

  const handleDeleteChapter = (chapterId: string) => {
    if (chapters.length <= 1) {
      alert('A obra tem de ter pelo menos um capítulo.');
      return;
    }
    setChapters(prev => prev.filter(ch => ch.id !== chapterId));
  };

  const handleMoveChapter = (chapterId: string, direction: 'up' | 'down') => {
    const index = chapters.findIndex(c => c.id === chapterId);
    if (index === -1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= chapters.length) return;

    const newChapters = [...chapters];
    const temp = newChapters[index];
    newChapters[index] = newChapters[targetIndex];
    newChapters[targetIndex] = temp;

    const renumbered = newChapters.map((ch, idx) => ({ ...ch, number: idx + 1 }));
    setChapters(renumbered);
  };

  const handleAddComment = (chapterId: string, commentData: { author: string; text: string }) => {
    const newComment = {
      id: `c-${Date.now()}`,
      author: commentData.author,
      text: commentData.text,
      date: new Date().toISOString().split('T')[0],
    };
    setChapters(prev =>
      prev.map(ch => {
        if (ch.id === chapterId) {
          return {
            ...ch,
            comments: [newComment, ...(ch.comments || [])],
          };
        }
        return ch;
      })
    );
  };

  const handleDeleteComment = (chapterId: string, commentId: string) => {
    setChapters(prev =>
      prev.map(ch => {
        if (ch.id === chapterId) {
          return {
            ...ch,
            comments: (ch.comments || []).filter(c => c.id !== commentId),
          };
        }
        return ch;
      })
    );
  };

  const handleAddNewsItem = (itemData: Omit<NewsItem, 'id'>) => {
    const newItem: NewsItem = {
      ...itemData,
      id: `n-${Date.now()}`,
    };
    setNews(prev => [newItem, ...prev]);
  };

  const handleDeleteNews = (newsId: string) => {
    setNews(prev => prev.filter(n => n.id !== newsId));
  };

  const handleExportData = () => {
    const data = { chapters, news, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ditadura-do-algoritmo-cms-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    setChapters(INITIAL_CHAPTERS);
    setNews(INITIAL_NEWS);
    localStorage.removeItem('ditadura_2028_chapters_v2');
    localStorage.removeItem('ditadura_2028_news_v2');
    alert('Dados restabelecidos para o estado original de fábrica.');
  };

  return (
    <TranslationProvider chapters={chapters} news={news}>
      <AppContent
        chapters={chapters}
        news={news}
        rssStatus={rssStatus}
        isSyncingRss={isSyncingRss}
        handleSyncRssNow={handleSyncRssNow}
        handleAddRssFeed={handleAddRssFeed}
        handleDeleteRssFeed={handleDeleteRssFeed}
        handleToggleRssFeed={handleToggleRssFeed}
        handleAddChapter={handleAddChapter}
        handleUpdateChapter={handleUpdateChapter}
        handleDeleteChapter={handleDeleteChapter}
        handleMoveChapter={handleMoveChapter}
        handleAddComment={handleAddComment}
        handleDeleteComment={handleDeleteComment}
        handleAddNewsItem={handleAddNewsItem}
        handleDeleteNews={handleDeleteNews}
        handleExportData={handleExportData}
        handleResetData={handleResetData}
      />
    </TranslationProvider>
  );
}
