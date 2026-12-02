import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import type { Chapter, NewsItem } from '../src/types.ts';

export const LITE_MODEL = 'gemini-3.1-flash-lite';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY não configurada. Verifique o painel Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

export interface TranslatedRssBatchItem {
  id: string;
  title: string;
  summary: string;
  aiAnalysis: string;
  imageCaption?: string;
  videoTitle?: string;
  category: NewsItem['category'];
}

const VALID_CATEGORIES: NewsItem['category'][] = [
  'Vigilância',
  'Câmaras de Eco',
  'Dopamina',
  'Regulação',
  'Deepfakes',
];

/**
 * Translates and enriches freshly fetched RSS items into Portuguese using gemini-3.1-flash-lite.
 */
export async function translateRssItemsToPortuguese(items: NewsItem[]): Promise<NewsItem[]> {
  if (items.length === 0) return items;

  const ai = getAiClient();
  const payload = items.map(it => ({
    id: it.id,
    title: it.title,
    summary: it.summary,
    source: it.source,
    hasImage: Boolean(it.imageUrl),
    hasVideo: Boolean(it.videoUrl),
  }));

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: LITE_MODEL,
      contents: `Traduz estes itens de notícias RSS para Português Europeu (pt-PT) natural e jornalístico, mantendo rigor factual. Para cada item, escreve também uma curta "aiAnalysis" (1 frase crítica para o livro "2028 - A Ditadura do Algoritmo" sobre impacto na atenção, privacidade ou democracia) e escolhe a melhor categoria entre: Vigilância, Câmaras de Eco, Dopamina, Regulação, Deepfakes.\n\nItens:\n${JSON.stringify(payload)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        systemInstruction:
          'És um tradutor editorial e analista de tecnologia para o livro "2028 - A Ditadura do Algoritmo" de Dr. Pedro Martins. Traduz sempre para Português claro e rigoroso e devolve apenas JSON válido.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              aiAnalysis: { type: Type.STRING },
              imageCaption: { type: Type.STRING },
              videoTitle: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ['id', 'title', 'summary', 'aiAnalysis', 'category'],
          },
        },
      },
    })
  );

  const rawText = (response.text ?? '[]').trim();
  const translatedList = JSON.parse(rawText) as TranslatedRssBatchItem[];
  const byId = new Map(translatedList.map(t => [t.id, t]));

  return items.map(item => {
    const tr = byId.get(item.id);
    if (!tr) return item;
    const category = VALID_CATEGORIES.includes(tr.category) ? tr.category : item.category;
    return {
      ...item,
      title: tr.title || item.title,
      summary: tr.summary || item.summary,
      aiAnalysis: tr.aiAnalysis || item.aiAnalysis,
      imageCaption: item.imageUrl ? tr.imageCaption || 'Imagem extraída do feed RSS oficial' : undefined,
      videoTitle: item.videoUrl ? tr.videoTitle || `Vídeo RSS: ${tr.title || item.title}` : undefined,
      category,
    };
  });
}

export async function translateTextsBatch(
  texts: Record<string, string>,
  targetLanguage: string
): Promise<Record<string, string>> {
  const entries = Object.entries(texts).filter(([, val]) => val && val.trim().length > 0);
  if (entries.length === 0) return texts;

  const ai = getAiClient();
  const keys = entries.map(([k]) => k);
  const inputList = entries.map(([key, text]) => ({ key, text }));

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: LITE_MODEL,
      contents: `Translate every "text" value into ${targetLanguage}. Preserve Markdown formatting (*italic*, **bold**, ### headings, > quotes, line breaks), numbers, and proper names ("2028 - A Ditadura do Algoritmo" can be translated naturally, keep "Dr. Pedro Martins"). Return an array of { key, text } matching all input keys.\n\nInput:\n${JSON.stringify(inputList)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        systemInstruction:
          'You are a literary and journalistic translator. Translate accurately into the requested target language while keeping JSON structure exact.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              key: { type: Type.STRING },
              text: { type: Type.STRING },
            },
            required: ['key', 'text'],
          },
        },
      },
    })
  );

  const rawText = (response.text ?? '[]').trim();
  const parsed = JSON.parse(rawText) as Array<{ key: string; text: string }>;
  const result: Record<string, string> = { ...texts };
  for (const item of parsed) {
    if (item.key && keys.includes(item.key) && typeof item.text === 'string') {
      result[item.key] = item.text;
    }
  }
  return result;
}

