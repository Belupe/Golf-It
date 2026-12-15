# Arquitectura

Guía técnica para entender el código antes de tocarlo. Para saber qué hay en cada archivo, mira `QUE-HAY-EN-CADA-ARCHIVO.md`.

## Piezas

```
Navegador (un solo HTML)                       Cloudflare
┌──────────────────────────────┐              ┌─────────────────────────────────────┐
│ three.js r160 (global THREE) │   /api/*     │ Pages: hoyo2000.pages.dev           │
│ 00-generacion-hoyos.js       │ ───────────▶ │   web/functions/api → _router.js    │
│ 01…27 (una sola IIFE)        │   WebSocket  │ Worker: hoyo2000-mp (servidor/)     │
│ localStorage (partida)       │ ◀──────────▶ │   Room · Lobby · Community (SQLite) │
└──────────────────────────────┘              └─────────────────────────────────────┘
```

- **Sin framework ni bundler.** Es JavaScript normal. `herramientas/orden.txt` dice en qué orden se pegan los archivos.
- **`00-generacion-hoyos.js`** es global y no tiene estado. Exporta `G` (constantes: `G.TOTAL` = 2700 hoyos, mundos y campos), `THEMES`, `generateHole(n)`, `generateDaily()`, `generateCourse()` y `heightAtPoint()`. Es **determinista**: el mismo `n` da siempre el mismo hoyo. Si cambias cómo se genera, **cambias los hoyos que ya ha jugado todo el mundo**, con sus récords y estrellas. Hazlo solo a propósito.
- **`01`…`27`** forman una IIFE `(function(){ 'use strict'; … })();` partida en archivos. Todo comparte ámbito: una función declarada en `22-editor.js` se puede usar en `16-menu.js`. Gracias al *hoisting* de `function` el orden importa poco, pero las `const` y `let` sí tienen que estar declaradas antes de usarse al cargar (TDZ).
- **`API`** (en `01`) apunta a `location.origin + '/api'` en la web publicada y a `https://hoyo2000-mp.kiriill-escobero.workers.dev/api` al abrir el archivo local. Se puede forzar con `?api=URL`.

## Estado global (variables más usadas)

| Variable | Qué es |
|---|---|
| `save` | Partida del jugador. Se guarda con `persist()` en `localStorage['hoyo2000_v3']` y, si tiene cuenta, en el servidor. |
| `state` | `'menu'`, `'play'`, `'holed'`, `'result'`, `'spectate'` |
| `mode` | `'career'`, `'daily'`, `'match'` (local o robots), `'online'`, `'test'` (probar desde el editor), `'community'` |
| `course` | Hoyo cargado: `cells` (Map por casilla), `par`, `start`, `hole`, obstáculos… |
| `ball` | Bola: posición `x,y,z`, velocidad, `moving`. |
| `aim` | Apuntado: `angle`, `dragPower`, `dragging`. |
| `cam` | Cámara: `yaw`, `pitch`, `dist`, `mode`, `free`. |
| `strokes` | Golpes del hoyo actual. |
| `match` | Partida local: `players`, `holes`, `idx`, `special` (torneo o reto). |
| `net` | Multijugador: `ws`, `id`, `room`, `st` (estado de la sala), `send(obj)`. |
| `spec` | Ver jugar a otro jugador en línea. |

### Forma de `save` (lo importante)

```js
{
  name, coins, xp, level,
  holes: { "151": { st: 3, b: 4 } },        // estrellas y mejor marca por hoyo de la carrera
  owned: { hat: [...ids], face: [...], trail: [...], paint: [...] },
  eq:    { hat, face, trail, paint },       // lo que lleva puesto
  colors: { ball, trailA, trailB },
  set:   { sound, music, vol, sens, control, quality, ... },   // ajustes
  ms:    { ... },                           // misiones (contadores en ms.cnt)
  friends: [códigos], pid, ptoken, pcode,   // identidad social
  editor: [...], edDraft,                   // hoyos del editor
  savedAt                                   // marca de tiempo para sincronizar la cuenta
}
```

`normSave()` en `04-guardado.js` completa las partidas antiguas con los valores por defecto. **Si añades un campo nuevo, ponlo en `defaults`** para que las partidas que ya existen lo reciban.

## Funciones útiles

