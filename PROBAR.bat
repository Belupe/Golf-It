@echo off
chcp 65001 >nul
rem Construye el juego y lo abre en el navegador para probarlo. NO cambia la web real.
cd /d "%~dp0"
call CONSTRUIR.bat /q
if errorlevel 1 exit /b 1
start "" "salida\hoyo2000.html"
