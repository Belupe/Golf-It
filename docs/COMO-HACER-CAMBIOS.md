# Cómo hacer cambios

## Flujo

1. Rama desde `main` con un nombre que diga qué haces: `nuevo-gorro-pirata`, `arreglo-camara-movil`…
2. Haz el cambio (mira `QUE-HAY-EN-CADA-ARCHIVO.md`, `ARQUITECTURA.md` y `RECETAS.md`).
3. Pruébalo:
   - `PROBAR.bat` (o `sh herramientas/construir.sh`), sin errores en la consola;
   - en tamaño de móvil (F12 → icono del móvil), en vertical y en horizontal;
   - `node herramientas/comprobar.js`.
4. Abre un pull request contra `main` y rellena el formulario que aparece.
5. En el PR, GitHub ejecuta **«Comprobar»**: junta el juego, mira la sintaxis del juego y del servidor, y comprueba que los hoyos se siguen generando igual. Además deja el juego construido para descargar y probar.
6. El dueño lo revisa y decide si lo acepta.

## Consejos

- PRs pequeños y de una sola cosa.
- `salida/` y `web/public/index.html` se generan al construir y están en `.gitignore`.
- Cuidado con el guardado (`04-guardado.js`, `05-cuenta.js`): un fallo ahí puede borrar el progreso de los jugadores.
- Si cambias la generación de hoyos a propósito, `comprobar.js` fallará. Borra `herramientas/huella-hoyos.txt`, vuelve a ejecutarlo y explícalo en el PR.
- Para el servidor, pruébalo en local (`QUE-HAY-EN-CADA-ARCHIVO.md`, al final) y nunca contra el de verdad.
- Textos del juego, en español.

## No hacer

- Subir contraseñas, tokens o claves.
- Hacer push directo a `main`.
- Añadir peticiones a otras webs, librerías por CDN o fuentes externas. El cortafuegos del colegio las bloquea y el juego dejaría de funcionar allí.
