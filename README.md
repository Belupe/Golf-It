# Hoyo 2000 · Minigolf 3D

Minigolf en 3D que se juega en el navegador, tanto en el ordenador como en el móvil. Tiene 2700 hoyos generados por el propio juego y además:

- carrera por campos de 9 hoyos, tienda de gorros, caras, estelas y pinturas para la bola;
- partidas contra robots y multijugador en línea por salas;
- carrera procedural por roles y mecánicas, con física propia en cada mundo (cintas, barro, imanes, gravedad baja y pozos);
- robots simultáneos con planificación de tiros distribuida entre fotogramas;
- editor de hoyos y hoyos de la comunidad;
- misiones, torneo semanal, ranking, amigos y retos;
- cuenta opcional (usuario y contraseña) para tener la partida en varios dispositivos;
- copias de seguridad de la partida en JSON, importables desde Ajustes.

Versión publicada: **https://golfit.belucm.me**

## Probar el juego en tu ordenador

**Con Node.js 22 o más nuevo (recomendado):**

```
npm install
npm run dev
```

Abre http://localhost:8080. Es el juego completo con su propio servidor (multijugador, ranking, cuentas…) y datos de prueba aparte. Al guardar un archivo, la pestaña se recarga sola.

**En Windows sin instalar nada:** doble clic en **`PROBAR.bat`**. Junta los archivos en `salida/hoyo2000.html` y lo abre (usa el servidor publicado para el multijugador y el ranking). `CONSTRUIR.bat` hace lo mismo sin abrirlo.

> Nada de esto toca la web publicada.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | modo desarrollo con recarga automática en http://localhost:8080 |
| `npm run build` | construye `dist/` (la web comprimida) y `salida/hoyo2000.html` |
| `npm start` | arranca el servidor de verdad con lo que haya en `dist/` |
| `npm run check` | comprueba el código, que los hoyos no cambian y prueba el servidor |
| `node herramientas/prueba-carga.mjs` | prueba de carga: simula cientos de jugadores contra un servidor temporal |

## Cómo está organizado

```
juego/
  html/              estructura de la página: menú, botones y pantallas
  css/estilos.css    colores, tamaños y la versión para móvil
  js/                todo el código del juego, partido por temas y numerado en orden
  librerias/three.js motor 3D (three.js r160); no se toca
  publico/           iconos, manifiesto de la app y sw.js (jugar sin conexión)

servidor/src/        servidor Node.js: web, API, salas en línea y base de datos SQLite
herramientas/        construir, modo desarrollo, pruebas y orden de los archivos
docs/                guías
despliegue/          servicio systemd y script para actualizar el servidor (ver docs/DESPLIEGUE.md)
CONSTRUIR.bat        junta los archivos en salida/hoyo2000.html (sin instalar nada)
PROBAR.bat           lo mismo y además lo abre en el navegador
```

Para saber qué archivo tocar según lo que quieras cambiar, mira **[docs/QUE-HAY-EN-CADA-ARCHIVO.md](docs/QUE-HAY-EN-CADA-ARCHIVO.md)**.

Cómo funciona por dentro (estado, funciones útiles y lo que no hay que romper): **[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)**.

Paso a paso de los cambios más típicos (añadir un gorro, una misión, un botón, una herramienta del editor…): **[docs/RECETAS.md](docs/RECETAS.md)**.

Para hacer cambios y mandarlos, sigue **[docs/COMO-HACER-CAMBIOS.md](docs/COMO-HACER-CAMBIOS.md)**.

Cómo se publica en el servidor: **[docs/DESPLIEGUE.md](docs/DESPLIEGUE.md)**.

## Reglas rápidas

- Todos los cambios van en una rama tuya y se mandan con un *pull request*. Nada directo a `main`.
- Antes de mandar un cambio, pruébalo con `npm run dev` (o `PROBAR.bat`) y, si puedes, en el móvil.
- No subas contraseñas, tokens ni claves de nada.
- La web publicada no cambia al subir cosas a este repositorio. Eso lo decide el dueño del proyecto.
