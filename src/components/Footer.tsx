import React from 'react';
import { BookOpen } from 'lucide-react';
import { useTranslation } from '../i18n/TranslationContext';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#080a0f] border-t border-slate-800 text-slate-400 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif-book text-slate-200 font-bold tracking-wider">
              {t('book_title', '2028 - A Ditadura do Algoritmo')}
            </h4>
            <p className="text-xs text-slate-500 font-mono">
              {t('footer_author', 'Autor: Dr. Pedro Martins • Investigação Aberta')}
            </p>
          </div>
        </div>

        <div className="text-center md:text-right text-xs text-slate-500 space-y-1">
          <p>{t('footer_desc', 'Dedicado à soberania digital, à liberdade de pensamento e à verdade democrática.')}</p>
          <p>{t('footer_copy', '© 2028 Dr. Pedro Martins — Coletivo de Investigação e Desobediência Algorítmica.')}</p>
        </div>

      </div>
    </footer>
  );
};
