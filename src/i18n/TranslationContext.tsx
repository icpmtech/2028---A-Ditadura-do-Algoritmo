import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Chapter, NewsItem } from '../types';

export type SupportedLanguage = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'it';

export const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; label: string; apiName: string }> = [
  { code: 'pt', label: 'PT', apiName: 'Portuguese (Portugal)' },
  { code: 'en', label: 'EN', apiName: 'English' },
  { code: 'es', label: 'ES', apiName: 'Spanish' },
  { code: 'fr', label: 'FR', apiName: 'French' },
  { code: 'de', label: 'DE', apiName: 'German' },
  { code: 'it', label: 'IT', apiName: 'Italian' },
];

export const BASE_UI_STRINGS: Record<string, string> = {
  book_title: '2028 - A Ditadura do Algoritmo',
  nav_subtitle: 'Dr. Pedro Martins • Livro Interativo',
  nav_book: 'O Livro',
  nav_news: 'Notícias & RSS',
  nav_quiz: 'Simulador de Dependência',
  nav_admin: 'Área Admin',
  theme_paper: 'Papel',
  theme_sepia: 'Sépia',
  theme_dark: 'Noite',
  cover_investigative: 'Obra Investigativa',
  cover_subtitle_book: 'Como as Redes Sociais e a Inteligência Artificial Controlam o Pensamento Humano',
  cover_edition: 'Edição Especial Interativa • 2028',
  cover_badge: 'Investigação em Tempo Real & Livro Digital',
  cover_headline_1: 'A tua atenção não está à venda.',
  cover_headline_2: 'Já foi vendida.',
  cover_desc:
    'Bem-vindo ao livro interativo que expõe os mecanismos ocultos do capitalismo de vigilância, das câmaras de eco polarizadoras e dos sistemas de dopamina que moldam a nossa democracia e saúde mental. Lê os capítulos, acompanha as notícias em tempo real e descobre o teu perfil algorítmico.',
  cover_cta_read: 'Começar a Ler o Livro',
  cover_cta_news: 'Explorar Feed de Notícias & RSS',
  cover_cta_quiz: 'Testar Dependência Algorítmica',
  cover_stat_chapters: 'Capítulos',
  cover_stat_chapters_sub: 'Análise aprofundada',
  cover_stat_feed: '24/7 Feed',
  cover_stat_feed_sub: 'Notícias e factos reais',
  cover_stat_readers_sub: 'Leitores ativos',
  cover_toc_title: 'Índice da Obra',
  cover_toc_sub: 'Clica num capítulo para iniciar a leitura imediata',
  cover_toc_badge: 'Leitura Interativa',
  cover_chapter_label: 'Capítulo',
  cover_read_chapter: 'Ler capítulo',
  cover_facts_count: 'Factos chave',
  reader_toc: 'Índice',
  reader_of: 'de',
  reader_by: 'Por',
  reader_share: 'Partilhar',
  reader_copied: 'Copiado!',
  reader_facts: 'Factos Investigativos Relevantes',
  reader_takeaways: 'Conclusões Principais',
  reader_prev: 'Anterior',
  reader_next: 'Seguinte',
  reader_quiz_btn: 'Fazer Teste de Dependência',
  reader_comments_title: 'Debate & Reflexões dos Leitores',
  reader_comments_prompt: 'Partilhe a sua reflexão sobre este capítulo',
  reader_comments_name_ph: 'O seu nome ou pseudónimo',
  reader_comments_text_ph: 'Escreva o seu comentário ou perspetiva crítica...',
  reader_comments_submit: 'Publicar Reflexão',
  reader_comments_empty: 'Ainda não existem comentários neste capítulo. Seja o primeiro a refletir!',
  news_badge: 'Caderno de Atualidades RSS • Imagens & Vídeos',
  news_title: 'Radar de Notícias — 2028 - A Ditadura do Algoritmo',
  news_sub: 'Notícias RSS reais com fotografias e vídeo-reportagens apresentadas como páginas do livro.',
  news_daily_badge: 'Leitura Automática Diária (24h)',
  news_last_sync: 'Última leitura:',
  news_awaiting_sync: 'A aguardar primeira leitura',
  news_active_feeds: 'fontes RSS ativas',
  news_ai_badge: 'Traduzido com Gemini Lite',
  news_view_book: 'Página do Livro',
  news_view_grid: 'Grelha RSS',
  news_sync_now: 'Sincronizar RSS Agora',
  news_syncing: 'A Ler Feeds RSS...',
  news_add_btn: 'Adicionar Notícia RSS',
  news_search_ph: 'Pesquisar notícias e vídeos...',
  news_empty_title: 'Nenhuma notícia encontrada com os filtros selecionados.',
  news_empty_sub: 'Tente pesquisar por outro termo ou categoria.',
  news_running_header: '2028 - A Ditadura do Algoritmo • Caderno RSS',
  news_page_label: 'Página',
  news_note_author: 'Nota Editorial do Autor — Dr. Pedro Martins',
  news_alert_index: 'Índice de Alerta:',
  news_open_source: 'Consultar Despacho Original',
  news_plate: 'Prancha Ilustrativa RSS',
  news_back_photo: 'Voltar à Fotografia RSS',
  news_watch_video: 'Ver Vídeo',
  news_video_available: 'Vídeo RSS Disponível',
  news_open_video: 'Abrir Vídeo',
  news_prev_page: 'Página Anterior',
  news_next_page: 'Próxima Página',
  news_critical_analysis: 'Análise Crítica',
  news_read_page: 'Ler Página',
  cat_Todos: 'Todos',
  cat_Vigilância: 'Vigilância',
  'cat_Câmaras de Eco': 'Câmaras de Eco',
  cat_Dopamina: 'Dopamina',
  cat_Regulação: 'Regulação',
  cat_Deepfakes: 'Deepfakes',
  quiz_header: 'Simulador de Dependência • Pergunta',
  quiz_q1: 'Com que frequência desbloqueia o seu smartphone por dia sem motivo consciente?',
  quiz_q1_o1: 'Raramente (menos de 10 vezes)',
  quiz_q1_o2: 'Algumas vezes (entre 10 e 40 vezes)',
  quiz_q1_o3: 'Constantemente (mais de 60 vezes por dia)',
  quiz_q2: 'Quando vê uma notícia indignante ou chocante nas redes sociais, qual é a sua reação imediata?',
  quiz_q2_o1: 'Verifico a veracidade noutras fontes antes de reagir',
  quiz_q2_o2: 'Sinto irritação mas evito comentar',
  quiz_q2_o3: 'Partilho ou comento de imediato para manifestar revolta',
  quiz_q3: 'Tem notificações ativas (som/vibração) para todas as aplicações de mensagens e redes sociais?',
  quiz_q3_o1: 'Não, desativei quase todas para manter a paz mental',
  quiz_q3_o2: 'Apenas para mensagens diretas de amigos',
  quiz_q3_o3: 'Sim, para tudo — não quero perder nenhuma novidade',
  quiz_q4: 'Como se sente quando passa 24 horas sem aceder a nenhuma rede social?',
  quiz_q4_o1: 'Calmo, produtivo e liberto',
  quiz_q4_o2: 'Um pouco curioso ou entediado ao fim do dia',
  quiz_q4_o3: 'Ansioso, com medo de estar a perder algo importante (FOMO)',
  quiz_q5: 'Costuma ler os termos de privacidade ou restringe o rastreio de dados nas aplicações?',
  quiz_q5_o1: 'Sempre que possível recuso cookies de rastreio e uso VPN',
  quiz_q5_o2: 'De vez em quando ajusto definições básicas',
  quiz_q5_o3: 'Aceito sempre tudo rapidamente para avançar',
  quiz_done: 'Diagnóstico Concluído',
  quiz_profile: 'O Teu Perfil Algorítmico',
  quiz_rec_title: 'Recomendações de Desobediência',
  quiz_restart: 'Refazer Teste',
  quiz_close: 'Fechar Simulador',
  quiz_d1_title: 'Resistente Digital (Soberano)',
  quiz_d1_desc: 'Parabéns! Mantém o controlo consciente sobre a tua atenção. Consegues impor limites claros e resistir aos ganchos dopaminérgicos do algoritmo.',
  quiz_d1_r1: 'Continue a apoiar ferramentas de código aberto e encriptação.',
  quiz_d1_r2: 'Partilhe a sua experiência com amigos e familiares vulneráveis.',
  quiz_d2_title: 'Cidadão em Risco de Dependência Moderada',
  quiz_d2_desc: 'O algoritmo já conquistou fatias importantes do teu tempo livre. Sentes picos de ansiedade quando o telemóvel não está por perto e és frequentemente fisgado por títulos sensacionalistas.',
  quiz_d2_r1: 'Desative todas as notificações não essenciais nas próximas 48 horas.',
  quiz_d2_r2: 'Experimente colocar o ecrã do telemóvel a preto e branco para reduzir o estímulo visual.',
  quiz_d3_title: 'Prisioneiro do Feed (Dependência Crítica)',
  quiz_d3_desc: 'Alerta máximo! A tua atenção está a ser totalmente monetizada por corporações. O teu córtex pré-frontal está refém de ciclos de dopamina e as câmaras de eco moldam a tua visão do mundo.',
  quiz_d3_r1: 'Faça um jejum digital total de 3 dias no próximo fim de semana.',
  quiz_d3_r2: 'Elimine aplicações de scroll infinito do ecrã principal do smartphone.',
  quiz_d3_r3: 'Leia o capítulo 4 deste livro e inicie a desobediência algorítmica hoje.',
  footer_author: 'Autor: Dr. Pedro Martins • Investigação Aberta',
  footer_desc: 'Dedicado à soberania digital, à liberdade de pensamento e à verdade democrática.',
  footer_copy: '© 2028 Dr. Pedro Martins — Coletivo de Investigação e Desobediência Algorítmica.',
};

