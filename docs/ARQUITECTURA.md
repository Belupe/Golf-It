# Arquitectura

Guía técnica para entender el código antes de tocarlo. Para saber qué hay en cada archivo, mira `QUE-HAY-EN-CADA-ARCHIVO.md`.

## Piezas

```
Navegador                                        Servidor propio (Node.js nativo) · golfit.belucm.me
┌──────────────────────────────┐   /  (web)    ┌──────────────────────────────────────────────┐
│ three.js r160 (global THREE) │ ◀──────────── │ estaticos.js  dist/ (br/gzip, caché)         │
│ 00-generacion-hoyos.js       │   /api/*      │ api.js → comunidad.js (SQLite)              │
│ 01…27 (una sola IIFE)        │ ────────────▶ │                                              │
│ localStorage (partida)       │   WebSocket   │ salas.js  Room · quick (en memoria)          │
└──────────────────────────────┘ ◀──────────▶  └──────────────────────────────────────────────┘
```

- **Sin framework ni bundler.** Es JavaScript normal. `herramientas/orden.txt` dice en qué orden se pegan los archivos.
- **`00-generacion-hoyos.js`** es global y no tiene estado. Exporta `G` (constantes: `G.TOTAL` = 2700 hoyos, mundos y campos), `THEMES`, `generateHole(n)`, `generateDaily()`, `generateCourse()` y `heightAtPoint()`. `00b-progresion-carrera.js` genera la carrera con una mecánica insignia por mundo, papeles de hoyo y selección determinista entre diseños candidatos; los retos diarios y los hoyos de comunidad mantienen el generador base. La versión de progresión queda en `course.progVersion`.
- **`01`…`27`** forman una IIFE `(function(){ 'use strict'; … })();` partida en archivos. Todo comparte ámbito: una función declarada en `22-editor.js` se puede usar en `16-menu.js`. Gracias al *hoisting* de `function` el orden importa poco, pero las `const` y `let` sí tienen que estar declaradas antes de usarse al cargar (TDZ).
- **`API`** (en `01`) apunta a `location.origin + '/api'` cuando el juego se sirve por http(s) (la web publicada o `npm run dev`) y a `https://golfit.belucm.me/api` al abrir el archivo suelto (`file://`). Se puede forzar con `?api=URL`.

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
  progressionVersion: 3,
  holes: { "151": { st: 3, s: 4 } },        // estrellas y mejor marca por hoyo de la carrera
  owned: { hat: [...ids], face: [...], trail: [...], paint: [...] },
  eq:    { hat, face, trail, paint },       // lo que lleva puesto
  colors: { ball, trailA, trailB },
  set:   { sound, music, vol, sens, control, quality, guide, vibration, reduceMotion, ... },
  ms:    { ... },                           // misiones (contadores en ms.cnt)
  friends: [códigos], pid, ptoken, pcode,   // identidad social
  editor: [...], edDraft,                   // hoyos del editor
  savedAt                                   // marca de tiempo para sincronizar la cuenta
}
```

Al migrar un guardado anterior, se conservan estrellas, monedas, desbloqueos y objetos; se eliminan únicamente las mejores puntuaciones de carrera incompatibles con los nuevos trazados.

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

El cliente se conecta a `/api/ws?room=CODIGO&prog=3`. Las salas viven en el servidor Node.js; la versión de progresión evita emparejar clientes que generarían hoyos distintos. Mensajes `{t: ...}`:

| t | Sentido | Qué es |
|---|---|---|
| `hello` | cliente → sala | entra (nombre y aspecto de la bola) |
| `start` | anfitrión → sala | empieza la partida |
| `pos` | cliente → sala | posición de la bola y su velocidad (`vx`, `vz`) |
| `aim` | cliente → sala | apuntado en vivo (para quien mira) |
| `shot` | cliente → sala | golpe |
| `holed` | cliente → sala | ha metido la bola |
| `react` | cliente → sala | reacción `{e: 0..3, to?}`; la ve toda la sala |
| `ping` / `pong` | cliente ↔ sala | latido cada 4 s: mide el ping, le dice a la sala que el jugador sigue ahí y sincroniza el reloj (el `pong` lleva la hora del servidor) |
| `st` | cliente → sala → todos (en el paquete `b`) | ping y FPS de cada jugador, para el marcador |
| `bump` | cliente → sala → un jugador | mi bola ha chocado con la de `to`: le llega `{id, vx, vz}` |
| `chat`, `again` | | chat y revancha |
| `welcome` | sala → cliente | tu `id`, `v` (versión web) y `prog` (progresión); si el protocolo de hoyos no coincide, se rechaza la conexión |
| `b` | sala → clientes | paquete con las últimas `pos` y `aim` de cada jugador, 20 veces por segundo (el juego ignora las suyas) |
| `state` | sala → clientes | estado completo de la sala (jugadores, fase) |
| `begin`, `end`, `left`, `error` | sala → clientes | empieza un hoyo, acaba la partida, alguien se va, error |

## Servidor

Todo lo del servidor está en `servidor/src/` (Node.js 22, sin frameworks; solo usa la librería `ws` para los WebSocket y `node:sqlite` para la base de datos):

- Las rutas de `/api/...` están en **un solo sitio**: `api.js`.
- Las salas viven en memoria (`salas.js`). Las posiciones y apuntados no se reenvían uno a uno: la sala los junta y manda un paquete `b` cada 50 ms con el último de cada jugador. Eso reduce mucho el trabajo del servidor (medido con `herramientas/prueba-carga.mjs`). Si el servidor se reinicia, las partidas en curso se cortan, pero no se pierde nada guardado.
- Cuentas, ranking, torneo, retos y hoyos de la comunidad van en SQLite (`comunidad.js`), en el archivo `$DATA_DIR/hoyo2000.sqlite` (en el servidor, `/home/nach/belucm-golfit-datos/`). **Haz copias de esa carpeta.**
- Detrás de Cloudflare o de un proxy, la IP del jugador (para los límites de peticiones) se lee de `CF-Connecting-IP` o `X-Forwarded-For`.
- `GET /healthz` dice si el servidor está vivo.

Variables de entorno: `PORT` (8080), `DATA_DIR` (carpeta de la base de datos), `STATIC_DIR` (la web construida, `dist/`).

Cómo se publica: **[DESPLIEGUE.md](DESPLIEGUE.md)**.

## Física: estabilidad y atajos

- **Paso fijo de 1/120 s y tiempo real.** La física avanza siempre al ritmo del reloj, aunque el dispositivo vaya a pocos FPS (hasta 32 pasos por fotograma). Antes, por debajo de 20 FPS todo iba a cámara lenta.
- **Subpasos.** Si la bola va muy rápida, cada paso se parte en trozos de como mucho 4 cm (`physStep`), para que no atraviese paredes ni esquinas.
- **Atajos.** Saltar por encima de un muro y caer en otra parte del recorrido vale. Solo es «fuera» caer fuera del campo.
- **Bordes de escalón.** Las casillas más altas de alrededor se tratan como cajas, así que en las esquinas la bola rebota en la dirección correcta.
- **Todos los adornos chocan.** Árboles, rocas, barriles, cercas, islas… tienen cajas de choque sacadas solas de sus modelos 3D (una por pieza, `buildColliders()` en `10-estado-de-juego.js`), guardadas en una rejilla para que la física solo mire las cercanas (`collideProps()`). Un adorno nuevo tiene colisión sin hacer nada más.
- **Decoración grande con choque.** El barco pirata, el molino, el castillo, la pirámide, la cripta, la pagoda, el árbol gigante y el arco tienen cajas de choque (`cajasFondo()` en `09b-ambiente.js`, `collideDeco()` en `11-fisica.js`). Si la bola se para fuera del recorrido (por ejemplo, encima del barco), cuenta como «fuera».
- **Encima de muros y bloques.** Si la bola acaba encima, cuenta como suelo: rueda con rozamiento y se puede parar ahí.
- **Reloj común en línea.** `begin` y `state` llevan `t0`, la hora del servidor al empezar el hoyo. Cada cliente calcula la diferencia entre su reloj y el del servidor con el latido, y mueve las puertas, aspas, péndulos, molinos y plataformas con ese tiempo común (`net.sharedTime()`). Así todos las ven en la misma posición.
- **Física de carrera por mundo.** La gravedad, el rozamiento, los rebotes y los saltos se ajustan mediante `course.physics`; `integrate()` aplica los mismos valores a la bola del jugador, las simulaciones del piloto y los robots. Las reglas salen del número del hoyo, por lo que todos los clientes obtienen los mismos valores y el reloj sincronizado mantiene alineados los obstáculos móviles.
- **Mecánicas nuevas.** Las cintas impulsan la bola con rozamiento relativo, el barro frena los golpes suaves, los imanes atraen durante su fase activa y los pozos generan una fuerza de caída. La física, las simulaciones del piloto y los robots comparten estos efectos.
- **Robots simultáneos.** Cada robot mantiene su propia bola y planifica dirección/potencia con el mismo integrador. La búsqueda mira también una alternativa de segundo golpe y se reparte en un presupuesto por fotograma para evitar congelar la interfaz.
- **Ayudas sensoriales.** La guía de trayectoria se activa en Ajustes; la vibración y la reducción de movimiento se pueden desactivar. El golpe usa atenuación temporal de música, temblor de cámara y compresión visual de la bola.
- **Entrar a mitad de partida.** Quien entra con un hoyo empezado (también en las partidas públicas) lo ve como espectador y juega desde el siguiente. No hace esperar a nadie, y el hoyo que se pierde le cuenta como el peor resultado de ese hoyo + 1.
- **Agujeros trampa.** Despacio, la bola se cae. Rápido, pasa por encima, pero el borde la frena entre un 12 % y un 26 % y da un saltito.
- **Sala.** Un jugador que no manda nada en 20 s (móvil bloqueado, sin red) no hace esperar a los demás para acabar el hoyo.

## Física: piezas que se mueven

- **Puertas** (`b.door`): son láminas finas. `collideDoor()` solo empuja la bola hacia los lados por la cara ancha, nunca hacia arriba. Antes se usaba la misma colisión que una caja y, al subir la puerta debajo de la bola, la levantaba o la dejaba atrapada dentro.
- **Máquinas del recorrido** (`course.critters`): looping (el propio camino sube, da una vuelta vertical desplazándose de lado y sigue, con el suelo y las paredes del hoyo; ocupa todo el ancho del camino, así que toda bola que pasa entra; desde ~75 % de fuerza da la vuelta, con menos cae o vuelve atrás; `loopStep()` en `11-fisica.js`), péndulo (un mazo que barre el camino) y molino (dos pilares con un túnel y unas aspas que a ratos lo tapan). Salen al azar en unos 160 de los 2700 hoyos a partir del mundo 2, y también se pueden poner en el editor. Se añaden después de generar el hoyo con su propio generador aleatorio, así que el recorrido, el par y la huella de los hoyos no cambian. (El caracol sigue en el código solo para abrir los hoyos del editor que lo usen.)
- **Bola parada**: `restingContacts()` comprueba en cada paso si una puerta, un bloque móvil o un aspa se ha metido en la bola; si es así, la empuja y la pone en movimiento (no cuenta como golpe).
- **Choques entre bolas** (multijugador en línea): `collideGhosts()` trata las bolas de los demás como esferas de la misma masa (rebote `BALL_E = 0.9`). Si la otra bola está parada, quien choca calcula el choque entero: su bola se frena y a la otra le manda el empujón con `{t:'bump', to, vx, vz}`, que aplica `gotBumped()`. Si las dos se mueven, cada navegador calcula solo lo que le pasa a su bola, usando la velocidad que llega en los mensajes `pos` (que se mandan 20 veces por segundo mientras la bola se mueve). En la salida no se choca, porque todos empiezan en el mismo sitio.

## Cosas que no hay que romper

- **Los `id` de los objetos** de `03-catalogo-cosmeticos.js`. Están guardados en las partidas (`owned`, `eq`). Si cambias un id, los jugadores pierden ese objeto. El nombre visible sí se puede cambiar.
- **Los exclusivos** (`ex: true`) solo se consiguen como premio (`EXCL_LEVEL`, `EXCL_SEASON`, `EXCL_ACH`). No pueden aparecer en la tienda.
- **El formato de archivo del editor** (`toBytes`/`fromBytes` en `22-editor.js`). Los hoyos de la comunidad ya están guardados con él. Si lo amplías, que siga leyendo los archivos antiguos.
- **El código de administrador.** En el código solo está su hash SHA-256 (`ADMIN_HASH`), y el servidor lo vuelve a comprobar. No se pone el código en claro en ningún sitio.
- **Las reglas de móvil del CSS** van al final de `estilos.css`. Si van antes, las pisan las reglas normales.
- **Las capas por encima del juego** (`#hud`) tienen `pointer-events: none`. Si añades botones dentro, ponles `pointer-events: auto`, o no se podrán pulsar.
- **Funcionar sin `localStorage`.** En el colegio el navegador no deja guardar, así que todo acceso a `localStorage` va dentro de `try/catch`.
- **Copias de partidas.** Ajustes permite exportar e importar el progreso en JSON. Las copias no incluyen identificadores ni tokens de cuenta; al importar se conservan los datos de cuenta de la sesión actual.
- **El cortafuegos del colegio.** La web solo habla con su propio dominio (`/api`). No añadas peticiones a otras webs, librerías por CDN ni fuentes externas.
- **La base de datos.** No cambies columnas existentes de las tablas de `comunidad.js`; añade columnas nuevas con `ALTER TABLE … ADD COLUMN` comprobando antes si existen.
