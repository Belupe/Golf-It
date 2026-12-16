# Qué hay en cada archivo

## Cómo se juntan

Los archivos se juntan en el orden que marca `herramientas/orden.txt`. Hay dos formas:

- `CONSTRUIR.bat` (o `npm run build`) crea **un solo archivo HTML**, `salida/hoyo2000.html`, que se abre sin servidor.
- `npm run build` además crea `dist/`, la web que sirve el servidor: el código comprimido y en archivos aparte con una huella en el nombre (`juego.3fa9c1d2e4.js`), para que el navegador los guarde en caché y solo los vuelva a bajar cuando cambian.

El orden es:

1. `juego/html/01-cabecera.html`
2. `juego/css/estilos.css`, dentro de `<style>`
3. `juego/html/02-pantallas.html`
4. `juego/librerias/three.js`, el motor 3D
5. todos los `juego/js/*.js`, en orden de número
6. `juego/html/03-final.html`

**Importante sobre los `.js`:** desde `01-inicio-motor.js` hasta `27-piloto-automatico.js` es en realidad **una sola función** partida en trozos. Se abre con `(function () {` en `01` y se cierra con `})();` al final de `27`. Por eso:

- todos esos archivos comparten variables (`save`, `ball`, `state`, `mode`, `$`, `toast`, `modal`…) sin tener que importarlas;
- no hay que poner `import`, `export` ni volver a envolver el código en otra función;
- si creas un archivo nuevo, añádelo a `herramientas/orden.txt` en el sitio que le toque.

`00-generacion-hoyos.js` va aparte, antes de esa función, y crea los hoyos a partir de su número.

Los archivos de `herramientas/trozos/` solo ponen las etiquetas `<style>` y `<script>` entre medias. No hace falta tocarlos.

## juego/js

| Archivo | Qué hace | Tócalo si quieres… |
|---|---|---|
| `00-generacion-hoyos.js` | Crea cada hoyo a partir de su número (siempre el mismo para todos): forma, obstáculos, par, temas de los mundos. | cambiar cómo se generan los hoyos o los mundos |
| `01-inicio-motor.js` | Abre el código principal: utilidades (`$`, `clamp`, `esc`…) y la dirección del servidor (`API`). | casi nunca |
| `02-hoyos-carrera-editados.js` | Hoyos de la carrera que el dueño ha arreglado a mano desde el editor; se descargan del servidor. | — |
| `03-catalogo-cosmeticos.js` | Lista de gorros, caras, estelas y pinturas, con precios y cuáles son exclusivos. | añadir objetos o cambiar precios |
| `04-guardado.js` | Guarda la partida en el navegador (`persist()`). | — |
| `05-cuenta.js` | Cuenta opcional con usuario y contraseña, y sincronizar la partida con el servidor. | — |
| `06-sonido.js` | Sonidos y música, generados con código. | cambiar sonidos |
| `07-graficos.js` | Render, texturas del suelo, agua y piezas 3D. | el aspecto del campo |
| `08-bola-y-cosmeticos.js` | La bola y cómo se dibujan los gorros, caras, estelas y pinturas. | el aspecto de la bola o los objetos |
| `09b-ambiente.js` | El elemento grande de fondo de cada ambiente (molino, barco pirata, castillo…) y las partículas (nieve, luciérnagas, pétalos…). | el ambiente de cada mundo |
| `08b-accesorios.js` | Accesorios (gafas, bigote, bufanda…): lista con precios y sus modelos 3D. Solo estética. | añadir accesorios |
| `09-decoracion.js` | Árboles, rocas y adornos alrededor de cada hoyo. | la decoración |
| `10-estado-de-juego.js` | Construye el hoyo en 3D y guarda el estado de la partida. Al final, los modelos del looping, el péndulo y el molino (`buildCritter`). | el aspecto de esas máquinas |
| `11-fisica.js` | Física de la bola: rebotes, rampas, hielo, agua, viento… | cómo se mueve la bola |
| `12-golpes-y-eventos.js` | Golpear, meter la bola, estrellas y monedas al acabar el hoyo. | premios o cuándo acaba un hoyo |
| `13-camara-y-bucle.js` | Cámara y bucle principal (lo que pasa en cada fotograma). | la cámara |
| `14-controles.js` | Ratón, dedo y teclado para apuntar y elegir la fuerza. | los controles |
| `15-interfaz.js` | Avisos (`toast`), ventanas (`modal`) y arranque de un hoyo. | — |
| `16-menu.js` | Menú principal. | el menú |
| `17-carrera.js` | Pantalla de carrera (campos de 9 hoyos). | — |
| `18-personalizar.js` | Tienda y personalizar la bola. | la tienda |
| `19-ajustes-y-ayuda.js` | Ajustes y ayuda. | — |
| `20-partidas-y-robots.js` | Partidas locales contra robots o amigos en el mismo dispositivo, y robots que se ven jugar. | los robots |
| `21-multijugador.js` | Salas en línea, ver jugar a los demás y reacciones. | el multijugador |
| `21b-marcador.js` | Marcador que sale con Tab (o el botón 📋) en partidas con más jugadores. | el marcador |
| `22-editor.js` | Editor de hoyos (2D y 3D), probar, guardar, exportar e importar. | el editor |
| `23-comunidad.js` | Hoyos publicados por otros jugadores y botones del menú. | — |
| `24-misiones.js` | Misiones diarias, semanales, de temporada y logros, con sus premios. | misiones y premios |
| `25-social.js` | Torneo semanal, ranking, amigos y retos. | — |
| `26-instalar-app.js` | Botón para instalar el juego como app en el móvil. | — |
| `27-piloto-automatico.js` | Herramienta para buscar cómo hacer 3 estrellas en un hoyo. También cierra la función de `01`. | — |

