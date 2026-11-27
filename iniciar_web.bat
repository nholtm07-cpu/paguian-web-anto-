@echo off
chcp 65001 >nul
title Educacion Digital - Servidor Local

echo ============================================================
echo   Educacion Digital - Plataforma de Recursos Educativos
echo   Recursos que incluyen, aprendizajes que transforman.
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] No se encontro Node.js instalado en este equipo.
  echo Descarga Node.js LTS desde: https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

echo.
echo Iniciando servidor en http://localhost:5173 ...
echo El navegador se abrira automaticamente en unos segundos.
echo (Presiona Ctrl + C para detener el servidor)
echo.

start "" "http://localhost:5173"
call npx vite --port 5173 --open
pause
