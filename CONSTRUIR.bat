@echo off
chcp 65001 >nul
rem Junta todos los archivos del juego en salida\hoyo2000.html
rem No hace falta instalar nada. NO publica nada en la web: solo crea un archivo en este ordenador.
cd /d "%~dp0"
if not exist salida mkdir salida
set "LISTA="
for /f "usebackq delims=" %%F in ("herramientas\orden.txt") do call :add "%%F"
copy /b /y %LISTA% "salida\hoyo2000.html" >nul
if errorlevel 1 (
  echo Algo ha fallado al juntar los archivos. Revisa herramientas\orden.txt
  pause
  exit /b 1
)
echo Hecho: salida\hoyo2000.html
if /i not "%~1"=="/q" pause
exit /b 0
:add
set "F=%~1"
set "F=%F:/=\%"
if defined LISTA (set "LISTA=%LISTA%+"%F%"") else (set "LISTA="%F%"")
exit /b 0
