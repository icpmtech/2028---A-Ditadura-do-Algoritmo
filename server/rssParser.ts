import type { NewsItem } from '../src/types.ts';

export interface ParsedRssEntry {
  title: string;
  summary: string;
  url: string;
  date: string;
  imageUrl?: string;
  imageCaption?: string;
  videoUrl?: string;
  videoTitle?: string;
}

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&laquo;': '«',
  '&raquo;': '»',
  '&hellip;': '...',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&[a-zA-Z0-9#]+;/g, (entity) => ENTITY_MAP[entity] ?? entity);
}

export function stripHtmlTags(input: string): string {
  const decoded = decodeHtmlEntities(input);
  return decoded
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTagContent(block: string, tagNames: string[]): string {
  for (const tag of tagNames) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = block.match(regex);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]).trim();
    }
  }
  return '';
}

function getAttr(tagString: string, attrName: string): string {
  const regex = new RegExp(`${attrName}=["']([^"']+)["']`, 'i');
  const match = tagString.match(regex);
  return match?.[1] ? decodeHtmlEntities(match[1]).trim() : '';
}

function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractMediaFromBlock(block: string, rawDescription: string, linkUrl: string): {
  imageUrl?: string;
  videoUrl?: string;
} {
  let imageUrl: string | undefined;
  let videoUrl: string | undefined;

  // 1. Check YouTube Atom <yt:videoId>
  const ytIdMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
  if (ytIdMatch?.[1]) {
    const vid = ytIdMatch[1].trim();
    videoUrl = `https://www.youtube.com/watch?v=${vid}`;
    imageUrl = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
  }

  // 2. Check <media:thumbnail url="...">
  const mediaThumbMatches = block.match(/<media:thumbnail\b[^>]*>/gi) || [];
  for (const tag of mediaThumbMatches) {
    const url = getAttr(tag, 'url');
    if (url && isValidHttpUrl(url) && !imageUrl) {
      imageUrl = url;
    }
  }

  // 3. Check <media:content ...>
  const mediaContentMatches = block.match(/<media:content\b[^>]*>/gi) || [];
  for (const tag of mediaContentMatches) {
    const url = getAttr(tag, 'url');
    const medium = getAttr(tag, 'medium').toLowerCase();
    const type = getAttr(tag, 'type').toLowerCase();
    if (!url || !isValidHttpUrl(url)) continue;

    if (medium === 'video' || type.startsWith('video/') || /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
      if (!videoUrl) videoUrl = url;
    } else if (medium === 'image' || type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(url)) {
      if (!imageUrl) imageUrl = url;
    }
  }

  // 4. Check <enclosure ...>
  const enclosureMatches = block.match(/<enclosure\b[^>]*>/gi) || [];
  for (const tag of enclosureMatches) {
    const url = getAttr(tag, 'url');
    const type = getAttr(tag, 'type').toLowerCase();
    if (!url || !isValidHttpUrl(url)) continue;

    if (type.startsWith('video/') || /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
      if (!videoUrl) videoUrl = url;
    } else if (type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(url)) {
      if (!imageUrl) imageUrl = url;
    }
  }

  // 5. Check <media:player url="..."> or YouTube/Vimeo links in description/link
  if (!videoUrl) {
    const playerMatch = block.match(/<media:player\b[^>]*>/i);
    if (playerMatch) {
      const pUrl = getAttr(playerMatch[0], 'url');
      if (pUrl && isValidHttpUrl(pUrl)) videoUrl = pUrl;
    }
  }

  if (!videoUrl) {
    const ytOrVimeoRegex = /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=[\w-]+|youtu\.be\/[\w-]+|youtube\.com\/embed\/[\w-]+|vimeo\.com\/\d+)/i;
    const linkMatch = linkUrl.match(ytOrVimeoRegex) || rawDescription.match(ytOrVimeoRegex);
    if (linkMatch?.[0]) {
      videoUrl = linkMatch[0];
    }
  }

  // 6. Extract <img src="..."> from description / content:encoded
  if (!imageUrl && rawDescription) {
    const decodedDesc = decodeHtmlEntities(rawDescription);
    const imgMatch = decodedDesc.match(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i);
    if (imgMatch?.[1] && isValidHttpUrl(imgMatch[1])) {
      imageUrl = imgMatch[1];
    }
  }

  return { imageUrl, videoUrl };
}

