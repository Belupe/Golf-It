# Despliegue

El juego corre **directamente con Node.js** (sin Docker) como un servicio systemd en el servidor `ubuntu-sv1` (192.168.8.214), y sale a internet como **https://golfit.belucm.me** por el túnel de Cloudflare `ubuntu-SR`. Un solo proceso sirve la web y la API en el mismo dominio.

| Qué | Dónde |
|---|---|
| Código | `/home/nach/belucm-golfit` (este repositorio) |
| Base de datos | `/home/nach/belucm-golfit-datos/hoyo2000.sqlite` (lo único que hay que copiar) |
| Servicio | `belucm-golfit.service` (`despliegue/belucm-golfit.service`), puerto **8470** |
| Salud | `curl http://127.0.0.1:8470/healthz` |
| Registros | `journalctl -u belucm-golfit -f` |

## Actualizar

En el servidor:

```
cd /home/nach/belucm-golfit
sh despliegue/actualizar.sh          # la rama en la que está
sh despliegue/actualizar.sh main     # o una rama concreta
```

Baja lo último, instala dependencias, pasa las comprobaciones (si fallan, **no** reinicia y sigue la versión anterior), construye la web y reinicia el servicio.

## Instalar desde cero

Necesita Node.js 22.13 o más nuevo (usa `node:sqlite`, que viene con Node).

```
git clone https://github.com/Belupe/golf-it-.git /home/nach/belucm-golfit
cd /home/nach/belucm-golfit
npm ci && node herramientas/construir.mjs
sudo sh despliegue/instalar.sh
```

Después, en Cloudflare Tunnel (`ubuntu-SR`): `golfit.belucm.me` → `http://192.168.8.214:8470`. Los WebSocket pasan sin configurar nada y la IP real de cada jugador llega en `CF-Connecting-IP`.

## Copias de seguridad

SQLite en modo WAL. Para copiarla en caliente:

```
node -e "new (require('node:sqlite').DatabaseSync)('/home/nach/belucm-golfit-datos/hoyo2000.sqlite').exec(\"VACUUM INTO '/home/nach/belucm-golfit-datos/copia.sqlite'\")"
```

## Datos de la versión anterior (Cloudflare)

Las cuentas, el ranking y los hoyos de la comunidad de `hoyo2000.pages.dev` están en Durable Objects de la cuenta de Cloudflare del autor original, así que este servidor empieza con la base de datos vacía. Las partidas guardadas en el navegador (`localStorage`) van ligadas al dominio: en `golfit.belucm.me` cada jugador empieza de cero, salvo que el autor original exporte las cuentas y se importen en `hoyo2000.sqlite` (las tablas tienen las mismas columnas).
