@echo off
echo ==================================
echo     ЗАПУСК СВОДКИ
echo ==================================

echo Переход в папку backend...
cd backend

echo Запуск сервера...
start /min cmd /k "npm run dev"

echo Ожидание 1 секунд...
timeout /t 1 /nobreak

echo Открытие браузера...
start http://localhost:5000

echo Готово!
pause