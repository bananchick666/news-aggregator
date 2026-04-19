import cron from "node-cron";
import { parseAllSources } from "./services/parser";
import { clusterNews } from "./services/deduplicator";
import { saveToCache, loadFromCache, getCache } from "./services/cache";
import { sources } from "./config/sources";
import { NewsResponse } from "./types";

let isUpdating = false;

export async function updateNews(): Promise<NewsResponse> {
  if (isUpdating) {
    console.log("⏳ Обновление уже выполняется...");
    const cached = getCache();
    if (cached) return cached;
    throw new Error("Обновление в процессе");
  }
  
  isUpdating = true;
  console.log("\n🔄 Начало обновления новостей...");
  console.log(`📋 Источников: ${sources.filter(s => s.enabled).length}`);
  
  try {
    const rawNews = await parseAllSources();
    console.log(`📰 Всего сырых новостей: ${rawNews.length}`);
    
    const clusters = clusterNews(rawNews);
    console.log(`🔗 Сформировано кластеров: ${clusters.length}`);
    
    const response: NewsResponse = {
      clusters,
      lastUpdated: new Date().toISOString(),
      totalSources: sources.filter(s => s.enabled).length,
      totalClusters: clusters.length
    };
    
    saveToCache(response);
    
    console.log("✅ Обновление завершено\n");
    return response;
    
  } catch (error) {
    console.error("❌ Ошибка обновления:", error);
    throw error;
  } finally {
    isUpdating = false;
  }
}

export function initScheduler(): void {
  console.log("⏰ Инициализация планировщика...");
  
  const cached = loadFromCache();
  if (cached) {
    console.log(`📦 Загружен кэш от ${cached.lastUpdated}`);
  } else {
    console.log("📭 Кэш пуст, запускаем первое обновление...");
    updateNews().catch(console.error);
  }
  
  // Обновление каждые 30 минут
  cron.schedule("*/30 * * * *", () => {
    console.log("⏲️ Запуск по расписанию (каждые 30 минут)");
    updateNews().catch(console.error);
  });
  
  console.log("✅ Планировщик настроен");
}

export async function forceUpdate(): Promise<NewsResponse> {
  return updateNews();
}

export function getUpdateStatus() {
  return {
    isUpdating,
    lastUpdate: getCache()?.lastUpdated || null,
    nextUpdate: "через 30 минут"
  };
}
