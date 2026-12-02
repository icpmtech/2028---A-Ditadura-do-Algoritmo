import React from 'react';
import { BookOpen, Newspaper, Sparkles, ArrowRight, Clock, Flame } from 'lucide-react';
import { Chapter } from '../types';
import { useTranslation } from '../i18n/TranslationContext';

interface BookCoverProps {
  chapters: Chapter[];
  onOpenReader: (chapterId: string) => void;
  onOpenNews: () => void;
  onOpenQuiz: () => void;
  onOpenAdmin: () => void;
}

export const BookCover: React.FC<BookCoverProps> = ({
  chapters,
  onOpenReader,
  onOpenNews,
  onOpenQuiz,
}) => {
  const { t, getTranslatedChapter } = useTranslation();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#0b0e14] via-[#121622] to-[#0a0d14] text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Hero Section with Book 3D Illusion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Left: Book Visual Cover */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 sm:w-80 h-[480px] rounded-r-2xl rounded-l-md book-shadow bg-gradient-to-br from-zinc-900 via-neutral-950 to-black border-2 border-amber-600/40 p-8 flex flex-col justify-between transform perspective-1000 hover:rotate-y-2 transition-transform duration-500 group">
              {/* Spine effect */}
              <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-amber-900/60 via-amber-700/40 to-transparent rounded-l-md border-r border-amber-500/30"></div>
              
              {/* Top metadata */}
              <div className="text-center pl-4">
                <span className="text-xs uppercase tracking-[0.3em] font-mono text-amber-400/90 font-semibold">
                  {t('cover_investigative', 'Obra Investigativa')}
                </span>
                <div className="w-12 h-[1px] bg-amber-500/40 mx-auto my-3"></div>
              </div>

              {/* Main Title */}
              <div className="text-center pl-4 space-y-3">
                <div className="inline-block px-3 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300 font-mono text-xs tracking-[0.25em] font-bold">
                  2028
                </div>
                <h2 className="font-serif-book text-2xl sm:text-3xl font-bold tracking-wider text-amber-100 leading-tight uppercase">
                  {t('book_title', '2028 - A Ditadura do Algoritmo')}
                </h2>
                <p className="font-serif-book italic text-slate-300 text-sm sm:text-base">
                  {t('cover_subtitle_book', 'Como as Redes Sociais e a Inteligência Artificial Controlam o Pensamento Humano')}
                </p>
              </div>

              {/* Author & Seal */}
              <div className="text-center pl-4 pt-4 border-t border-amber-500/20">
                <p className="text-xs font-medium text-amber-200 uppercase tracking-widest">
                  Dr. Pedro Martins
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {t('cover_edition', 'Edição Especial Interativa • 2028')}
                </p>
              </div>

              {/* Glow overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-r-2xl"></div>
            </div>
          </div>

          {/* Right: Book Intro & Call to Action */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('cover_badge', 'Investigação em Tempo Real & Livro Digital')}</span>
            </div>

            <h2 className="font-serif-book text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-100 leading-tight">
              {t('cover_headline_1', 'A tua atenção não está à venda.')} <br />
              <span className="text-amber-400">{t('cover_headline_2', 'Já foi vendida.')}</span>
            </h2>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-light">
              {t('cover_desc')}
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={() => onOpenReader(chapters[0]?.id || 'ch-1')}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-medium shadow-lg shadow-amber-900/30 flex items-center space-x-2 transition-all transform hover:-translate-y-0.5"
              >
                <BookOpen className="w-5 h-5" />
                <span>{t('cover_cta_read', 'Começar a Ler o Livro')}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              <button
                onClick={onOpenNews}
                className="px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-medium flex items-center space-x-2 transition-all"
              >
                <Newspaper className="w-5 h-5 text-sky-400" />
                <span>{t('cover_cta_news', 'Explorar Feed de Notícias & RSS')}</span>
              </button>

              <button
                onClick={onOpenQuiz}
                className="px-6 py-3.5 rounded-xl bg-purple-950/50 hover:bg-purple-900/50 border border-purple-500/30 text-purple-200 font-medium flex items-center space-x-2 transition-all"
              >
                <Flame className="w-5 h-5 text-purple-400" />
                <span>{t('cover_cta_quiz', 'Testar Dependência Algorítmica')}</span>
              </button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800">
              <div>
                <p className="text-2xl font-bold font-serif-book text-amber-400">
                  {chapters.length} {t('cover_stat_chapters', 'Capítulos')}
                </p>
                <p className="text-xs text-slate-400">{t('cover_stat_chapters_sub', 'Análise aprofundada')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-serif-book text-sky-400">{t('cover_stat_feed', '24/7 Feed')}</p>
                <p className="text-xs text-slate-400">{t('cover_stat_feed_sub', 'Notícias e factos reais')}</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-serif-book text-emerald-400">14.2k</p>
                <p className="text-xs text-slate-400">{t('cover_stat_readers_sub', 'Leitores ativos')}</p>
              </div>
            </div>

          </div>

        </div>

        {/* Table of Contents Preview Section */}
        <div className="mt-16 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif-book text-2xl font-bold text-slate-100">{t('cover_toc_title', 'Índice da Obra')}</h3>
              <p className="text-sm text-slate-400">{t('cover_toc_sub', 'Clica num capítulo para iniciar a leitura imediata')}</p>
            </div>
            <span className="text-xs font-mono uppercase px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {t('cover_toc_badge', 'Leitura Interativa')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapters.map((rawCh) => {
              const ch = getTranslatedChapter(rawCh);
              return (
                <div
                  key={ch.id}
                  onClick={() => onOpenReader(ch.id)}
                  className="group p-5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                        {t('cover_chapter_label', 'Capítulo')} {ch.number}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 mr-1" />
                        {ch.readTime}
                      </span>
                    </div>
                    <h4 className="font-serif-book text-lg font-bold text-slate-200 group-hover:text-amber-300 transition-colors">
                      {ch.title}
                    </h4>
                    <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                      {ch.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between text-xs text-amber-400/80 font-medium">
                    <span>{ch.facts.length} {t('cover_facts_count', 'Factos chave')}</span>
                    <span className="flex items-center group-hover:translate-x-1 transition-transform">
                      {t('cover_read_chapter', 'Ler capítulo')} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
