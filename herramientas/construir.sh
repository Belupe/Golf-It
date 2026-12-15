#!/bin/sh
# Mac / Linux: junta los archivos del juego en salida/hoyo2000.html (no publica nada)
cd "$(dirname "$0")/.." || exit 1
mkdir -p salida
tr -d '\r' < herramientas/orden.txt | grep -v '^$' | while read -r f; do cat "$f"; done > salida/hoyo2000.html
echo "Hecho: salida/hoyo2000.html"
