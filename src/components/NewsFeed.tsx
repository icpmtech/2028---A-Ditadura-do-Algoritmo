import React, { useState } from 'react';
import { NewsItem, ReaderSettings, RssSyncStatus } from '../types';
import { RssVideoPlayer } from './RssVideoPlayer';
import { useTranslation } from '../i18n/TranslationContext';
import { 
  Newspaper, Search, Sparkles, Flame, ShieldAlert, ExternalLink, 
  PlusCircle, RefreshCw, BookOpen, LayoutGrid, ChevronLeft, ChevronRight, 
  Play, Film, Image as ImageIcon, Clock, AlertTriangle 
} from 'lucide-react';

interface NewsFeedProps {
  news: NewsItem[];
  onAddNewsItem: (item: Omit<NewsItem, 'id'>) => void;
  settings?: ReaderSettings;
  rssStatus?: RssSyncStatus | null;
  onSyncRssNow?: () => Promise<void>;
  isSyncingRss?: boolean;
}

const FallbackEditorialVisual: React.FC<{ category: string; title: string }> = ({ category, title }) => {
  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-[#12151f] via-[#1f1621] to-[#0a0c12] border border-amber-500/30 flex flex-col items-center justify-center p-6 text-center select-none">
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="editorial-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#f59e0b" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#editorial-grid)" />
        <circle cx="50%" cy="50%" r="72" fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="6 4" />
        <circle cx="50%" cy="50%" r="48" fill="none" stroke="#f59e0b" strokeWidth="1.2" />
      </svg>
      <div className="relative z-10 space-y-2 max-w-md">
        <span className="inline-block px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 font-mono text-[10px] uppercase tracking-widest">
          RSS • {category}
        </span>
        <p className="font-serif-book text-lg sm:text-xl font-bold text-amber-100 leading-snug">
          {title}
        </p>
      </div>
    </div>
  );
};

