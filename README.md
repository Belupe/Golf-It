# Hoyo 2000 · Minigolf 3D

Minigolf en 3D que se juega en el navegador, tanto en el ordenador como en el móvil. Tiene 2700 hoyos generados por el propio juego y además:

- carrera por campos de 9 hoyos, tienda de gorros, caras, estelas y pinturas para la bola;
- partidas contra robots y multijugador en línea por salas;
- editor de hoyos y hoyos de la comunidad;
- misiones, torneo semanal, ranking, amigos y retos;
- cuenta opcional (usuario y contraseña) para tener la partida en varios dispositivos.

Versión publicada: **https://hoyo2000.pages.dev**

## Probar el juego en tu ordenador

En Windows no hace falta instalar nada:

1. Descarga el repositorio (botón verde **Code → Download ZIP**, o con `git clone`).
2. Haz doble clic en **`PROBAR.bat`**. Junta todos los archivos y abre el juego en el navegador.

Si solo quieres crear el archivo sin abrirlo, usa **`CONSTRUIR.bat`**. El resultado queda en `salida/hoyo2000.html`.

En Mac o Linux: `sh herramientas/construir.sh` y abre `salida/hoyo2000.html`.

> Estos archivos **no tocan la web publicada**. Solo crean un archivo en tu ordenador. La copia que pruebas sí se conecta al servidor de verdad para el multijugador, el ranking y las cuentas, igual que cualquier jugador.

## Cómo está organizado

```
CONSTRUIR.bat        junta los archivos en salida/hoyo2000.html
PROBAR.bat           lo mismo y además lo abre en el navegador

juego/
  html/              estructura de la página: menú, botones y pantallas
  css/estilos.css    colores, tamaños y la versión para móvil
  js/                todo el código del juego, partido por temas y numerado en orden
  librerias/three.js motor 3D (three.js r160); no se toca

web/                 lo que se sube a hoyo2000.pages.dev (iconos, manifiesto de la app,
                     funciones que reenvían /api al servidor)
servidor/            servidor en Cloudflare Workers: salas en línea, hoyos de la comunidad,
                     cuentas, ranking, torneo y retos
herramientas/        orden de los archivos y programas para juntarlos
docs/                guías
```

Para saber qué archivo tocar según lo que quieras cambiar, mira **[docs/QUE-HAY-EN-CADA-ARCHIVO.md](docs/QUE-HAY-EN-CADA-ARCHIVO.md)**.

Cómo funciona por dentro (estado, funciones útiles y lo que no hay que romper): **[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)**.

Paso a paso de los cambios más típicos (añadir un gorro, una misión, un botón, una herramienta del editor…): **[docs/RECETAS.md](docs/RECETAS.md)**.

Para hacer cambios y mandarlos, sigue **[docs/COMO-HACER-CAMBIOS.md](docs/COMO-HACER-CAMBIOS.md)**.

## Reglas rápidas

- Todos los cambios van en una rama tuya y se mandan con un *pull request*. Nada directo a `main`.
- Antes de mandar un cambio, pruébalo con `PROBAR.bat` en el ordenador y, si puedes, en el móvil.
- No subas contraseñas, tokens ni claves de nada.
- La web publicada no cambia al subir cosas a este repositorio. Eso lo decide el dueño del proyecto.
