import { RawNewsItem, NewsCluster } from "../types";
import crypto from "crypto";

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[«»""''—–\-]/g, "")
    .replace(/\s+/g, " ")
    .replace(/[^\w\sа-яё]/gi, "")
    .trim();
}

function stringSimilarity(a: string, b: string): number {
  const normalizedA = normalizeText(a);
  const normalizedB = normalizeText(b);
  
  const maxLen = Math.max(normalizedA.length, normalizedB.length);
  if (maxLen === 0) return 1.0;
  
  const distance = levenshteinDistance(normalizedA, normalizedB);
  return 1 - distance / maxLen;
}

function extractKeywords(text: string): Set<string> {
  const normalized = normalizeText(text);
  const words = normalized.split(/\s+/);
  
  const stopWords = new Set([
    "в", "на", "с", "по", "к", "у", "о", "от", "до", "из", "за",
    "и", "а", "но", "или", "как", "что", "это", "так", "то", "же",
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to",
    "for", "of", "with", "by", "from", "as", "is", "was", "are"
  ]);
  
  return new Set(
    words.filter(word => 
      word.length > 2 && !stopWords.has(word)
    )
  );
}

function keywordSimilarity(a: string, b: string): number {
  const keywordsA = extractKeywords(a);
  const keywordsB = extractKeywords(b);
  
  if (keywordsA.size === 0 || keywordsB.size === 0) return 0;
  
  const intersection = new Set(
    [...keywordsA].filter(x => keywordsB.has(x))
  );
  
  const union = new Set([...keywordsA, ...keywordsB]);
  
  return intersection.size / union.size;
}

function combinedSimilarity(a: RawNewsItem, b: RawNewsItem): number {
  if (a.source === b.source) return 0;
  
  const titleSim = stringSimilarity(a.title, b.title);
  const keywordSim = keywordSimilarity(a.title, b.title);
  
  return titleSim * 0.7 + keywordSim * 0.3;
}

function generateClusterId(title: string): string {
  const normalized = normalizeText(title);
  const words = normalized.split(/\s+/).sort().slice(0, 5).join(" ");
  return crypto.createHash("md5").update(words).digest("hex");
}

function getSourceName(sourceId: string): string {
  const names: Record<string, string> = {
    "habr": "Habr",
    "tproger": "Tproger",
    "devby": "Dev.by",
    "opennet": "OpenNet",
    "xakep": "Xakep.ru",
    "itweek": "IT Week",
    "cnews": "CNews",
    "3dnews-tech": "3DNews Tech",
    "servernews": "ServerNews",
    "nplus1-tech": "N+1 Технологии",
    "ghacks": "gHacks",
    "techcrunch": "TechCrunch",
    "thenextweb": "TNW",
    "wired": "Wired",
    "arstechnica": "Ars Technica"
  };
  return names[sourceId] || sourceId;
}

export function clusterNews(news: RawNewsItem[]): NewsCluster[] {
  const clusters: Map<string, NewsCluster> = new Map();
  const used = new Set<string>();
  
  const sortedNews = [...news].sort((a, b) => 
    new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );
  
  for (const item of sortedNews) {
    if (used.has(item.id)) continue;
    
    let bestCluster: NewsCluster | null = null;
    let bestScore = 0;
    
    for (const cluster of clusters.values()) {
      for (const source of cluster.sources) {
        const similarity = combinedSimilarity(item, {
          ...source,
          source: source.source,
          id: "",
        } as RawNewsItem);
        
        if (similarity > bestScore) {
          bestScore = similarity;
          bestCluster = cluster;
        }
      }
    }
    
    const SIMILARITY_THRESHOLD = 0.55;
    
    if (bestCluster && bestScore >= SIMILARITY_THRESHOLD) {
      bestCluster.sources.push({
        source: item.source,
        sourceName: getSourceName(item.source),
        title: item.title,
        link: item.link,
        pubDate: item.pubDate
      });
      
      const itemDate = new Date(item.pubDate);
      const clusterDate = new Date(bestCluster.pubDate);
      if (itemDate < clusterDate) {
        bestCluster.pubDate = item.pubDate;
      }
      
      if (!bestCluster.preview && item.contentSnippet) {
        bestCluster.preview = item.contentSnippet;
      }
      
      if (!bestCluster.imageUrl && item.imageUrl) {
        bestCluster.imageUrl = item.imageUrl;
      }
      
    } else {
      const clusterId = generateClusterId(item.title);
      
      clusters.set(clusterId, {
        id: clusterId,
        mainTitle: item.title,
        sources: [{
          source: item.source,
          sourceName: getSourceName(item.source),
          title: item.title,
          link: item.link,
          pubDate: item.pubDate
        }],
        pubDate: item.pubDate,
        preview: item.contentSnippet || "",
        imageUrl: item.imageUrl
      });
    }
    
    used.add(item.id);
  }
  
  return Array.from(clusters.values())
    .sort((a, b) => 
      new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    );
}