export async function translateChapterWithAi(
  chapter: Chapter,
  targetLanguage: string
): Promise<Chapter> {
  const ai = getAiClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: LITE_MODEL,
      contents: `Translate this entire book chapter into ${targetLanguage}. Preserve paragraph breaks (\\n\\n) and Markdown syntax in "content".\n\nChapter:\n${JSON.stringify({
        title: chapter.title,
        subtitle: chapter.subtitle,
        readTime: chapter.readTime,
        content: chapter.content,
        facts: chapter.facts,
        keyTakeaways: chapter.keyTakeaways,
        quotes: chapter.quotes,
      })}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        systemInstruction:
          'You are a literary translator translating an investigative book by Dr. Pedro Martins. Keep tone sharp, journalistic, and faithful.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            readTime: { type: Type.STRING },
            content: { type: Type.STRING },
            facts: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            quotes: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['title', 'subtitle', 'readTime', 'content', 'facts', 'keyTakeaways', 'quotes'],
        },
      },
    })
  );

  const rawText = (response.text ?? '{}').trim();
  const translated = JSON.parse(rawText) as {
    title: string;
    subtitle: string;
    readTime: string;
    content: string;
    facts: string[];
    keyTakeaways: string[];
    quotes: string[];
  };

  return {
    ...chapter,
    title: translated.title || chapter.title,
    subtitle: translated.subtitle || chapter.subtitle,
    readTime: translated.readTime || chapter.readTime,
    content: translated.content || chapter.content,
    facts: Array.isArray(translated.facts) && translated.facts.length > 0 ? translated.facts : chapter.facts,
    keyTakeaways:
      Array.isArray(translated.keyTakeaways) && translated.keyTakeaways.length > 0
        ? translated.keyTakeaways
        : chapter.keyTakeaways,
    quotes: Array.isArray(translated.quotes) && translated.quotes.length > 0 ? translated.quotes : chapter.quotes,
  };
}

export async function translateNewsListWithAi(
  newsItems: NewsItem[],
  targetLanguage: string
): Promise<NewsItem[]> {
  if (newsItems.length === 0) return newsItems;

  const ai = getAiClient();
  const payload = newsItems.map(n => ({
    id: n.id,
    title: n.title,
    summary: n.summary,
    aiAnalysis: n.aiAnalysis,
    imageCaption: n.imageCaption || '',
    videoTitle: n.videoTitle || '',
  }));

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: LITE_MODEL,
      contents: `Translate all news dispatches into ${targetLanguage}.\n\nItems:\n${JSON.stringify(payload)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        systemInstruction:
          'You are an investigative journalism translator. Translate cleanly and accurately into the requested language.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              aiAnalysis: { type: Type.STRING },
              imageCaption: { type: Type.STRING },
              videoTitle: { type: Type.STRING },
            },
            required: ['id', 'title', 'summary', 'aiAnalysis'],
          },
        },
      },
    })
  );

  const rawText = (response.text ?? '[]').trim();
  const translated = JSON.parse(rawText) as Array<{
    id: string;
    title: string;
    summary: string;
    aiAnalysis: string;
    imageCaption?: string;
    videoTitle?: string;
  }>;

  const byId = new Map(translated.map(t => [t.id, t]));
  return newsItems.map(item => {
    const tr = byId.get(item.id);
    if (!tr) return item;
    return {
      ...item,
      title: tr.title || item.title,
      summary: tr.summary || item.summary,
      aiAnalysis: tr.aiAnalysis || item.aiAnalysis,
      imageCaption: item.imageCaption ? tr.imageCaption || item.imageCaption : undefined,
      videoTitle: item.videoTitle ? tr.videoTitle || item.videoTitle : undefined,
    };
  });
}
