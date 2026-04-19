import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import newsRouter from "./routes/news";
import { initScheduler } from "./scheduler";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173"],
  credentials: true
}));

app.use(express.json());
// Статические файлы
app.use(express.static('public'));

// Логирование запросов
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// API роуты
app.use("/api/news", newsRouter);

// Корневой эндпоинт
app.get("/", (req, res) => {
  res.json({
    name: "News Aggregator API",
    version: "1.0.0",
    description: "IT-новости из 15+ источников с дедупликацией",
    endpoints: {
      "/health": "GET - проверка работоспособности",
      "/api/news": "GET - получить новости",
      "/api/news/cluster/:id": "GET - получить кластер по ID",
      "/api/news/sources": "GET - список источников",
      "/api/news/search?q=": "GET - поиск по новостям",
      "/api/news/status": "GET - статус обновления",
      "/api/news/refresh": "POST - принудительное обновление"
    }
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 обработчик
app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log("═".repeat(50));
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`📡 Окружение: ${process.env.NODE_ENV || "development"}`);
  console.log("═".repeat(50));
  
  // Запускаем планировщик
  initScheduler();
});
