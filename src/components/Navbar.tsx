import React from 'react';
import { BookOpen, Newspaper, Sliders, Sparkles, Volume2, VolumeX, Languages, Loader2 } from 'lucide-react';
import { ReaderSettings } from '../types';
import { useTranslation, LANGUAGE_OPTIONS, SupportedLanguage } from '../i18n/TranslationContext';

interface NavbarProps {
  currentView: 'cover' | 'reader' | 'news' | 'admin' | 'quiz';
  setCurrentView: (view: 'cover' | 'reader' | 'news' | 'admin' | 'quiz') => void;
  settings: ReaderSettings;
  setSettings: React.Dispatch<React.SetStateAction<ReaderSettings>>;
  onOpenQuiz: () => void;
  bookmarkedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  settings,
  setSettings,
  onOpenQuiz,
}) => {
  const { language, setLanguage, isTranslating, t } = useTranslation();

  return (
    <header className="sticky top-0 z-50 bg-[#0d1017]/90 backdrop-blur-md border-b border-amber-500/20 text-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        
        {/* Logo / Title */}
        <div 
          onClick={() => setCurrentView('cover')}
          className="flex items-center space-x-3 cursor-pointer group min-w-0"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-600 to-red-800 flex items-center justify-center shadow-lg shadow-red-950/50 group-hover:scale-105 transition-transform border border-amber-400/30 shrink-0">
            <BookOpen className="w-5 h-5 text-amber-100" />
          </div>
          <div className="min-w-0">
            <h1 className="font-serif-book text-base sm:text-xl font-bold tracking-wide text-amber-100 group-hover:text-amber-300 transition-colors truncate">
              {t('book_title', '2028 - A Ditadura do Algoritmo')}
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-mono truncate">
              {t('nav_subtitle', 'Dr. Pedro Martins • Livro Interativo')}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          <button
            onClick={() => setCurrentView('reader')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
              currentView === 'reader' || currentView === 'cover'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>{t('nav_book', 'O Livro')}</span>
          </button>

          <button
            onClick={() => setCurrentView('news')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
              currentView === 'news'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Newspaper className="w-4 h-4 text-sky-400" />
            <span>{t('nav_news', 'Notícias & RSS')}</span>
          </button>

          <button
            onClick={onOpenQuiz}
            className="px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 text-purple-300 hover:bg-purple-950/40 border border-purple-500/20"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>{t('nav_quiz', 'Simulador de Dependência')}</span>
          </button>

          <button
            onClick={() => setCurrentView('admin')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
              currentView === 'admin'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>{t('nav_admin', 'Área Admin')}</span>
          </button>
        </nav>

        {/* Quick Settings & Actions */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* AI Language Switcher (Gemini 3.1 Flash-Lite) */}
          <div
            className="flex items-center bg-slate-900/90 border border-amber-500/30 rounded-lg px-2 py-1 space-x-1.5"
            title="Traduzir tudo com Gemini 3.1 Flash-Lite"
          >
            {isTranslating ? (
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            ) : (
              <Languages className="w-3.5 h-3.5 text-amber-400" />
            )}
            <select
              aria-label="Idioma de Tradução AI"
              value={language}
              disabled={isTranslating}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-xs font-mono font-bold text-amber-200 focus:outline-none cursor-pointer disabled:opacity-60"
            >
              {LANGUAGE_OPTIONS.map(opt => (
                <option key={opt.code} value={opt.code} className="bg-slate-900 text-slate-100">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Quick Toggle */}
          <div className="hidden sm:flex items-center bg-slate-900/80 border border-slate-700/60 rounded-lg p-1 space-x-1">
            <button
              onClick={() => setSettings(s => ({ ...s, theme: 'paper' }))}
              title={t('theme_paper', 'Papel')}
              className={`px-2 py-1 text-xs rounded ${settings.theme === 'paper' ? 'bg-amber-100 text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {t('theme_paper', 'Papel')}
            </button>
            <button
              onClick={() => setSettings(s => ({ ...s, theme: 'sepia' }))}
              title={t('theme_sepia', 'Sépia')}
              className={`px-2 py-1 text-xs rounded ${settings.theme === 'sepia' ? 'bg-[#d8c5a2] text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {t('theme_sepia', 'Sépia')}
            </button>
            <button
              onClick={() => setSettings(s => ({ ...s, theme: 'dark' }))}
              title={t('theme_dark', 'Noite')}
              className={`px-2 py-1 text-xs rounded ${settings.theme === 'dark' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {t('theme_dark', 'Noite')}
            </button>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setSettings(s => ({ ...s, soundEnabled: !s.soundEnabled }))}
            className="p-2 rounded-lg bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:text-amber-300 transition-colors"
            title={settings.soundEnabled ? "Desativar efeitos sonoros de virar página" : "Ativar efeitos sonoros"}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Mobile Menu Buttons */}
          <div className="flex lg:hidden space-x-1">
            <button
              onClick={() => setCurrentView('reader')}
              className={`p-2 rounded-lg ${currentView === 'reader' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-300'}`}
              title={t('nav_book', 'O Livro')}
            >
              <BookOpen className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('news')}
              className={`p-2 rounded-lg ${currentView === 'news' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-300'}`}
              title={t('nav_news', 'Notícias & RSS')}
            >
              <Newspaper className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className={`p-2 rounded-lg ${currentView === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-300'}`}
              title={t('nav_admin', 'Área Admin')}
            >
              <Sliders className="w-5 h-5" />
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
