import Parser from "rss-parser";
import crypto from "crypto";
import { RawNewsItem } from "../types";
import { sources, SourceConfig } from "../config/sources";

const parser = new Parser({
  customFields: {
    item: [
      "media:content",
      "enclosure",
      "description",
      "content:encoded",
      "encoded",
      "full-text"
    ]
  },
  timeout: 15000,
  maxRedirects: 5
});

function generateId(seed: string): string {
  return crypto.createHash("md5").update(seed).digest("hex");
}

function stripHtml(html: string | undefined): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&\w+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractImage(item: any): string | undefined {
  if (item.enclosure?.url) {
    const type = item.enclosure.type || "";
    if (type.startsWith("image") || 
        item.enclosure.url.match(/\.(jpg|jpeg|png|webp|gif)/i)) {
      return item.enclosure.url;
    }
  }

  if (item["media:content"]) {
    const media = Array.isArray(item["media:content"]) 
      ? item["media:content"][0] 
      : item["media:content"];
    if (media.$?.url) return media.$.url;
    if (media.url) return media.url;
  }

  const content = item.content || item["content:encoded"] || item["full-text"] || "";
  const imgMatch = content.match(/<img[^>]+src=["']([^"'>]+)["']/i);
  if (imgMatch) return imgMatch[1];

  return undefined;
}

export async function parseSource(source: SourceConfig): Promise<RawNewsItem[]> {
  try {
    console.log(`📡 Парсинг ${source.name}...`);
    
    const feed = await parser.parseURL(source.url);
    
    const items = feed.items.slice(0, 40).map(item => {
      const title = item.title || "Без заголовка";
      const link = item.link || "";
      const pubDate = item.pubDate || item.isoDate || new Date().toISOString();
      const contentSnippet = stripHtml(
        item.contentSnippet || 
        item.content || 
        item["content:encoded"] || 
        item.description ||
        ""
      ).slice(0, 300);
      
      return {
        id: generateId(link || title + pubDate),
        title: stripHtml(title),
        link,
        pubDate,
        source: source.id,
        contentSnippet,
        imageUrl: extractImage(item)
      };
    });

    console.log(`✅ ${source.name}: получено ${items.length} новостей`);
    return items;
    
  } catch (error) {
    console.error(`❌ Ошибка парсинга ${source.name}:`, 
      error instanceof Error ? error.message : error);
    return [];
  }
}

export async function parseAllSources(): Promise<RawNewsItem[]> {
  const activeSources = sources.filter(s => s.enabled);
  const allNews: RawNewsItem[] = [];
  
  const batchSize = 3;
  for (let i = 0; i < activeSources.length; i += batchSize) {
    const batch = activeSources.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(source => parseSource(source))
    );
    allNews.push(...batchResults.flat());
  }
  
  return allNews;
}
