#!/bin/sh
# Actualiza Hoyo 2000 en el servidor con lo último de main: baja, comprueba, construye y reinicia.
# Uso: sh despliegue/actualizar.sh          (lo lanza también belucm-golfit-sync.timer cada minuto)
# Si algo falla, el servicio sigue funcionando con la versión anterior.
set -eu
cd "$(dirname "$0")/.."
RAMA=main
DUENO=nach
# git, npm y la construcción van como el dueño de la carpeta; el reinicio, como root
como() { if [ "$(id -un)" = "$DUENO" ]; then "$@"; else runuser -u "$DUENO" -- "$@"; fi; }
reiniciar() { if [ "$(id -u)" = 0 ]; then systemctl restart belucm-golfit; else sudo systemctl restart belucm-golfit; fi; }

como git fetch --quiet origin "$RAMA"
ANTES=$(como git rev-parse HEAD)
AHORA=$(como git rev-parse "origin/$RAMA")
if [ "$ANTES" = "$AHORA" ] && [ "${1:-}" != "--forzar" ]; then exit 0; fi
# si esta versión ya falló las comprobaciones, no se vuelve a intentar cada minuto
FALLO=/home/nach/belucm-golfit-datos/ultimo-fallo
if [ -f "$FALLO" ] && [ "$(cat "$FALLO")" = "$AHORA" ] && [ "${1:-}" != "--forzar" ]; then exit 0; fi
echo "→ $(como git log -1 --format='%h %s' "origin/$RAMA")"
LOCK_ANTES=$(cat package-lock.json servidor/package-lock.json 2>/dev/null | sha1sum)
como git checkout --quiet "$RAMA"
como git reset --quiet --hard "origin/$RAMA"
# las dependencias solo se reinstalan si han cambiado (así actualizar tarda unos segundos)
if [ "$LOCK_ANTES" != "$(cat package-lock.json servidor/package-lock.json | sha1sum)" ] || [ ! -d node_modules ] || [ ! -d servidor/node_modules ]; then
  echo "→ Instalando dependencias"
  como npm ci --no-audit --no-fund --loglevel=error
fi
echo "→ Comprobando"
if ! como node herramientas/comprobar.js || ! como node herramientas/probar-servidor.mjs; then
  echo "✘ Las comprobaciones han fallado: sigue funcionando la versión anterior"
  echo "$AHORA" > "$FALLO" 2>/dev/null || true
  como git reset --quiet --hard "$ANTES"
  exit 1
fi
echo "→ Construyendo la web"
como node herramientas/construir.mjs
reiniciar
sleep 2
curl -fsS "http://127.0.0.1:8470/healthz" >/dev/null && echo "✔ Hoyo 2000 actualizado a $(como git rev-parse --short HEAD)"