| Función | Para qué |
|---|---|
| `$('#id')`, `$$('.clase')` | `querySelector` y `querySelectorAll` |
| `toast(texto, ms)` | aviso corto |
| `modal(html, botones, sinCerrar, alCerrar)` | ventana. `botones = [{label, cls:'y'/'g'/'r'/'dark', fn, keep}]`. Con `keep:true` la ventana no se cierra al pulsar. |
| `closeModal()` | cierra la ventana |
| `banner(texto, sub, ms)` | rótulo grande en el centro |
| `esc(texto)` | escapa HTML. **Úsalo siempre** que metas en `innerHTML` texto de jugadores, como nombres o títulos. |
| `persist()` | guarda la partida |
| `addCoins(n)`, `addXP(n)` | da monedas o experiencia y actualiza la barra de arriba |
| `msEv('clave', n)` | avisa a las misiones de que ha pasado algo |
| `Snd.click()`, `Snd.coin()`… | sonidos |
| `openMenu()`, `loadHole(n)`, `startPlay(course, opts)`, `startMatch(jugadores, hoyos, especial)` | cambiar de pantalla o empezar a jugar |
| `careerHole(n)` | hoyo `n` de la carrera, con los arreglos manuales del servidor si los hay. Úsalo en lugar de `generateHole(n)`. |

En la consola del navegador, `window.HOYO2000` deja ver `save`, `estado()`, `loadHole(n)`, `startMatch(...)` y otras cosas para probar.

## Bucle y física

`frame()` (`13`) se ejecuta en cada fotograma: entrada → física (`physStep` en `11`, con paso fijo) → objetos que se mueven → cámara → render. `simulateShot()` reutiliza la física para la línea guía y para los robots, así que **un cambio en la física cambia también lo bien que juegan los robots**.

## Multijugador (WebSocket)

El cliente se conecta a `/api/ws?room=CODIGO`. Cada sala es un Durable Object `Room`. Mensajes `{t: ...}`:

| t | Sentido | Qué es |
|---|---|---|
| `hello` | cliente → sala | entra (nombre y aspecto de la bola) |
| `start` | anfitrión → sala | empieza la partida |
| `pos` | cliente → sala | posición de la bola |
| `aim` | cliente → sala | apuntado en vivo (para quien mira) |
| `shot` | cliente → sala | golpe |
| `holed` | cliente → sala | ha metido la bola |
| `react` | cliente → sala | reacción `{e: 0..3, to?}`; la ve toda la sala |
| `chat`, `again` | | chat y revancha |
| `welcome` | sala → cliente | tu `id` en la sala |
| `state` | sala → clientes | estado completo de la sala (jugadores, fase) |
| `begin`, `end`, `left`, `error` | sala → clientes | empieza un hoyo, acaba la partida, alguien se va, error |

## Servidor

Las direcciones que usa el juego para hablar con su propio servidor (salas, ranking, retos, cuentas) están en `servidor/src/index.js`. Están **dos veces**: en ese archivo y en `web/functions/api/_router.js`, que reenvía `hoyo2000.pages.dev/api/...` al mismo servidor. Si añades una, ponla en los dos sitios.

## Cosas que no hay que romper

- **Los `id` de los objetos** de `03-catalogo-cosmeticos.js`. Están guardados en las partidas (`owned`, `eq`). Si cambias un id, los jugadores pierden ese objeto. El nombre visible sí se puede cambiar.
- **Los exclusivos** (`ex: true`) solo se consiguen como premio (`EXCL_LEVEL`, `EXCL_SEASON`, `EXCL_ACH`). No pueden aparecer en la tienda.
- **El formato de archivo del editor** (`toBytes`/`fromBytes` en `22-editor.js`). Los hoyos de la comunidad ya están guardados con él. Si lo amplías, que siga leyendo los archivos antiguos.
- **El código de administrador.** En el código solo está su hash SHA-256 (`ADMIN_HASH`), y el servidor lo vuelve a comprobar. No se pone el código en claro en ningún sitio.
- **Las reglas de móvil del CSS** van al final de `estilos.css`. Si van antes, las pisan las reglas normales.
- **Las capas por encima del juego** (`#hud`) tienen `pointer-events: none`. Si añades botones dentro, ponles `pointer-events: auto`, o no se podrán pulsar.
- **Funcionar sin `localStorage`.** En el colegio el navegador no deja guardar, así que todo acceso a `localStorage` va dentro de `try/catch`.
- **El cortafuegos del colegio.** La web solo habla con su propio dominio (`/api`). No añadas peticiones a otras webs, librerías por CDN ni fuentes externas.
