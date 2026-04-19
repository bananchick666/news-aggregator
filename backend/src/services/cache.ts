import { NewsResponse } from "../types";
import fs from "fs";
import path from "path";

const CACHE_DIR = path.join(__dirname, "../../cache");
const CACHE_FILE = path.join(CACHE_DIR, "news-cache.json");

let memoryCache: NewsResponse | null = null;
let lastUpdate = 0;

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

export function saveToCache(data: NewsResponse): void {
  try {
    ensureCacheDir();
    fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
    memoryCache = data;
    lastUpdate = Date.now();
    console.log(`💾 Кэш сохранён: ${data.totalClusters} кластеров`);
  } catch (error) {
    console.error("Ошибка сохранения кэша:", error);
  }
}

export function loadFromCache(): NewsResponse | null {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const data = fs.readFileSync(CACHE_FILE, "utf-8");
      const parsed = JSON.parse(data);
      memoryCache = parsed;
      
      const stats = fs.statSync(CACHE_FILE);
      lastUpdate = stats.mtimeMs;
      
      console.log(`📦 Кэш загружен: ${parsed.totalClusters} кластеров`);
      return parsed;
    }
  } catch (error) {
    console.error("Ошибка загрузки кэша:", error);
  }
  return null;
}

export function getCache(): NewsResponse | null {
  return memoryCache;
}

export function getLastUpdateTime(): number {
  return lastUpdate;
}

export function clearCache(): void {
  memoryCache = null;
  lastUpdate = 0;
  if (fs.existsSync(CACHE_FILE)) {
    fs.unlinkSync(CACHE_FILE);
  }
}
