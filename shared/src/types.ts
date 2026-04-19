// Общие типы для всего проекта

export interface RawNewsItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  source: string;
  contentSnippet?: string;
  imageUrl?: string;
}

export interface NewsCluster {
  id: string;
  mainTitle: string;
  sources: {
    source: string;
    sourceName: string;
    title: string;
    link: string;
    pubDate: string;
  }[];
  pubDate: string;
  preview: string;
  imageUrl?: string;
  similarityScore?: number;
}

export interface NewsResponse {
  clusters: NewsCluster[];
  lastUpdated: string;
  totalSources: number;
  totalClusters: number;
}

export interface SourceInfo {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  logo?: string;
  color?: string;
}
