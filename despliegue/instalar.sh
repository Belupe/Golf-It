#!/bin/sh
# Instala los servicios la primera vez (con sudo). Después se actualiza solo desde main (belucm-golfit-sync.timer).
set -eu
cd "$(dirname "$0")/.."
install -d -o nach -g nach /home/nach/belucm-golfit-datos
for f in belucm-golfit.service belucm-golfit-sync.service belucm-golfit-sync.timer; do install -m 644 "despliegue/$f" "/etc/systemd/system/$f"; done
systemctl daemon-reload
systemctl enable --now belucm-golfit belucm-golfit-sync.timer
systemctl --no-pager status belucm-golfit | head -5
