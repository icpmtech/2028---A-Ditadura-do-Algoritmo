import React, { useState } from 'react';
import { Chapter, ReaderSettings } from '../types';
import { 
  ChevronLeft, ChevronRight, MessageSquare, 
  Share2, CheckCircle2, Quote, Send, Sparkles, Menu, X 
} from 'lucide-react';
import { useTranslation } from '../i18n/TranslationContext';

interface ChapterReaderProps {
  chapters: Chapter[];
  currentChapterId: string;
  onSelectChapter: (id: string) => void;
  settings: ReaderSettings;
  setSettings: React.Dispatch<React.SetStateAction<ReaderSettings>>;
  onAddComment: (chapterId: string, comment: { author: string; text: string }) => void;
  onOpenQuiz: () => void;
}

export const ChapterReader: React.FC<ChapterReaderProps> = ({
  chapters,
  currentChapterId,
  onSelectChapter,
  settings,
  setSettings,
  onAddComment,
  onOpenQuiz,
}) => {
  const [showTocDrawer, setShowTocDrawer] = useState(false);
  const [newCommentAuthor, setNewCommentAuthor] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [copied, setCopied] = useState(false);

  const { t, getTranslatedChapter } = useTranslation();

  const currentChapterIndex = chapters.findIndex(c => c.id === currentChapterId);
  const rawChapter = chapters[currentChapterIndex] || chapters[0];
  const chapter = getTranslatedChapter(rawChapter);

  const rawPrev = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
  const rawNext = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;
  const prevChapter = rawPrev ? getTranslatedChapter(rawPrev) : null;
  const nextChapter = rawNext ? getTranslatedChapter(rawNext) : null;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentAuthor.trim() || !newCommentText.trim()) return;
    onAddComment(rawChapter.id, {
      author: newCommentAuthor.trim(),
      text: newCommentText.trim(),
    });
    setNewCommentAuthor('');
    setNewCommentText('');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getThemeClass = () => {
    switch (settings.theme) {
      case 'paper':
        return 'paper-texture text-slate-900 border-amber-900/20';
      case 'sepia':
        return 'paper-sepia-texture text-[#3b2f2f] border-[#d8c5a2]';
      case 'dark':
      default:
        return 'paper-dark-texture text-slate-100 border-slate-800';
    }
  };

  const getFontSizeClass = () => {
    switch (settings.fontSize) {
      case 'sm': return 'text-sm leading-relaxed';
      case 'lg': return 'text-lg leading-loose';
      case 'xl': return 'text-xl leading-loose';
      case 'md':
      default:
        return 'text-base leading-relaxed';
    }
  };

  const getFontStyleClass = () => {
    switch (settings.fontStyle) {
      case 'sans': return 'font-sans';
      case 'mono': return 'font-mono-typewriter';
      case 'serif':
      default:
        return 'font-serif-book';
    }
  };

  return (
    <div className={`min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${getThemeClass()}`}>
      <div className="max-w-4xl mx-auto">
        
        {/* Top Control Bar for Reader */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-current/10">
          <button
            onClick={() => setShowTocDrawer(true)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-current/5 hover:bg-current/10 font-medium text-sm transition-colors"
          >
            <Menu className="w-4 h-4" />
            <span>{t('reader_toc', 'Índice')} ({chapter.number}/{chapters.length})</span>
          </button>

          {/* Reader customizers */}
          <div className="flex items-center space-x-3 text-xs">
            {/* Theme */}
            <div className="flex items-center space-x-1 bg-current/5 p-1 rounded-lg">
              <button
                onClick={() => setSettings(s => ({ ...s, theme: 'paper' }))}
                className={`px-2 py-0.5 rounded ${settings.theme === 'paper' ? 'bg-amber-600 text-white font-bold' : 'opacity-70 hover:opacity-100'}`}
              >
                {t('theme_paper', 'Papel')}
              </button>
              <button
                onClick={() => setSettings(s => ({ ...s, theme: 'sepia' }))}
                className={`px-2 py-0.5 rounded ${settings.theme === 'sepia' ? 'bg-[#5c4a38] text-white font-bold' : 'opacity-70 hover:opacity-100'}`}
              >
                {t('theme_sepia', 'Sépia')}
              </button>
              <button
                onClick={() => setSettings(s => ({ ...s, theme: 'dark' }))}
                className={`px-2 py-0.5 rounded ${settings.theme === 'dark' ? 'bg-slate-700 text-white font-bold' : 'opacity-70 hover:opacity-100'}`}
              >
                {t('theme_dark', 'Noite')}
              </button>
            </div>

            {/* Font Size */}
            <div className="flex items-center space-x-1 bg-current/5 p-1 rounded-lg">
              <button
                onClick={() => setSettings(s => ({ ...s, fontSize: 'sm' }))}
                className={`px-2 py-0.5 rounded ${settings.fontSize === 'sm' ? 'bg-current/20 font-bold' : ''}`}
              >
                A-
              </button>
              <button
                onClick={() => setSettings(s => ({ ...s, fontSize: 'md' }))}
                className={`px-2 py-0.5 rounded ${settings.fontSize === 'md' ? 'bg-current/20 font-bold' : ''}`}
              >
                A
              </button>
              <button
                onClick={() => setSettings(s => ({ ...s, fontSize: 'lg' }))}
                className={`px-2 py-0.5 rounded ${settings.fontSize === 'lg' ? 'bg-current/20 font-bold' : ''}`}
              >
                A+
              </button>
            </div>

            {/* Share */}
            <button
              onClick={handleShare}
              className="flex items-center space-x-1 px-3 py-1 rounded-lg bg-current/5 hover:bg-current/10 transition-colors"
              title={t('reader_share', 'Partilhar')}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? t('reader_copied', 'Copiado!') : t('reader_share', 'Partilhar')}</span>
            </button>
          </div>
        </div>

        {/* Chapter Header */}
        <div className="text-center my-12 space-y-4">
          <span className="text-xs uppercase tracking-[0.3em] font-mono opacity-70">
            {t('cover_chapter_label', 'Capítulo')} {chapter.number} {t('reader_of', 'de')} {chapters.length} • {chapter.readTime}
          </span>
          <h1 className="font-serif-book text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            {chapter.title}
          </h1>
          <p className="font-serif-book italic text-lg sm:text-xl opacity-80 max-w-2xl mx-auto">
            {chapter.subtitle}
          </p>
          <div className="flex items-center justify-center space-x-4 text-xs opacity-75 pt-2">
            <span>{t('reader_by', 'Por')} {chapter.author}</span>
          </div>
          <div className="w-24 h-[1px] bg-current/25 mx-auto my-6"></div>
        </div>

        {/* Chapter Quotes Callout */}
        {chapter.quotes && chapter.quotes.length > 0 && (
          <div className="my-8 p-6 rounded-2xl bg-current/5 border-l-4 border-amber-600 italic font-serif-book text-xl">
            {chapter.quotes.map((q, idx) => (
              <p key={idx} className="mb-2 last:mb-0 flex items-start space-x-2">
                <Quote className="w-5 h-5 text-amber-600 shrink-0 mt-1 opacity-80" />
                <span>{q}</span>
              </p>
            ))}
          </div>
        )}

        {/* Main Content Body */}
        <article className={`space-y-6 ${getFontSizeClass()} ${getFontStyleClass()}`}>
          {chapter.content.split('\n\n').map((paragraph, idx) => {
            if (idx === 0) {
              const firstLetter = paragraph.charAt(0);
              const restOfParagraph = paragraph.slice(1);
              return (
                <p key={idx} className="text-justify">
                  <span className="float-left text-5xl sm:text-6xl font-serif-book font-bold pr-3 pt-1 text-amber-600 leading-none">
                    {firstLetter}
                  </span>
                  {restOfParagraph}
                </p>
              );
            }
            return (
              <p key={idx} className="text-justify">
                {paragraph}
              </p>
            );
          })}
        </article>

        {/* Facts Box */}
        {chapter.facts && chapter.facts.length > 0 && (
          <div className="my-12 p-6 sm:p-8 rounded-2xl bg-amber-500/15 border border-amber-500/30">
            <div className="flex items-center space-x-2 text-amber-500 font-bold mb-4 uppercase tracking-wider text-xs font-mono">
              <Sparkles className="w-4 h-4" />
              <span>{t('reader_facts', 'Factos Investigativos Relevantes')}</span>
            </div>
            <ul className="space-y-3">
              {chapter.facts.map((fact, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-sm sm:text-base">
                  <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="opacity-90">{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Key Takeaways */}
        {chapter.keyTakeaways && chapter.keyTakeaways.length > 0 && (
          <div className="my-8 p-6 sm:p-8 rounded-2xl bg-current/5 border border-current/15">
            <h3 className="font-serif-book text-xl font-bold mb-4 flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>{t('reader_takeaways', 'Conclusões Principais')}</span>
            </h3>
            <ul className="space-y-2.5">
              {chapter.keyTakeaways.map((takeaway, idx) => (
                <li key={idx} className="flex items-start space-x-2 text-sm sm:text-base opacity-90">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Navigation between chapters */}
        <div className="my-16 pt-8 border-t border-current/15 flex items-center justify-between">
          {prevChapter ? (
            <button
              onClick={() => onSelectChapter(prevChapter.id)}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-current/5 hover:bg-current/10 font-medium text-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <div className="text-left hidden sm:block">
                <p className="text-[10px] uppercase opacity-60">{t('reader_prev', 'Anterior')}</p>
                <p className="font-serif-book font-bold">{prevChapter.title}</p>
              </div>
            </button>
          ) : <div></div>}

          {nextChapter ? (
            <button
              onClick={() => onSelectChapter(nextChapter.id)}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm transition-colors shadow-md"
            >
              <div className="text-right hidden sm:block">
                <p className="text-[10px] uppercase opacity-80">{t('reader_next', 'Seguinte')}</p>
                <p className="font-serif-book font-bold">{nextChapter.title}</p>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onOpenQuiz}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm transition-colors shadow-md"
            >
              <span>{t('reader_quiz_btn', 'Fazer Teste de Dependência')}</span>
              <Sparkles className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Comments Section */}
        <section className="my-16 pt-8 border-t border-current/15">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-serif-book text-2xl font-bold flex items-center space-x-2">
              <MessageSquare className="w-6 h-6 text-amber-600" />
              <span>{t('reader_comments_title', 'Debate & Reflexões dos Leitores')} ({rawChapter.comments?.length || 0})</span>
            </h3>
          </div>

          {/* Comment form */}
          <form onSubmit={handleCommentSubmit} className="mb-8 p-6 rounded-2xl bg-current/5 border border-current/10 space-y-4">
            <h4 className="text-sm font-semibold">{t('reader_comments_prompt', 'Partilhe a sua reflexão sobre este capítulo')}</h4>
            <div>
              <input
                type="text"
                placeholder={t('reader_comments_name_ph', 'O seu nome ou pseudónimo')}
                value={newCommentAuthor}
                onChange={e => setNewCommentAuthor(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-current/5 border border-current/25 focus:outline-none focus:border-amber-600 text-sm"
                required
              />
            </div>
            <div>
              <textarea
                rows={3}
                placeholder={t('reader_comments_text_ph', 'Escreva o seu comentário ou perspetiva crítica...')}
                value={newCommentText}
                onChange={e => setNewCommentText(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-current/5 border border-current/25 focus:outline-none focus:border-amber-600 text-sm resize-none"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm flex items-center space-x-2 shadow"
              >
                <Send className="w-4 h-4" />
                <span>{t('reader_comments_submit', 'Publicar Reflexão')}</span>
              </button>
            </div>
          </form>

          {/* Comments list */}
          <div className="space-y-4">
            {rawChapter.comments && rawChapter.comments.length > 0 ? (
              rawChapter.comments.map(c => (
                <div key={c.id} className="p-4 rounded-xl bg-current/5 border border-current/10 space-y-2">
                  <div className="flex items-center justify-between text-xs opacity-70">
                    <span className="font-bold">{c.author}</span>
                    <span>{c.date}</span>
                  </div>
                  <p className="text-sm opacity-90">{c.text}</p>
                </div>
              ))
            ) : (
              <p className="text-sm opacity-60 italic text-center py-6">
                {t('reader_comments_empty', 'Ainda não existem comentários neste capítulo. Seja o primeiro a refletir!')}
              </p>
            )}
          </div>
        </section>

      </div>

      {/* Table of Contents Drawer */}
      {showTocDrawer && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowTocDrawer(false)}
          ></div>
          <div className="relative w-80 sm:w-96 bg-[#121622] text-slate-100 h-full shadow-2xl flex flex-col justify-between border-r border-slate-800 p-6 z-10">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <h3 className="font-serif-book text-xl font-bold text-amber-300">{t('cover_toc_title', 'Índice da Obra')}</h3>
                <button 
                  onClick={() => setShowTocDrawer(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-200px)] pr-2">
                {chapters.map(rawCh => {
                  const ch = getTranslatedChapter(rawCh);
                  return (
                    <div
                      key={ch.id}
                      onClick={() => {
                        onSelectChapter(ch.id);
                        setShowTocDrawer(false);
                      }}
                      className={`p-3.5 rounded-xl transition-all cursor-pointer border ${
                        ch.id === rawChapter.id
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 font-medium'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-mono text-amber-400">
                        {t('cover_chapter_label', 'Capítulo')} {ch.number}
                      </div>
                      <div className="font-serif-book font-bold text-base mt-0.5">{ch.title}</div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
                        <span>{ch.readTime}</span>
                        <span>{ch.facts.length} {t('cover_facts_count', 'Factos chave')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={() => {
                  setShowTocDrawer(false);
                  onOpenQuiz();
                }}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('nav_quiz', 'Simulador de Dependência')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
