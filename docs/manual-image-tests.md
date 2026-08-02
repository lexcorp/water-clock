# Pruebas manuales de imagen

Cambiar `src/config/content.config.js` a `mode: "image"` y probar estos casos:

- Caso A: PNG blanco sobre transparente con `background: "black"`, `invert: false`.
- Caso B: PNG negro sobre transparente con `background: "white"`, `invert: true`.
- Caso C: JPEG rectangular con `fit: "contain"`.
- Caso D: SVG con proporción distinta al FrameBuffer; debe conservar proporción y centrarse.
- Caso E: Imagen mayor al canvas con `fit: "contain"`; no debe recortarse.
- Caso F: Ruta inexistente; debe lanzar `Could not load image: <ruta>` en consola.

Notas: los SVG deben ser del mismo origen o tener CORS permitido para que Canvas pueda leer píxeles con `getImageData()`.