## Otros sitios

- **`juego/html/02-pantallas.html`**: todos los botones, ventanas y pantallas. Cada botón tiene un `id`, por ejemplo `btnPlay`, y el código lo busca con `$('#btnPlay')`.
- **`juego/css/estilos.css`**: los estilos. Las reglas para móvil están **al final del archivo** a propósito. Si una regla de móvil va antes que la normal, la normal la pisa y no se aplica.
- **`servidor/src/`**: el servidor (Node.js). Sirve la web y la API desde el mismo dominio:
  - `index.js`: arranca el servidor HTTP, los WebSocket y sirve la web ya construida (`dist/`);
  - `api.js`: las rutas de `/api/...` (una sola lista: si añades una ruta, va aquí);
  - `salas.js`: salas en línea (`Room`) y emparejamiento rápido (`quick`);
  - `comunidad.js`: hoyos de la comunidad, carrera, cuentas, ranking, torneo y retos, guardados en SQLite;
  - `estaticos.js`: entrega los archivos de la web comprimidos y con caché;
  - `comun.js`: constantes compartidas.
- **`juego/publico/`**: iconos, `manifest.webmanifest` y `sw.js` (instalar el juego y jugar sin conexión). Se copian tal cual a `dist/`.
- **`herramientas/`**: `construir.mjs` (construye), `dev.mjs` (modo desarrollo), `comprobar.js` y `probar-servidor.mjs` (pruebas), `orden.txt` (orden de los archivos).

## Probar con el servidor en tu ordenador

Con Node.js 22 o más nuevo:

```
npm install
npm run dev
```

Abre http://localhost:8080. Cada vez que guardes un archivo de `juego/` el juego se reconstruye y la pestaña se recarga sola; si tocas `servidor/src/`, el servidor se reinicia. Los datos de prueba (cuentas, ranking…) se guardan en `servidor/datos-dev/`, separados de los de verdad.

Para probar el multijugador abre dos pestañas con `http://localhost:8080/?sala=PRUEBA`.
