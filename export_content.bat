@echo off
REM neTelman Portfolio - Content Export Script
REM Быстрый скрипт для экспорта контента в различные форматы

echo.
echo ===================================================
echo  neTelman Portfolio - Content Manager
echo ===================================================
echo.

REM Проверяем наличие Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python не установлен!
    echo Пожалуйста, установите Python с https://www.python.org
    pause
    exit /b 1
)

echo ✅ Python найден

REM Запускаем скрипт
echo.
echo 📤 Экспортируем контент...
echo.

python content_manager.py

echo.
echo ===================================================
echo ✅ Готово!
echo ===================================================
echo.
echo 📄 Созданные файлы:
echo   - site-content.json (исходный JSON)
echo   - content_plaintext.txt (для ИИ)
echo   - content_markdown.md (для просмотра)
echo.
echo 💡 Откройте content_plaintext.txt для отправки ИИ
echo.
pause
