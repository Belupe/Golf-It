# Despliegue

El juego corre **directamente con Node.js** como un servicio systemd en el servidor `ubuntu-sv1` (192.168.8.214), y sale a internet como **https://golfit.belucm.me** por el túnel de Cloudflare `ubuntu-SR`. Un solo proceso sirve la web y la API en el mismo dominio.

| Qué | Dónde |
|---|---|
| Código | `/home/nach/belucm-golfit` (este repositorio) |
| Base de datos | `/home/nach/belucm-golfit-datos/hoyo2000.sqlite` (lo único que hay que copiar) |
| Servicio | `belucm-golfit.service` (`despliegue/belucm-golfit.service`), puerto **8470** |
| Actualización automática | `belucm-golfit-sync.timer` (cada minuto, desde `main`) |
| Salud | `curl http://127.0.0.1:8470/healthz` |
| Registros | `journalctl -u belucm-golfit -f` |

## Actualizar

**Se actualiza solo.** Lo que se publica es siempre la rama `main`. El temporizador `belucm-golfit-sync.timer` mira GitHub cada minuto y, si `main` ha cambiado:

1. baja los cambios (las dependencias solo se reinstalan si han cambiado);
2. pasa las comprobaciones (`comprobar.js` y `probar-servidor.mjs`); si fallan, vuelve a la versión anterior, el juego sigue funcionando y esa versión no se reintenta;
3. construye la web y reinicia el servicio.

Así que para publicar un cambio basta con aceptarlo en `main`: en un minuto está en golfit.belucm.me.

Para ver lo que ha hecho: `journalctl -u belucm-golfit-sync -n 30`. Para forzarlo a mano: `sudo sh despliegue/actualizar.sh --forzar`.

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
