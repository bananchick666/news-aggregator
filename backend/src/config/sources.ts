export interface SourceConfig {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  color: string;
  logo?: string;
}

export const sources: SourceConfig[] = [
  {
    id: "habr",
    name: "Habr",
    url: "https://habr.com/ru/rss/flows/develop/all/?fl=ru",
    enabled: true,
    color: "#65A3BE"
  },
  {
    id: "tproger",
    name: "Tproger",
    url: "https://tproger.ru/feed/",
    enabled: true,
    color: "#E74C3C"
  },
  {
    id: "devby",
    name: "Dev.by",
    url: "https://dev.by/rss",
    enabled: true,
    color: "#FF6B00"
  },
  {
    id: "opennet",
    name: "OpenNet",
    url: "https://www.opennet.ru/opennews/opennews_all.rss",
    enabled: true,
    color: "#2E8B57"
  },
  {
    id: "xakep",
    name: "Xakep.ru",
    url: "https://xakep.ru/feed/",
    enabled: true,
    color: "#CC0000"
  },
  {
    id: "itweek",
    name: "IT Week",
    url: "https://www.itweek.ru/rss/rss.xml",
    enabled: true,
    color: "#0066CC"
  },
  {
    id: "cnews",
    name: "CNews",
    url: "https://www.cnews.ru/inc/rss/news.xml",
    enabled: true,
    color: "#1A4D80"
  },
  {
    id: "3dnews-tech",
    name: "3DNews Tech",
    url: "https://3dnews.ru/software-news/rss",
    enabled: true,
    color: "#E6202B"
  },
  {
    id: "servernews",
    name: "ServerNews",
    url: "https://www.servernews.ru/rss/",
    enabled: true,
    color: "#34495E"
  },
  {
    id: "nplus1-tech",
    name: "N+1 Технологии",
    url: "https://nplus1.ru/rss/technology",
    enabled: true,
    color: "#FF5A5F"
  },
  {
    id: "ghacks",
    name: "gHacks (EN)",
    url: "https://www.ghacks.net/feed/",
    enabled: true,
    color: "#FF8C00"
  },
  {
    id: "techcrunch",
    name: "TechCrunch (EN)",
    url: "https://techcrunch.com/feed/",
    enabled: true,
    color: "#00A562"
  },
  {
    id: "thenextweb",
    name: "TNW (EN)",
    url: "https://thenextweb.com/feed",
    enabled: true,
    color: "#FF3C1F"
  },
  {
    id: "wired",
    name: "Wired (EN)",
    url: "https://www.wired.com/feed/category/security/latest/rss",
    enabled: true,
    color: "#000000"
  },
  {
    id: "arstechnica",
    name: "Ars Technica (EN)",
    url: "https://feeds.arstechnica.com/arstechnica/technology-lab",
    enabled: true,
    color: "#FF4E00"
  }
];