export const NewsFeed: React.FC<NewsFeedProps> = ({
  news,
  onAddNewsItem,
  settings,
  rssStatus,
  onSyncRssNow,
  isSyncingRss = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'book' | 'grid'>('book');
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeVideoItem, setActiveVideoItem] = useState<NewsItem | null>(null);
  const [inlineVideoPlayingId, setInlineVideoPlayingId] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newSource, setNewSource] = useState('');
  const [newCategory, setNewCategory] = useState<NewsItem['category']>('Vigilância');
  const [newAiAnalysis, setNewAiAnalysis] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');

  const { t, getTranslatedNews } = useTranslation();
  const translatedNews = getTranslatedNews(news);

  const categories = ['Todos', 'Vigilância', 'Câmaras de Eco', 'Dopamina', 'Regulação', 'Deepfakes'];

  const filteredNews = translatedNews.filter(item => {
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.source.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const safePageIndex = Math.min(currentPageIndex, Math.max(0, filteredNews.length - 1));
  const currentBookNews = filteredNews[safePageIndex];

  const getBookThemeClass = () => {
    const theme = settings?.theme || 'paper';
    switch (theme) {
      case 'paper':
        return 'paper-texture text-slate-900 border-amber-900/20';
      case 'sepia':
        return 'paper-sepia-texture text-[#3b2f2f] border-[#d8c5a2]';
      case 'dark':
      default:
        return 'paper-dark-texture text-slate-100 border-slate-800';
    }
  };

  const handleRealRssSync = async () => {
    if (onSyncRssNow) {
      await onSyncRssNow();
      setCurrentPageIndex(0);
    }
  };

  const formatSyncTime = (iso?: string | null) => {
    if (!iso) return t('news_awaiting_sync', 'A aguardar primeira leitura');
    try {
      return new Date(iso).toLocaleString(undefined, {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const handleCreateNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    onAddNewsItem({
      title: newTitle.trim(),
      summary: newSummary.trim(),
      source: newSource.trim() || 'Fonte Independente • RSS',
      url: '#',
      date: new Date().toISOString().split('T')[0],
      category: newCategory,
      aiAnalysis: newAiAnalysis.trim() || 'Análise crítica registada no observatório de algoritmos.',
      importanceScore: 4,
      imageUrl: newImageUrl.trim() || undefined,
      imageCaption: newImageUrl.trim() ? `Imagem anexada via RSS (${newSource.trim() || 'Fonte'})` : undefined,
      videoUrl: newVideoUrl.trim() || 'briefing://custom-report',
      videoTitle: `Vídeo RSS: ${newTitle.trim()}`,
      videoDuration: '02:15'
    });
    setNewTitle('');
    setNewSummary('');
    setNewSource('');
    setNewAiAnalysis('');
    setNewImageUrl('');
    setNewVideoUrl('');
    setCurrentPageIndex(0);
    setShowAddModal(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0b0e14] text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-medium mb-3">
              <Newspaper className="w-3.5 h-3.5" />
              <span>{t('news_badge', 'Caderno de Atualidades RSS • Imagens & Vídeos')}</span>
            </div>
            <h2 className="font-serif-book text-3xl sm:text-4xl font-bold text-slate-100">
              {t('news_title', 'Radar de Notícias — 2028 - A Ditadura do Algoritmo')}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {t('news_sub', 'Notícias RSS reais com fotografias e vídeo-reportagens apresentadas como páginas do livro.')}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono text-slate-400">
              <span className="inline-flex items-center space-x-1.5 text-emerald-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{t('news_daily_badge', 'Leitura Automática Diária (24h)')}</span>
              </span>
              <span>•</span>
              <span>{t('news_last_sync', 'Última leitura:')} {formatSyncTime(rssStatus?.lastSyncAt)}</span>
              {rssStatus?.feeds && (
                <>
                  <span>•</span>
                  <span>{rssStatus.feeds.filter(f => f.enabled).length} {t('news_active_feeds', 'fontes RSS ativas')}</span>
                </>
              )}
              <span>•</span>
              <span className="inline-flex items-center space-x-1 text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('news_ai_badge', 'Traduzido com Gemini Lite')} ({rssStatus?.translationModel || 'gemini-3.1-flash-lite'})</span>
              </span>
            </div>
            {rssStatus?.translationWarning && (
              <div className="mt-2 inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-amber-950/60 border border-amber-500/30 text-amber-200 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{rssStatus.translationWarning}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('book')}
                className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all ${
                  viewMode === 'book' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t('news_view_book', 'Página do Livro')}</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-all ${
                  viewMode === 'grid' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{t('news_view_grid', 'Grelha RSS')}</span>
              </button>
            </div>

            <button
              onClick={handleRealRssSync}
              disabled={isSyncingRss}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium flex items-center space-x-2 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-sky-400 ${isSyncingRss ? 'animate-spin' : ''}`} />
              <span>{isSyncingRss ? t('news_syncing', 'A Ler Feeds RSS...') : t('news_sync_now', 'Sincronizar RSS Agora')}</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium flex items-center space-x-2 transition-all shadow-lg shadow-amber-950/40"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('news_add_btn', 'Adicionar Notícia RSS')}</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPageIndex(0);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t(`cat_${cat}`, cat)}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('news_search_ph', 'Pesquisar notícias e vídeos...')}
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPageIndex(0);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Empty State */}
        {filteredNews.length === 0 && (
          <div className="text-center py-20 bg-slate-900/40 rounded-2xl border border-slate-800">
            <ShieldAlert className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-300 font-medium">{t('news_empty_title', 'Nenhuma notícia encontrada com os filtros selecionados.')}</p>
            <p className="text-sm text-slate-500 mt-1">{t('news_empty_sub', 'Tente pesquisar por outro termo ou categoria.')}</p>
          </div>
        )}

        {/* BOOK PAGE VIEW (Public News Presented as a Book Page) */}
        {viewMode === 'book' && currentBookNews && (
          <div className="max-w-5xl mx-auto">
            <div className={`relative rounded-2xl book-shadow border p-6 sm:p-10 lg:p-12 transition-colors duration-300 ${getBookThemeClass()}`}>
              
              {/* Book Page Running Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 border-b border-current/15 text-[11px] font-mono uppercase tracking-[0.2em] opacity-70">
                <span>{t('news_running_header', '2028 - A Ditadura do Algoritmo • Caderno RSS')}</span>
                <span>{t('news_page_label', 'Página')} {safePageIndex + 1} {t('reader_of', 'de')} {filteredNews.length}</span>
              </div>

              {/* Book Spread Layout: Left/Top Editorial & Right/Bottom Media Plate */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                
                {/* Editorial Column */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-md bg-amber-600/15 border border-amber-600/30 text-amber-600 font-mono text-xs font-bold uppercase tracking-widest">
                      {t(`cat_${currentBookNews.category}`, currentBookNews.category)}
                    </span>
                    <span className="text-xs font-mono opacity-70">
                      {currentBookNews.source} • {currentBookNews.date}
                    </span>
                  </div>

                  <h3 className="font-serif-book text-3xl sm:text-4xl font-bold leading-tight">
                    {currentBookNews.title}
                  </h3>

                  {/* Drop-cap Book Paragraph */}
                  <p className="font-serif-book text-lg sm:text-xl leading-relaxed text-justify">
                    <span className="float-left text-5xl sm:text-6xl font-serif-book font-bold pr-3 pt-1 text-amber-600 leading-none">
                      {currentBookNews.summary.charAt(0)}
                    </span>
                    {currentBookNews.summary.slice(1)}
                  </p>

                  {/* Marginalia / AI Analysis Note */}
                  {currentBookNews.aiAnalysis && (
                    <div className="p-5 rounded-xl bg-current/5 border-l-4 border-amber-600 space-y-1.5">
                      <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-amber-600 font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t('news_note_author', 'Nota Editorial do Autor — Dr. Pedro Martins')}</span>
                      </div>
                      <p className="font-serif-book italic text-base sm:text-lg opacity-90">
                        "{currentBookNews.aiAnalysis}"
                      </p>
                    </div>
                  )}

                  {/* Importance & External Link */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-current/10 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono uppercase opacity-70">{t('news_alert_index', 'Índice de Alerta:')}</span>
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: currentBookNews.importanceScore }).map((_, i) => (
                          <Flame key={i} className="w-4 h-4 text-orange-500 fill-orange-500/30" />
                        ))}
                      </div>
                    </div>

                    <a
                      href={currentBookNews.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 font-medium text-amber-600 hover:underline"
                    >
                      <span>{t('news_open_source', 'Consultar Despacho Original')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Media Plate Column (RSS Image + Video Reportage) */}
                <div className="lg:col-span-5 space-y-5">
                  
                  {/* Image Plate or Video Inline */}
                  <div className="p-3 rounded-2xl bg-current/5 border border-current/15 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest opacity-75">
                      <span className="flex items-center space-x-1">
                        <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                        <span>{t('news_plate', 'Prancha Ilustrativa RSS')}</span>
                      </span>
                      <span>Fig. {safePageIndex + 1}</span>
                    </div>

                    {inlineVideoPlayingId === currentBookNews.id ? (
                      <div className="space-y-2">
                        <RssVideoPlayer item={currentBookNews} compact />
                        <button
                          onClick={() => setInlineVideoPlayingId(null)}
                          className="w-full py-1.5 rounded-lg bg-current/10 hover:bg-current/15 text-xs font-medium transition-colors"
                        >
                          {t('news_back_photo', 'Voltar à Fotografia RSS')}
                        </button>
                      </div>
                    ) : (
                      <div className="relative group">
                        {currentBookNews.imageUrl ? (
                          <img
                            src={currentBookNews.imageUrl}
                            alt={currentBookNews.title}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-video object-cover rounded-xl border border-current/15"
                          />
                        ) : (
                          <FallbackEditorialVisual
                            category={t(`cat_${currentBookNews.category}`, currentBookNews.category)}
                            title={currentBookNews.title}
                          />
                        )}

                        {currentBookNews.videoUrl && (
                          <button
                            onClick={() => setInlineVideoPlayingId(currentBookNews.id)}
                            className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-90 group-hover:opacity-100 transition-opacity rounded-xl"
                            title={t('news_watch_video', 'Ver Vídeo')}
                          >
                            <div className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-medium text-xs shadow-xl transform group-hover:scale-105 transition-transform">
                              <Play className="w-4 h-4 fill-white" />
                              <span>{t('news_watch_video', 'Ver Vídeo')} ({currentBookNews.videoDuration || '02:30'})</span>
                            </div>
                          </button>
                        )}
                      </div>
                    )}

                    <p className="font-serif-book italic text-xs opacity-75 text-center">
                      {currentBookNews.imageCaption || `RSS — ${currentBookNews.source}`}
                    </p>
                  </div>

                  {/* Dedicated Video Dispatch Box */}
                  {currentBookNews.videoUrl && (
                    <div className="p-4 rounded-xl bg-amber-600/10 border border-amber-600/25 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1.5 text-[10px] font-mono font-bold uppercase text-amber-600">
                          <Film className="w-3.5 h-3.5" />
                          <span>{t('news_video_available', 'Vídeo RSS Disponível')} • {currentBookNews.videoDuration || '02:30'}</span>
                        </div>
                        <p className="font-serif-book font-bold text-sm truncate mt-0.5">
                          {currentBookNews.videoTitle || currentBookNews.title}
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveVideoItem(currentBookNews)}
                        className="shrink-0 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium flex items-center space-x-1.5 shadow"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{t('news_open_video', 'Abrir Vídeo')}</span>
                      </button>
                    </div>
                  )}

                </div>

              </div>

              {/* Book Page Turning Footer */}
              <div className="mt-10 pt-6 border-t border-current/15 flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setInlineVideoPlayingId(null);
                    setCurrentPageIndex(p => Math.max(0, p - 1));
                  }}
                  disabled={safePageIndex === 0}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-current/5 hover:bg-current/10 disabled:opacity-30 font-medium text-sm transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t('news_prev_page', 'Página Anterior')}</span>
                </button>

                {/* Page dots */}
                <div className="hidden sm:flex items-center space-x-1.5">
                  {filteredNews.map((n, idx) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setInlineVideoPlayingId(null);
                        setCurrentPageIndex(idx);
                      }}
                      className={`h-2 rounded-full transition-all ${
                        idx === safePageIndex ? 'w-6 bg-amber-600' : 'w-2 bg-current/25 hover:bg-current/40'
                      }`}
                      title={`${t('news_page_label', 'Página')} ${idx + 1}: ${n.title}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => {
                    setInlineVideoPlayingId(null);
                    setCurrentPageIndex(p => Math.min(filteredNews.length - 1, p + 1));
                  }}
                  disabled={safePageIndex >= filteredNews.length - 1}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-30 font-medium text-sm transition-colors shadow"
                >
                  <span>{t('news_next_page', 'Próxima Página')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* GRID VIEW (Quick Browse with Image & Video Badges) */}
        {viewMode === 'grid' && filteredNews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((item, idx) => (
              <div
                key={item.id}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-amber-500/40 transition-all group"
              >
                <div>
                  {/* Card Media Thumbnail */}
                  <div className="relative aspect-video bg-slate-950 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <FallbackEditorialVisual
                        category={t(`cat_${item.category}`, item.category)}
                        title={item.title}
                      />
                    )}

                    {/* Top badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-black/75 text-amber-300 border border-amber-500/30 backdrop-blur-sm">
                        {t(`cat_${item.category}`, item.category)}
                      </span>

                      {item.videoUrl && (
                        <button
                          onClick={() => setActiveVideoItem(item)}
                          className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-mono font-bold shadow-lg"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>VIDEO {item.videoDuration || ''}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-slate-400">{item.date}</span>
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: item.importanceScore }).map((_, i) => (
                          <Flame key={i} className="w-3.5 h-3.5 text-orange-500 fill-orange-500/30" />
                        ))}
                      </div>
                    </div>

                    <h3 className="font-serif-book text-xl font-bold text-slate-100 group-hover:text-amber-300 transition-colors leading-snug mb-2">
                      {item.title}
                    </h3>

                    <p className="text-slate-300 text-sm leading-relaxed mb-4 line-clamp-3">
                      {item.summary}
                    </p>

                    {item.aiAnalysis && (
                      <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs text-purple-200 space-y-1">
                        <div className="flex items-center space-x-1 font-bold text-purple-300 uppercase tracking-wider text-[10px]">
                          <Sparkles className="w-3 h-3 text-purple-400" />
                          <span>{t('news_critical_analysis', 'Análise Crítica')}</span>
                        </div>
                        <p className="italic line-clamp-2">{item.aiAnalysis}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium text-slate-300 truncate max-w-[140px]">{item.source}</span>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => {
                        setCurrentPageIndex(idx);
                        setViewMode('book');
                      }}
                      className="text-amber-400 hover:text-amber-300 flex items-center space-x-1 font-medium"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t('news_read_page', 'Ler Página')}</span>
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Add News Modal with Image & Video URLs */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#121622] border border-slate-800 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-slate-100 my-8">
            <h3 className="font-serif-book text-2xl font-bold text-amber-300 mb-2">Adicionar Notícia & Média RSS</h3>
            <p className="text-sm text-slate-400 mb-5">Publique uma notícia com imagem e vídeo para o caderno do livro.</p>

            <form onSubmit={handleCreateNewsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Título da Notícia</label>
                <input
                  type="text"
                  placeholder="Ex: Nova diretiva europeia restringe algoritmos..."
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Categoria</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as NewsItem['category'])}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option value="Vigilância">Vigilância</option>
                    <option value="Câmaras de Eco">Câmaras de Eco</option>
                    <option value="Dopamina">Dopamina</option>
                    <option value="Regulação">Regulação</option>
                    <option value="Deepfakes">Deepfakes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Fonte RSS</label>
                  <input
                    type="text"
                    placeholder="Ex: Le Monde Tech"
                    value={newSource}
                    onChange={e => setNewSource(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">URL da Imagem RSS (Opcional)</label>
                  <input
                    type="text"
                    placeholder="https://... ou /src/assets/..."
                    value={newImageUrl}
                    onChange={e => setNewImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">URL do Vídeo / YouTube / MP4</label>
                  <input
                    type="text"
                    placeholder="https://youtube.com/... ou .mp4"
                    value={newVideoUrl}
                    onChange={e => setNewVideoUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resumo do Acontecimento</label>
                <textarea
                  rows={3}
                  placeholder="Descreva os principais pontos da notícia..."
                  value={newSummary}
                  onChange={e => setNewSummary(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Análise Crítica (Opcional)</label>
                <input
                  type="text"
                  placeholder="Contexto crítico ou impacto na sociedade..."
                  value={newAiAnalysis}
                  onChange={e => setNewAiAnalysis(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium shadow-lg"
                >
                  Publicar Notícia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Reportage Modal */}
      {activeVideoItem && (
        <RssVideoPlayer
          item={activeVideoItem}
          onClose={() => setActiveVideoItem(null)}
        />
      )}

    </div>
  );
};