interface TranslationContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  isTranslating: boolean;
  translationError: string | null;
  clearTranslationError: () => void;
  t: (key: string, fallback?: string) => string;
  getTranslatedChapter: (chapter: Chapter) => Chapter;
  getTranslatedNews: (items: NewsItem[]) => NewsItem[];
  translateAllNow: (chapters: Chapter[], news: NewsItem[], lang?: SupportedLanguage) => Promise<void>;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

const UI_CACHE_KEY = 'ditadura_ai_ui_cache_v1';
const CH_CACHE_KEY = 'ditadura_ai_ch_cache_v1';
const NEWS_CACHE_KEY = 'ditadura_ai_news_cache_v1';

export const TranslationProvider: React.FC<{
  children: React.ReactNode;
  chapters: Chapter[];
  news: NewsItem[];
}> = ({ children, chapters, news }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('ditadura_language') as SupportedLanguage | null;
    return saved && LANGUAGE_OPTIONS.some(o => o.code === saved) ? saved : 'pt';
  });

  const [uiCache, setUiCache] = useState<Record<string, Record<string, string>>>(() => {
    try {
      return JSON.parse(localStorage.getItem(UI_CACHE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [chapterCache, setChapterCache] = useState<Record<string, Record<string, Chapter>>>(() => {
    try {
      return JSON.parse(localStorage.getItem(CH_CACHE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [newsCache, setNewsCache] = useState<Record<string, Record<string, NewsItem>>>(() => {
    try {
      return JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('ditadura_language', language);
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(UI_CACHE_KEY, JSON.stringify(uiCache));
    } catch {
      // ignore storage quota errors
    }
  }, [uiCache]);

  useEffect(() => {
    try {
      localStorage.setItem(CH_CACHE_KEY, JSON.stringify(chapterCache));
    } catch {
      // ignore storage quota errors
    }
  }, [chapterCache]);

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(newsCache));
    } catch {
      // ignore storage quota errors
    }
  }, [newsCache]);

  const translateAllNow = useCallback(
    async (targetChapters: Chapter[], targetNews: NewsItem[], explicitLang?: SupportedLanguage) => {
      const lang = explicitLang || language;
      if (lang === 'pt') return;

      const langMeta = LANGUAGE_OPTIONS.find(l => l.code === lang);
      const targetLanguage = langMeta ? langMeta.apiName : 'English';

      setIsTranslating(true);
      setTranslationError(null);

      try {
        // 1. UI Strings
        const cachedUi = uiCache[lang] || {};
        if (Object.keys(cachedUi).length < Object.keys(BASE_UI_STRINGS).length) {
          const uiRes = await fetch('/api/translate/texts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texts: BASE_UI_STRINGS, targetLanguage }),
          });
          const uiData = await uiRes.json();
          if (!uiRes.ok) {
            throw new Error(uiData.error || 'Erro ao traduzir interface.');
          }
          setUiCache(prev => ({ ...prev, [lang]: uiData.translated }));
        }

        // 2. Chapters not yet cached for this language (or whose source content changed)
        const langChapters = chapterCache[lang] || {};
        const chaptersToTranslate = targetChapters.filter(ch => {
          const cached = langChapters[ch.id];
          return !cached || (cached as Chapter & { _srcLen?: number })._srcLen !== ch.content.length;
        });

        if (chaptersToTranslate.length > 0) {
          const updatedLangChapters = { ...langChapters };
          for (const ch of chaptersToTranslate) {
            const chRes = await fetch('/api/translate/chapter', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ chapter: ch, targetLanguage }),
            });
            const chData = await chRes.json();
            if (!chRes.ok) {
              throw new Error(chData.error || `Erro ao traduzir capítulo "${ch.title}".`);
            }
            updatedLangChapters[ch.id] = {
              ...chData.chapter,
              _srcLen: ch.content.length,
            };
          }
          setChapterCache(prev => ({ ...prev, [lang]: updatedLangChapters }));
        }

        // 3. News items not yet cached for this language
        const langNews = newsCache[lang] || {};
        const newsToTranslate = targetNews.filter(n => !langNews[n.id]);
        if (newsToTranslate.length > 0) {
          const updatedLangNews = { ...langNews };
          for (let i = 0; i < newsToTranslate.length; i += 10) {
            const chunk = newsToTranslate.slice(i, i + 10);
            const nRes = await fetch('/api/translate/news', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ news: chunk, targetLanguage }),
            });
            const nData = await nRes.json();
            if (!nRes.ok) {
              throw new Error(nData.error || 'Erro ao traduzir notícias RSS.');
            }
            for (const item of nData.news as NewsItem[]) {
              updatedLangNews[item.id] = item;
            }
          }
          setNewsCache(prev => ({ ...prev, [lang]: updatedLangNews }));
        }
      } catch (err) {
        setTranslationError(
          err instanceof Error ? err.message : 'Erro ao traduzir com Gemini Flash-Lite.'
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [language, uiCache, chapterCache, newsCache]
  );

  const setLanguage = useCallback(
    (newLang: SupportedLanguage) => {
      setLanguageState(newLang);
      if (newLang !== 'pt') {
        void translateAllNow(chapters, news, newLang);
      } else {
        setTranslationError(null);
      }
    },
    [chapters, news, translateAllNow]
  );

  // When new RSS news arrive while a non-PT language is active, translate the new items automatically
  useEffect(() => {
    if (language === 'pt') return;
    const langNews = newsCache[language] || {};
    const missing = news.some(n => !langNews[n.id]);
    if (missing && !isTranslating) {
      void translateAllNow(chapters, news, language);
    }
  }, [news, language, newsCache, chapters, isTranslating, translateAllNow]);

  const t = useCallback(
    (key: string, fallback?: string) => {
      if (language === 'pt') {
        return fallback ?? BASE_UI_STRINGS[key] ?? key;
      }
      return uiCache[language]?.[key] ?? fallback ?? BASE_UI_STRINGS[key] ?? key;
    },
    [language, uiCache]
  );

  const getTranslatedChapter = useCallback(
    (chapter: Chapter) => {
      if (language === 'pt') return chapter;
      return chapterCache[language]?.[chapter.id] || chapter;
    },
    [language, chapterCache]
  );

  const getTranslatedNews = useCallback(
    (items: NewsItem[]) => {
      if (language === 'pt') return items;
      const map = newsCache[language] || {};
      return items.map(item => map[item.id] || item);
    },
    [language, newsCache]
  );

  return (
    <TranslationContext.Provider
      value={{
        language,
        setLanguage,
        isTranslating,
        translationError,
        clearTranslationError: () => setTranslationError(null),
        t,
        getTranslatedChapter,
        getTranslatedNews,
        translateAllNow,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  return ctx;
}
