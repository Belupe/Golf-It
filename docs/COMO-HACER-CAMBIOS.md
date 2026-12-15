# Cómo hacer cambios

## Flujo

1. Rama desde `main` con un nombre que diga qué haces: `nuevo-gorro-pirata`, `arreglo-camara-movil`…
2. Haz el cambio (mira `QUE-HAY-EN-CADA-ARCHIVO.md`, `ARQUITECTURA.md` y `RECETAS.md`).
3. Pruébalo:
   - lo más cómodo: `npm run dev` y abre http://localhost:8080. Al guardar, la pestaña se recarga sola;
   - sin instalar nada (Windows): `PROBAR.bat`;
   - sin errores en la consola (F12), y en tamaño de móvil (F12 → icono del móvil), en vertical y en horizontal;
   - `npm run check` (comprueba el código, los hoyos y el servidor).
4. Abre un pull request contra `main` y rellena el formulario que aparece.
5. En el PR, GitHub ejecuta **«Comprobar»**: mira la sintaxis del juego y del servidor, comprueba que los hoyos se siguen generando igual, prueba el servidor de verdad (cuentas, ranking, comunidad y una sala con dos jugadores). Además deja el juego construido para descargar y probar.
6. El dueño lo revisa y decide si lo acepta.

## Consejos

- PRs pequeños y de una sola cosa.
- `salida/` y `dist/` se generan al construir y están en `.gitignore`.
- Cuidado con el guardado (`04-guardado.js`, `05-cuenta.js`): un fallo ahí puede borrar el progreso de los jugadores.
- Si cambias la generación de hoyos a propósito, `comprobar.js` fallará. Borra `herramientas/huella-hoyos.txt`, vuelve a ejecutarlo y explícalo en el PR.
- Para el servidor, pruébalo con `npm run dev` (usa su propia base de datos en `servidor/datos-dev/`) y nunca contra el de verdad.
- Textos del juego, en español.

## No hacer

- Subir contraseñas, tokens o claves.
- Hacer push directo a `main`.
- Añadir peticiones a otras webs, librerías por CDN o fuentes externas. El cortafuegos del colegio las bloquea y el juego dejaría de funcionar allí.
