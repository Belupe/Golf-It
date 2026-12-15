#!/bin/sh
# Instala el servicio la primera vez (con sudo). Después, para actualizar, basta con despliegue/actualizar.sh
set -eu
cd "$(dirname "$0")/.."
install -d -o nach -g nach /home/nach/belucm-golfit-datos
install -m 644 despliegue/belucm-golfit.service /etc/systemd/system/belucm-golfit.service
systemctl daemon-reload
systemctl enable --now belucm-golfit
systemctl --no-pager status belucm-golfit | head -5
