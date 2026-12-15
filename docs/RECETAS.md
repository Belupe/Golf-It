# Recetas para los cambios más típicos

## Añadir un gorro, cara, estela o pintura a la tienda

1. En `juego/js/03-catalogo-cosmeticos.js`, añade una entrada a `HATS`, `FACES`, `TRAILS` o `PAINTS`:
   ```js
   { id: 'pirata', name: 'Sombrero pirata', price: 1200, ic: '🏴‍☠️' },
   ```
   El `id` tiene que ser nuevo y no se puede cambiar después. `price` va en monedas.
2. Cómo se dibuja en 3D está en `08-bola-y-cosmeticos.js` (los modelos de los gorros exclusivos están al final de `03-catalogo-cosmeticos.js`). Busca un objeto parecido y copia cómo se construye su modelo. Las pinturas se dibujan en un canvas y las estelas son partículas.
3. Pruébalo en la tienda con el botón **Probar**. También sale en miniatura en la tienda.

Si quieres que sea **exclusivo** (solo como premio), ponle `ex: true` y asígnalo en `EXCL_LEVEL`, `EXCL_SEASON` o `EXCL_ACH`, en el mismo archivo.

## Cambiar precios o lo que se gana

- **Precios de los objetos:** `price` en `03-catalogo-cosmeticos.js`.
- **Monedas al acabar un hoyo:** `finishHole()` y `showResult()` en `12-golpes-y-eventos.js`.
- **Premios de misiones:** `24-misiones.js` (cofres en `CHESTS`, nivel de misiones con `msNeed`).
- **Ruleta y recompensas diarias:** `16-menu.js` (`openWheel`, `openRewards`).

La economía está pensada para que lo más caro cueste días. Si subes mucho lo que se gana, la tienda se queda sin gracia.

## Añadir una misión

En `24-misiones.js`:

1. Si cuenta algo que ya existe, usa una de las claves que ya se envían con `msEv` (`jumps`, `bumps`, `springs`, `tubes`, `birdie`, `bigHio`, `fast`, `noWall`, `onlineWins`, `itemsBought`, `wheel`, `shots`…).
2. Si es algo nuevo, añade `msEv('miClave')` en el sitio del código donde pasa (por ejemplo, en la física) y úsala en la misión.
3. Las de 15 niveles (logros, habilidad, multi) van en `ACH`. Cada una tiene `g`, los 15 objetivos, y `w`, el peso del premio. El texto lleva `{n}`, que se cambia por el número y pasa la palabra a singular cuando es 1.

## Cambiar textos, colores o tamaños

- **Textos de botones y pantallas:** `juego/html/02-pantallas.html`.
- **Textos que salen en ventanas:** dentro de los `.js`; busca el texto con Ctrl+Shift+F.
- **Colores generales:** variables al principio de `juego/css/estilos.css` (`--blue`, `--yellow`…).
- **Móvil:** reglas `@media` **al final** de `estilos.css`.

## Añadir un botón al menú

1. Añade el botón en `02-pantallas.html`, dentro del menú, con un `id`. Para que entre en la columna lateral, usa `class="sideb"`.
2. En el `.js` que toque: `$('#miBoton').onclick = () => { Snd.click(); ... };`
3. `layoutMenu()` (`16-menu.js`) recoloca solo los botones laterales para que no se monten. Pruébalo en tamaño de móvil, en vertical y en horizontal.

## Añadir una herramienta al editor

En `22-editor.js`:

1. Añade la herramienta a la lista de la barra lateral (busca una que ya exista, como `spring1`).
2. Añade su caso en `edApply`, que la pone en el tablero, y en `edToCourse`, que la convierte en hoyo jugable.
3. Para que se guarde en archivos y en la comunidad, añádela a `ED_TYPES` o `ED_OBJS` **al final de la lista**, para no cambiar los números de las que ya existen.

## Cambiar la física

Está en `11-fisica.js` (`integrate`, `collide*`). Después de tocarla:
- juega varios hoyos con rampas, hielo, agua y obstáculos que se mueven;
- mira una partida contra robots, porque usan la misma física para decidir sus golpes;
- prueba con el móvil y con el ordenador lento (Ajustes → calidad baja).

## Probar cosas rápido desde la consola (F12)

```js
HOYO2000.loadHole(151)        // ir directo a un hoyo
HOYO2000.save.coins = 99999   // monedas para probar la tienda (solo en tu navegador)
HOYO2000.estado()             // qué está pasando ahora
```

Para empezar de cero, borra los datos del sitio: F12 → Aplicación → Almacenamiento → Borrar datos del sitio.
