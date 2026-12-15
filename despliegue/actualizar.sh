#!/bin/sh
# Actualiza Hoyo 2000 en el servidor: baja lo último de la rama, comprueba, construye y reinicia.
# Uso (en el servidor, como el usuario dueño de la carpeta):  sh despliegue/actualizar.sh [rama]
# Si algo falla, el servicio sigue funcionando con la versión anterior.
set -eu
cd "$(dirname "$0")/.."
RAMA="${1:-$(git rev-parse --abbrev-ref HEAD)}"
echo "→ Bajando $RAMA"
git fetch --quiet origin "$RAMA"
git checkout --quiet "$RAMA"
git reset --quiet --hard "origin/$RAMA"
echo "→ Instalando dependencias"
npm ci --no-audit --no-fund --loglevel=error
echo "→ Comprobando"
node herramientas/comprobar.js
node herramientas/probar-servidor.mjs
echo "→ Construyendo la web"
node herramientas/construir.mjs
echo "→ Reiniciando el servicio"
sudo systemctl restart belucm-golfit
sleep 2
curl -fsS "http://127.0.0.1:${PORT:-8470}/healthz" && echo "" && echo "✔ Hoyo 2000 actualizado ($(git rev-parse --short HEAD))"
