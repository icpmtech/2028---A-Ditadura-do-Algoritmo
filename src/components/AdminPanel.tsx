import React, { useState } from 'react';
import { Chapter, NewsItem, RssSyncStatus } from '../types';
import { 
  Sliders, PlusCircle, Trash2, Edit3, BookOpen, Newspaper, 
  ShieldAlert, CheckCircle2, BarChart3, Users, Lock, Unlock, 
  Eye, Code, FileText, MessageSquare, Download, Upload, RefreshCw, ArrowUp, ArrowDown, Check, X, Settings, Rss, Clock 
} from 'lucide-react';

interface AdminPanelProps {
  chapters: Chapter[];
  news: NewsItem[];
  onUpdateChapter: (chapter: Chapter) => void;
  onAddChapter: (chapter: Omit<Chapter, 'id' | 'comments'>) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapter?: (chapterId: string, direction: 'up' | 'down') => void;
  onDeleteNews: (newsId: string) => void;
  onAddNews: (item: Omit<NewsItem, 'id'>) => void;
  onUpdateNews?: (item: NewsItem) => void;
  onDeleteComment?: (chapterId: string, commentId: string) => void;
  onToggleCommentApproval?: (chapterId: string, commentId: string) => void;
  onExportData?: () => void;
  onImportData?: (jsonData: string) => void;
  onResetData?: () => void;
  rssStatus?: RssSyncStatus | null;
  onSyncRssNow?: () => Promise<void>;
  onAddRssFeed?: (name: string, url: string) => Promise<void>;
  onDeleteRssFeed?: (feedId: string) => Promise<void>;
  onToggleRssFeed?: (feedId: string) => Promise<void>;
  isSyncingRss?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  chapters,
  news,
  onUpdateChapter,
  onAddChapter,
  onDeleteChapter,
  onMoveChapter,
  onDeleteNews,
  onAddNews,
  onUpdateNews,
  onDeleteComment,
  onToggleCommentApproval,
  onExportData,
  onImportData,
  onResetData,
  rssStatus,
  onSyncRssNow,
  onAddRssFeed,
  onDeleteRssFeed,
  onToggleRssFeed,
  isSyncingRss = false,
}) => {
  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('admin_auth') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState(false);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'chapters' | 'news' | 'comments' | 'settings'>('dashboard');

  // Edit Chapter State
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPreviewMode, setEditPreviewMode] = useState(false);

  // Add Chapter State
  const [showAddChapterModal, setShowAddChapterModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('Dr. Pedro Martins');
  const [newContent, setNewContent] = useState('');
  const [newReadTime, setNewReadTime] = useState('7 min de leitura');
  const [newPreviewMode, setNewPreviewMode] = useState(false);

  // Add News State
  const [showAddNewsModal, setShowAddNewsModal] = useState(false);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsSource, setNewsSource] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsItem['category']>('Vigilância');
  const [newsAiAnalysis, setNewsAiAnalysis] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [newsVideoUrl, setNewsVideoUrl] = useState('');

  // Real RSS Feed Sources State
  const [feedNameInput, setFeedNameInput] = useState('');
  const [feedUrlInput, setFeedUrlInput] = useState('');
  const [feedError, setFeedError] = useState('');
  const [isAddingFeed, setIsAddingFeed] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin2026' || passwordInput === 'admin') {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('admin_auth');
    setPasswordInput('');
  };

  const startEditing = (ch: Chapter) => {
    setEditingChapterId(ch.id);
    setEditTitle(ch.title);
    setEditSubtitle(ch.subtitle);
    setEditContent(ch.content);
    setEditPreviewMode(false);
  };

  const saveEditing = (ch: Chapter) => {
    onUpdateChapter({
      ...ch,
      title: editTitle,
      subtitle: editSubtitle,
      content: editContent,
    });
    setEditingChapterId(null);
  };

  const handleAddChapterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddChapter({
      number: chapters.length + 1,
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || 'Subtítulo investigativo do capítulo',
      author: newAuthor.trim(),
      readTime: newReadTime,
      content: newContent.trim(),
      facts: ['O algoritmo prioriza a permanência em detrimento da verdade factual.', 'A vigilância preditiva molda escolhas diárias em silêncio.'],
      keyTakeaways: ['A consciência crítica é a melhor defesa digital.'],
      quotes: ['"O futuro pertence aos que recuperam a soberania da mente."']
    });
    setNewTitle('');
    setNewSubtitle('');
    setNewContent('');
    setShowAddChapterModal(false);
  };

  const handleAddNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim()) return;
    onAddNews({
      title: newsTitle.trim(),
      summary: newsSummary.trim(),
      source: newsSource.trim() || 'Observatório Digital • RSS',
      url: '#',
      date: new Date().toISOString().split('T')[0],
      category: newsCategory,
      aiAnalysis: newsAiAnalysis.trim() || 'Análise crítica gerada pelo CMS.',
      importanceScore: 4,
      imageUrl: newsImageUrl.trim() || undefined,
      imageCaption: newsImageUrl.trim() ? `Média RSS (${newsSource.trim() || 'CMS'})` : undefined,
      videoUrl: newsVideoUrl.trim() || 'briefing://cms-news',
      videoTitle: `Vídeo RSS: ${newsTitle.trim()}`,
      videoDuration: '02:30'
    });
    setNewsTitle('');
    setNewsSummary('');
    setNewsSource('');
    setNewsAiAnalysis('');
    setNewsImageUrl('');
    setNewsVideoUrl('');
    setShowAddNewsModal(false);
  };

  // Collect all comments across all chapters
  const allComments = chapters.flatMap(ch => 
    (ch.comments || []).map(c => ({ ...c, chapterId: ch.id, chapterTitle: ch.title }))
  );

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0b0e14] text-slate-100 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-slate-900/90 border border-amber-500/30 rounded-2xl p-8 shadow-2xl relative">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-6 h-6" />
          </div>

          <div className="text-center mb-6">
            <h2 className="font-serif-book text-2xl font-bold text-slate-100">CMS Administrador</h2>
            <p className="text-xs text-slate-400 mt-1">Introduza a palavra-passe para aceder ao CMS (Sugestão: <code className="text-amber-400 font-mono">admin2026</code>)</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Palavra-passe de Administrador</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400 flex items-center space-x-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Palavra-passe incorreta. Tente "admin2026".</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm transition-all shadow-lg shadow-amber-950/50"
            >
              Entrar no CMS Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0b0e14] text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* CMS Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-3">
              <Unlock className="w-3.5 h-3.5" />
              <span>CMS Administrador Ativo</span>
            </div>
            <h2 className="font-serif-book text-3xl sm:text-4xl font-bold text-slate-100">
              Painel CMS & Gestão Editorial
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Controlo total sobre capítulos em Markdown, feed RSS de notícias, moderação de comentários e base de dados.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'dashboard' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
              <button
                onClick={() => setActiveTab('chapters')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'chapters' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Capítulos ({chapters.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('news')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'news' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Newspaper className="w-4 h-4" />
                <span>Notícias RSS ({news.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'comments' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Moderação ({allComments.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  activeTab === 'settings' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Definições</span>
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
            >
              Sair
            </button>
          </div>
        </div>

        {/* TAB 0: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-mono text-slate-400">Total Capítulos</span>
                  <BookOpen className="w-5 h-5 text-amber-400" />
                </div>
                <p className="text-3xl font-bold font-serif-book text-amber-400">{chapters.length}</p>
                <p className="text-xs text-slate-500 mt-1">Obra investigativa ativa</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-mono text-slate-400">Notícias no Radar</span>
                  <Newspaper className="w-5 h-5 text-sky-400" />
                </div>
                <p className="text-3xl font-bold font-serif-book text-sky-400">{news.length}</p>
                <p className="text-xs text-slate-500 mt-1">Alimentado via RSS & Admin</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-mono text-slate-400">Comentários Leitores</span>
                  <MessageSquare className="w-5 h-5 text-purple-400" />
                </div>
                <p className="text-3xl font-bold font-serif-book text-purple-400">{allComments.length}</p>
                <p className="text-xs text-slate-500 mt-1">Reflexões publicadas</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-mono text-slate-400">Estado do CMS</span>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <p className="text-xl font-bold font-serif-book text-emerald-400">Online & Sincronizado</p>
                <p className="text-xs text-slate-500 mt-1">Persistência local ativa</p>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
              <h3 className="font-serif-book text-2xl font-bold text-slate-100 mb-4">Ações Rápidas do Editor</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => { setActiveTab('chapters'); setShowAddChapterModal(true); }}
                  className="p-5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
                >
                  <PlusCircle className="w-6 h-6 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-slate-200">Criar Novo Capítulo</h4>
                  <p className="text-xs text-slate-400 mt-1">Adicione artigos e análises com o editor Markdown.</p>
                </button>

                <button
                  onClick={() => { setActiveTab('news'); setShowAddNewsModal(true); }}
                  className="p-5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-left transition-all group"
                >
                  <Newspaper className="w-6 h-6 text-sky-400 mb-2 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-slate-200">Publicar Notícia RSS</h4>
                  <p className="text-xs text-slate-400 mt-1">Publique novas descobertas e factos no radar.</p>
                </button>

                <button
                  onClick={() => setActiveTab('comments')}
                  className="p-5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-left transition-all group"
                >
                  <MessageSquare className="w-6 h-6 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
                  <h4 className="font-bold text-slate-200">Moderar Comentários</h4>
                  <p className="text-xs text-slate-400 mt-1">Gerencie a interação e o debate público do livro.</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: CHAPTERS CMS */}
        {activeTab === 'chapters' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-serif-book text-xl font-bold">Gestão de Capítulos (Editor Markdown)</h3>
              <button
                onClick={() => setShowAddChapterModal(true)}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium flex items-center space-x-2 shadow-md transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Adicionar Novo Capítulo</span>
              </button>
            </div>

            <div className="space-y-4">
              {chapters.map((ch, idx) => (
                <div key={ch.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
                  {editingChapterId === ch.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-400 mb-1">Título do Capítulo</label>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-400 mb-1">Subtítulo</label>
                          <input
                            type="text"
                            value={editSubtitle}
                            onChange={e => setEditSubtitle(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                          />
                        </div>
                      </div>

                      {/* Markdown Toolbar */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-slate-400 flex items-center space-x-1">
                            <Code className="w-3.5 h-3.5 text-amber-400" />
                            <span>Editor Markdown (Suporta **negrito**, *itálico*, &gt; citação)</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => setEditPreviewMode(!editPreviewMode)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center space-x-1 ${
                              editPreviewMode ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {editPreviewMode ? <FileText className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            <span>{editPreviewMode ? 'Editar' : 'Pré-visualizar'}</span>
                          </button>
                        </div>

                        {!editPreviewMode && (
                          <div className="flex flex-wrap gap-1 p-1.5 bg-slate-950 rounded-xl border border-slate-800">
                            <button
                              type="button"
                              onClick={() => setEditContent(c => c + ' **Negrito** ')}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold"
                            >
                              B
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditContent(c => c + ' *Itálico* ')}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs italic"
                            >
                              I
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditContent(c => c + '\n\n### Subtítulo\n\n')}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono"
                            >
                              H3
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditContent(c => c + '\n\n> "Citação"\n\n')}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-serif"
                            >
                              Citação
                            </button>
                          </div>
                        )}

                        {editPreviewMode ? (
                          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 min-h-[200px] font-serif-book text-slate-200 space-y-3">
                            <p className="text-xs font-mono text-amber-400 mb-2">--- Modo de Pré-visualização ---</p>
                            {editContent.split('\n\n').map((p, i) => (
                              <p key={i}>{p}</p>
                            ))}
                          </div>
                        ) : (
                          <textarea
                            rows={8}
                            value={editContent}
                            onChange={e => setEditContent(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm font-mono leading-relaxed focus:outline-none focus:border-amber-500"
                          />
                        )}
                      </div>

                      <div className="flex justify-end space-x-3 pt-2">
                        <button
                          onClick={() => setEditingChapterId(null)}
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => saveEditing(ch)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shadow"
                        >
                          Salvar Alterações
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center space-x-2 text-xs font-mono text-amber-400 mb-1">
                          <span>Capítulo {ch.number}</span>
                          <span>•</span>
                          <span>{ch.readTime}</span>
                          <span>•</span>
                          <span>{ch.comments?.length || 0} comentários</span>
                        </div>
                        <h4 className="font-serif-book text-xl font-bold text-slate-100">{ch.title}</h4>
                        <p className="text-sm text-slate-400 mt-1">{ch.subtitle}</p>
                      </div>

                      <div className="flex items-center space-x-2">
                        {onMoveChapter && (
                          <div className="flex items-center bg-slate-950 rounded-xl border border-slate-800 p-0.5">
                            <button
                              onClick={() => onMoveChapter(ch.id, 'up')}
                              disabled={idx === 0}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30"
                              title="Subir ordem"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onMoveChapter(ch.id, 'down')}
                              disabled={idx === chapters.length - 1}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30"
                              title="Descer ordem"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <button
                          onClick={() => startEditing(ch)}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center space-x-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                          <span>Editar (Markdown)</span>
                        </button>

                        {chapters.length > 1 && (
                          <button
                            onClick={() => onDeleteChapter(ch.id)}
                            className="px-3.5 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-300 text-xs font-medium flex items-center space-x-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Eliminar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: NEWS RSS CMS */}
        {activeTab === 'news' && (
          <div className="space-y-8">
            
            {/* Real RSS Sources & Daily 24h Scheduler Box */}
            <div className="bg-slate-900/70 border border-sky-500/25 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-mono uppercase text-sky-400 font-bold mb-1">
                    <Rss className="w-4 h-4" />
                    <span>Feeds RSS Reais • Leitura Automática a Cada 24 Horas</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    O servidor lê automaticamente os feeds RSS uma vez por dia, traduz tudo para Português com <code className="text-amber-300 font-mono">gemini-3.1-flash-lite</code> e extrai imagens e vídeos.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono text-slate-300">
                    <span className="inline-flex items-center space-x-1 text-emerald-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Última leitura:{' '}
                        {rssStatus?.lastSyncAt
                          ? new Date(rssStatus.lastSyncAt).toLocaleString('pt-PT')
                          : 'A iniciar...'}
                      </span>
                    </span>
                    {rssStatus?.nextSyncAt && (
                      <>
                        <span>•</span>
                        <span className="text-slate-400">
                          Próxima (24h): {new Date(rssStatus.nextSyncAt).toLocaleString('pt-PT')}
                        </span>
                      </>
                    )}
                    {rssStatus?.translationModel && (
                      <>
                        <span>•</span>
                        <span className="text-amber-300">
                          Modelo AI: {rssStatus.translationModel}
                        </span>
                      </>
                    )}
                  </div>
                  {rssStatus?.translationWarning && (
                    <p className="text-xs text-amber-300 mt-2">
                      Aviso Tradução AI: {rssStatus.translationWarning}
                    </p>
                  )}
                </div>

                {onSyncRssNow && (
                  <button
                    onClick={onSyncRssNow}
                    disabled={isSyncingRss}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium flex items-center space-x-2 shadow disabled:opacity-50 shrink-0"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncingRss ? 'animate-spin' : ''}`} />
                    <span>{isSyncingRss ? 'A Ler & Traduzir Feeds...' : 'Sincronizar & Traduzir Agora'}</span>
                  </button>
                )}
              </div>

              {/* Add new RSS feed form */}
              {onAddRssFeed && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!feedUrlInput.trim()) return;
                    setFeedError('');
                    setIsAddingFeed(true);
                    try {
                      await onAddRssFeed(feedNameInput.trim(), feedUrlInput.trim());
                      setFeedNameInput('');
                      setFeedUrlInput('');
                    } catch (err) {
                      setFeedError(err instanceof Error ? err.message : 'Erro ao adicionar feed RSS.');
                    } finally {
                      setIsAddingFeed(false);
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                  <input
                    type="text"
                    placeholder="Nome da Fonte (ex: Público Tecnologia)"
                    value={feedNameInput}
                    onChange={e => setFeedNameInput(e.target.value)}
                    className="md:col-span-4 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <input
                    type="url"
                    placeholder="https://exemplo.com/feed.xml"
                    value={feedUrlInput}
                    onChange={e => setFeedUrlInput(e.target.value)}
                    required
                    className="md:col-span-6 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    disabled={isAddingFeed}
                    className="md:col-span-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium disabled:opacity-50"
                  >
                    {isAddingFeed ? 'A Validar...' : '+ Adicionar Feed'}
                  </button>
                </form>
              )}

              {feedError && (
                <p className="text-xs text-red-400">{feedError}</p>
              )}

              {/* Registered RSS Feeds list */}
              {rssStatus?.feeds && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rssStatus.feeds.map(feed => (
                    <div
                      key={feed.id}
                      className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              !feed.enabled
                                ? 'bg-slate-600'
                                : feed.lastStatus === 'ok'
                                ? 'bg-emerald-400'
                                : feed.lastStatus === 'error'
                                ? 'bg-red-400'
                                : 'bg-amber-400'
                            }`}
                          />
                          <p className="text-xs font-bold text-slate-200 truncate">{feed.name}</p>
                          {typeof feed.itemsCount === 'number' && (
                            <span className="text-[10px] font-mono text-sky-400">
                              ({feed.itemsCount} itens)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">{feed.url}</p>
                        {feed.lastError && (
                          <p className="text-[10px] text-amber-400/90 mt-0.5 truncate">
                            Aviso: {feed.lastError}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        {onToggleRssFeed && (
                          <button
                            onClick={() => onToggleRssFeed(feed.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-medium ${
                              feed.enabled
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {feed.enabled ? 'Ativo' : 'Pausado'}
                          </button>
                        )}
                        {onDeleteRssFeed && (
                          <button
                            onClick={() => onDeleteRssFeed(feed.id)}
                            className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/40 text-red-300"
                            title="Remover feed RSS"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
              <h3 className="font-serif-book text-xl font-bold">Notícias Publicadas ({news.length})</h3>
              <button
                onClick={() => setShowAddNewsModal(true)}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium flex items-center space-x-2 shadow-md transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Adicionar Notícia Manual</span>
              </button>
            </div>

            <div className="space-y-4">
              {news.map(item => (
                <div key={item.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-20 h-14 object-cover rounded-lg border border-slate-700 shrink-0 hidden sm:block"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-sky-400 mb-1">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.source}</span>
                        <span>•</span>
                        <span>{item.date}</span>
                        {item.videoUrl && (
                          <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 text-[10px]">
                            VÍDEO RSS
                          </span>
                        )}
                      </div>
                      <h4 className="font-serif-book text-lg font-bold text-slate-100">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{item.summary}</p>
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() => onDeleteNews(item.id)}
                      className="px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-300 text-xs font-medium flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: COMMENTS MODERATION */}
        {activeTab === 'comments' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif-book text-xl font-bold">Moderação de Comentários e Reflexões</h3>
              <p className="text-sm text-slate-400">Reveja e modere os comentários publicados pelos leitores em cada capítulo.</p>
            </div>

            <div className="space-y-4">
              {allComments.length > 0 ? (
                allComments.map(c => (
                  <div key={c.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-xs font-mono text-amber-400">
                        <span>Capítulo: {c.chapterTitle}</span>
                        <span>•</span>
                        <span>{c.date}</span>
                      </div>
                      <h4 className="font-bold text-slate-200 text-sm">{c.author}</h4>
                      <p className="text-sm text-slate-300 italic bg-slate-950 p-3 rounded-xl border border-slate-800">{c.text}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      {onDeleteComment && (
                        <button
                          onClick={() => onDeleteComment(c.chapterId, c.id)}
                          className="px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-300 text-xs font-medium flex items-center space-x-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-slate-800">
                  <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-300 font-medium">Ainda não existem comentários para moderar.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS & BACKUP */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h3 className="font-serif-book text-xl font-bold">Definições e Base de Dados CMS</h3>
              <p className="text-sm text-slate-400">Faça backup dos seus dados ou restabeleça o estado original.</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h4 className="font-bold text-slate-200 text-sm">Exportar Dados (Backup JSON)</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Transfira todos os capítulos e notícias para o seu computador.</p>
                </div>
                <button
                  onClick={onExportData}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center space-x-2 border border-slate-700"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>Exportar JSON</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-red-400 text-sm">Restabelecer Dados de Fábrica</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Apaga as alterações e repõe os capítulos e notícias originais.</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Tem certeza de que deseja restabelecer os dados de fábrica?')) {
                      if (onResetData) onResetData();
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/40 text-red-300 text-xs font-medium flex items-center space-x-2 border border-red-500/20"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Restabelecer Fábrica</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Add Chapter Modal */}
      {showAddChapterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#121622] border border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl text-slate-100">
            <h3 className="font-serif-book text-2xl font-bold text-amber-300 mb-2">Adicionar Novo Capítulo (Markdown)</h3>
            <p className="text-sm text-slate-400 mb-6">Crie um novo capítulo para a obra investigativa.</p>

            <form onSubmit={handleAddChapterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Título do Capítulo</label>
                  <input
                    type="text"
                    placeholder="Ex: A Ilusão da Escolha"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Subtítulo</label>
                  <input
                    type="text"
                    placeholder="Ex: Como os botões moldam comportamentos"
                    value={newSubtitle}
                    onChange={e => setNewSubtitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Autor</label>
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={e => setNewAuthor(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Tempo de Leitura</label>
                  <input
                    type="text"
                    value={newReadTime}
                    onChange={e => setNewReadTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>
              </div>

              {/* Markdown Toolbar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300 flex items-center space-x-1">
                    <Code className="w-3.5 h-3.5 text-amber-400" />
                    <span>Conteúdo Markdown</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setNewPreviewMode(!newPreviewMode)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center space-x-1 ${
                      newPreviewMode ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {newPreviewMode ? <FileText className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{newPreviewMode ? 'Editar' : 'Pré-visualizar'}</span>
                  </button>
                </div>

                {!newPreviewMode && (
                  <div className="flex flex-wrap gap-1 p-1.5 bg-slate-900 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setNewContent(c => c + ' **Negrito** ')}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewContent(c => c + ' *Itálico* ')}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs italic"
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewContent(c => c + '\n\n### Subtítulo\n\n')}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono"
                    >
                      H3
                    </button>
                  </div>
                )}

                {newPreviewMode ? (
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 min-h-[160px] font-serif-book text-slate-200 space-y-2">
                    <p className="text-xs font-mono text-amber-400 mb-1">--- Pré-visualização ---</p>
                    {newContent.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                ) : (
                  <textarea
                    rows={6}
                    placeholder="Escreva o texto do capítulo em Markdown..."
                    value={newContent}
                    onChange={e => setNewContent(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm font-mono focus:outline-none focus:border-amber-500 resize-none"
                    required
                  />
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddChapterModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium shadow-lg"
                >
                  Publicar Capítulo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add News Modal */}
      {showAddNewsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#121622] border border-slate-800 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl text-slate-100">
            <h3 className="font-serif-book text-2xl font-bold text-amber-300 mb-2">Publicar Notícia no Radar</h3>
            <p className="text-sm text-slate-400 mb-6">Registe um novo facto ou notícia de investigação.</p>

            <form onSubmit={handleAddNewsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Título</label>
                <input
                  type="text"
                  placeholder="Título da notícia..."
                  value={newsTitle}
                  onChange={e => setNewsTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Categoria</label>
                  <select
                    value={newsCategory}
                    onChange={e => setNewsCategory(e.target.value as NewsItem['category'])}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  >
                    <option value="Vigilância">Vigilância</option>
                    <option value="Câmaras de Eco">Câmaras de Eco</option>
                    <option value="Dopamina">Dopamina</option>
                    <option value="Regulação">Regulação</option>
                    <option value="Deepfakes">Deepfakes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Fonte</label>
                  <input
                    type="text"
                    placeholder="Ex: Reuters Tech"
                    value={newsSource}
                    onChange={e => setNewsSource(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">URL da Imagem RSS (Opcional)</label>
                  <input
                    type="text"
                    placeholder="https://... ou /src/assets/..."
                    value={newsImageUrl}
                    onChange={e => setNewsImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">URL do Vídeo / YouTube / MP4</label>
                  <input
                    type="text"
                    placeholder="https://youtube.com/... ou .mp4"
                    value={newsVideoUrl}
                    onChange={e => setNewsVideoUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resumo</label>
                <textarea
                  rows={3}
                  placeholder="Resumo do facto..."
                  value={newsSummary}
                  onChange={e => setNewsSummary(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Análise Crítica IA</label>
                <input
                  type="text"
                  placeholder="Impacto para o cidadão..."
                  value={newsAiAnalysis}
                  onChange={e => setNewsAiAnalysis(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddNewsModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium shadow-lg"
                >
                  Publicar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