function normalizeDate(rawDate: string): string {
  if (!rawDate) return new Date().toISOString().split('T')[0];
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return parsed.toISOString().split('T')[0];
}

export function parseRssXml(xml: string, limit = 8): ParsedRssEntry[] {
  const entries: ParsedRssEntry[] = [];

  // RSS 2.0 <item>...</item>
  const itemMatches = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  // Atom <entry>...</entry>
  const atomMatches = itemMatches.length === 0 ? (xml.match(/<entry\b[^>]*>[\s\S]*?<\/entry>/gi) || []) : [];
  const blocks = [...itemMatches, ...atomMatches].slice(0, limit);

  for (const block of blocks) {
    const rawTitle = getTagContent(block, ['title']);
    const title = stripHtmlTags(rawTitle);
    if (!title) continue;

    // Link: RSS <link>url</link> or Atom <link href="url" rel="alternate" />
    let link = getTagContent(block, ['link']);
    if (!link) {
      const atomLinkTags = block.match(/<link\b[^>]*>/gi) || [];
      const alternateTag = atomLinkTags.find(t => getAttr(t, 'rel') === 'alternate') || atomLinkTags[0];
      if (alternateTag) {
        link = getAttr(alternateTag, 'href');
      }
    }
    if (!isValidHttpUrl(link)) {
      link = '#';
    }

    const rawDesc =
      getTagContent(block, ['content:encoded', 'description', 'media:description', 'summary', 'content']) || '';
    const cleanSummary = stripHtmlTags(rawDesc);
    const summary = cleanSummary.length > 340
      ? cleanSummary.slice(0, 337).trimEnd() + '...'
      : cleanSummary || title;

    const rawDate = getTagContent(block, ['pubDate', 'published', 'updated', 'dc:date']);
    const date = normalizeDate(rawDate);

    const { imageUrl, videoUrl } = extractMediaFromBlock(block, rawDesc, link);

    entries.push({
      title,
      summary,
      url: link,
      date,
      imageUrl,
      imageCaption: imageUrl ? `Imagem extraída do feed RSS oficial` : undefined,
      videoUrl,
      videoTitle: videoUrl ? `Vídeo RSS: ${title}` : undefined,
    });
  }

  return entries;
}

export function classifyNewsCategory(title: string, summary: string): NewsItem['category'] {
  const text = `${title} ${summary}`.toLowerCase();
  if (/deepfake|synthetic|clon|voice|face swap|desinform|fake news|misinform/.test(text)) {
    return 'Deepfakes';
  }
  if (/regula|law|gdpr|rgpd|eu\b|european|antitrust|fine|multa|congress|senate|policy|court|ai act/.test(text)) {
    return 'Regulação';
  }
  if (/echo|polariz|filter bubble|bias|elect|câmara|algoritmo.*feed|radicaliz/.test(text)) {
    return 'Câmaras de Eco';
  }
  if (/dopamin|addict|teen|mental|attention|screen|scroll|vício|atenção|criança|school/.test(text)) {
    return 'Dopamina';
  }
  return 'Vigilância';
}

export function buildCriticalAnalysis(category: NewsItem['category'], source: string): string {
  switch (category) {
    case 'Regulação':
      return `Despacho sincronizado via ${source}: o confronto institucional entre democracia e poder algorítmico intensifica-se rumo a 2028.`;
    case 'Câmaras de Eco':
      return `Registo automático (${source}): evidencia como a personalização algorítmica fragmenta o debate público comum.`;
    case 'Dopamina':
      return `Alerta de saúde digital (${source}): mecanismos de recompensa variável continuam a disputar a atenção humana.`;
    case 'Deepfakes':
      return `Monitorização RSS (${source}): meios sintéticos desafiam a verificação factual e a confiança pública.`;
    case 'Vigilância':
    default:
      return `Análise RSS (${source}): a extração contínua de metadados reforça o capitalismo de vigilância.`;
  }
}
