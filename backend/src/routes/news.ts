import { Router } from "express";
import { getCache, loadFromCache } from "../services/cache";
import { forceUpdate, getUpdateStatus } from "../scheduler";
import { sources } from "../config/sources";

const router = Router();

// Получить все новости (с пагинацией и фильтрацией)
router.get("/", async (req, res) => {
  try {
    const { limit = "50", offset = "0", source } = req.query;
    
    let cache = getCache();
    
    if (!cache) {
      cache = loadFromCache();
    }
    
    if (!cache) {
      return res.status(503).json({ 
        error: "Данные ещё не загружены. Попробуйте через минуту." 
      });
    }
    
    let clusters = cache.clusters;
    
    // Фильтрация по источнику
    if (source && typeof source === "string") {
      clusters = clusters.filter(cluster => 
        cluster.sources.some(s => s.source === source)
      );
    }
    
    // Пагинация
    const limitNum = Math.min(parseInt(limit as string) || 50, 200);
    const offsetNum = parseInt(offset as string) || 0;
    
    const paginatedClusters = clusters.slice(offsetNum, offsetNum + limitNum);
    
    res.json({
      ...cache,
      clusters: paginatedClusters,
      totalClusters: clusters.length,
      hasMore: offsetNum + limitNum < clusters.length,
      limit: limitNum,
      offset: offsetNum
    });
    
  } catch (error) {
    console.error("Ошибка получения новостей:", error);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  }
});

// Получить один кластер по ID
router.get("/cluster/:id", (req, res) => {
  const cache = getCache() || loadFromCache();
  
  if (!cache) {
    return res.status(503).json({ error: "Данные не загружены" });
  }
  
  const cluster = cache.clusters.find(c => c.id === req.params.id);
  
  if (!cluster) {
    return res.status(404).json({ error: "Кластер не найден" });
  }
  
  res.json(cluster);
});

// Принудительное обновление (с защитой)
router.post("/refresh", async (req, res) => {
  const { secret } = req.query;
  
  if (secret !== process.env.REFRESH_SECRET && process.env.REFRESH_SECRET) {
    return res.status(403).json({ error: "Доступ запрещён" });
  }
  
  try {
    const result = await forceUpdate();
    res.json({ 
      success: true, 
      message: "Данные обновлены",
      totalClusters: result.totalClusters,
      totalSources: result.totalSources
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Ошибка обновления" 
    });
  }
});

// Статус обновления
router.get("/status", (req, res) => {
  const cache = getCache();
  const status = getUpdateStatus();
  
  res.json({
    ...status,
    totalClusters: cache?.totalClusters || 0,
    totalSources: cache?.totalSources || 0,
    lastUpdated: cache?.lastUpdated || null
  });
});

// Список источников
router.get("/sources", (req, res) => {
  const sourceList = sources.map(s => ({
    id: s.id,
    name: s.name,
    color: s.color,
    enabled: s.enabled
  }));
  
  res.json({ 
    sources: sourceList,
    total: sourceList.length 
  });
});

// Поиск по новостям
router.get("/search", (req, res) => {
  const { q } = req.query;
  const cache = getCache() || loadFromCache();
  
  if (!cache) {
    return res.status(503).json({ error: "Данные не загружены" });
  }
  
  if (!q || typeof q !== "string") {
    return res.status(400).json({ error: "Параметр q обязателен" });
  }
  
  const query = q.toLowerCase();
  
  const results = cache.clusters.filter(cluster => {
    if (cluster.mainTitle.toLowerCase().includes(query)) return true;
    if (cluster.preview.toLowerCase().includes(query)) return true;
    return cluster.sources.some(s => 
      s.title.toLowerCase().includes(query)
    );
  });
  
  res.json({
    query: q,
    results,
    total: results.length
  });
});

export default router;
