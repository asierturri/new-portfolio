# Portfolio

Portfolio personal con un vestíbulo que conecta las secciones de proyectos, biografía y enlaces.

Consulta el [mapa de notas de las baldosas](docs/mapa-de-notas.md) para diseñar secretos musicales. Se regenera con `npm run map:notes`.

## Desarrollo

Usa Node.js 22.23.4 o posterior y npm 9.6.5 o posterior. Desde la raíz del proyecto, ejecuta

```sh
npm ci
npm run dev
```

Abre la dirección local que muestra Astro. Detén el servidor con Ctrl+C antes de reinstalar las dependencias, ya que Windows puede bloquear los archivos del compilador mientras se usan. Si PowerShell bloquea `npm.ps1`, usa `npm.cmd`.

| Comando                | Resultado                                            |
| ---------------------- | ---------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo                               |
| `npm run check`        | Comprobación de tipos y archivos Astro               |
| `npm test`             | Pruebas del plano, movimiento, ascensores y sonido   |
| `npm run build`        | Verifica tipos y genera el sitio estático en `dist/` |
| `npm run preview`      | Vista previa local de la compilación                 |
| `npm run format`       | Aplica el formato de Prettier                        |
| `npm run format:check` | Comprueba el formato                                 |

## Navegación

Astro genera las rutas a partir de `src/pages/`. Si cambias una ruta, actualiza también su enlace en `src/navigation.ts`. La portada muestra esos enlaces mediante `src/components/lobby/SectionLinks.astro`. Las cuatro rutas comparten `Stage.astro`. Las salas de Sobre mí y Enlaces muestran un cartel provisional, con el mismo aviso en HTML si falta WebGL.

## Sala de Proyectos

Durante el viaje en ascensor, `Stage.astro` permite intercambiar las dos salas sin perder el contexto de audio activado por el clic. Ambas rutas siguen abriendo directamente. La consola usa efectos de tubo y sonidos breves que respetan los ajustes de movimiento y silencio.

En `/proyectos`, pulsa la mesa a la derecha de la baldosa de llegada. El personaje se sienta y enciende la pantalla. Elige una fila con el ratón, tacto o las flechas y Enter. Escape vuelve al listado. Para apagar la pantalla, camina a otra baldosa. Menú devuelve al personaje al acceso de Proyectos del vestíbulo.

El [catálogo provisional](src/projects/catalog.ts) alimenta tanto la pantalla 3D como la alternativa HTML. La composición actual admite tres entradas breves en español e inglés. Al ampliar el catálogo, añade paginación y comprueba la longitud de los textos en ambos idiomas. Las fichas con URL propia siguen pendientes en el [roadmap](ROADMAP.md).

## Encuadre fijo de escritorio

El vestíbulo conserva el formato 16:9 y 9 × 7 baldosas propias por pantalla. En los bordes se ven las conexiones disponibles. El suelo y el personaje se dibujan a 528 × 297 píxeles lógicos. El lienzo de 1056 × 594 mantiene más detalle en los grabados.

Al redimensionar, CSS escala todo el marco y centra la imagen sobre negro. La cantidad de píxeles de escena por baldosa se mantiene. El tamaño físico de esos píxeles cambia con el espacio disponible. Los márgenes quedan fuera de la zona de juego. Por ahora las ventanas verticales muestran la misma composición a menor escala. La adaptación para móvil queda pendiente.

## Vestíbulo 3D

La luz disminuye en la esquina inferior izquierda, donde apenas se distingue al personaje tanto al inicio como al regresar. Al pasar el ratón se ilumina la baldosa de destino. Al hacer clic o tocar, la baldosa se hunde ligeramente y recupera su altura. El personaje camina en línea recta y puedes cambiar su rumbo durante la marcha.

Las baldosas de Proyectos, Sobre mí y Enlaces funcionan como ascensores. Al llegar al centro, el personaje baja con la plataforma y se abre la sección. Los rótulos e iconos están tallados en la superficie. Los surcos oscuros contrastan con la piedra gris clara y reciben la iluminación de la escena. Los enlaces HTML funcionan también durante la carga y sin WebGL. Con movimiento reducido se entra directamente y se desactivan los parpadeos y las pulsaciones animadas.

Cada pulsación válida reproduce una nota suave con Web Audio. La altura depende de la posición de la baldosa en el mundo. El grabado pixel art de Asier Turrillo mantiene una letra por baldosa en todo el rango de tamaños.

La baldosa inferior derecha gira de izquierda a derecha para alternar entre español e inglés. Los tres ascensores bajan y vuelven con los nuevos rótulos a ritmos distintos, sorteados en cada giro. Si el personaje está sobre uno, lo acompaña. El navegador guarda la preferencia en almacenamiento local si está disponible. Las rutas se mantienen en ambos idiomas.

Pulsa una baldosa de la pantalla vecina visible en el borde para cruzar. Con el teclado, usa Tab y Enter. El minimapa marca en blanco la pantalla actual. Las cuatro exteriores están vacías y tienen una única salida hacia el centro.

- `src/lobby/floorPlan.ts` define el encuadre, el punto de aparición y las tres baldosas interactivas. Cada baldosa mide dos unidades. El suelo usa los ejes X y Z, y la altura se mide en Y.
- `src/lobby/screens.ts` define los vecinos, los bordes transitables y las posiciones de entrada. Las cinco pantallas comparten un suelo continuo. `overlay.ts` coloca los enlaces y actualiza los accesos por teclado y el minimapa.
- `src/lobby/motion.ts` controla el recorrido, los tiempos y la transición entre estados. Las pruebas están en `tests/motion.test.mjs`.
- `src/lobby/scene.ts` gestiona la cámara, el raycasting y los recursos de Three.js. `room.ts`, `character.ts` y `lift.ts` construyen la geometría. `dither.ts` aplica una matriz Bayer de 4 × 4 al renderizado de baja resolución.
- `src/lobby/lobby.ts` conecta los eventos del navegador, la animación y la navegación. En reposo, la respiración y la iluminación se actualizan a menor frecuencia. Ambas se suspenden al ocultar la pestaña o activar el movimiento reducido.
- `src/lobby/controls.ts` conecta el ratón, el teclado y el tacto con los destinos. `tileMotion.ts` anima la pulsación de la piedra y el giro de los controles.

## Dependencias

Los `overrides` de `package.json` se aplican solo a SVGO 4.1.0 para corregir los avisos de `css-what` y `domutils`. Al actualizar SVGO, revisa si se pueden retirar y comprueba la optimización de SVG con estilos y el resultado de `npm audit`.

Consulta el [roadmap](ROADMAP.md) y las [convenciones de trabajo](AGENTS.md).

## Publicación en GitHub Pages

El flujo `.github/workflows/deploy.yml` compila y publica el sitio al subir cambios a `main`. También se puede ejecutar desde **Actions → Deploy to GitHub Pages → Run workflow**.

Para habilitarlo en [el repositorio](https://github.com/asierturri/new-portfolio), abre **Settings → Pages → Build and deployment** y selecciona **GitHub Actions** como origen. Tras un despliegue correcto, el sitio estará en [https://asierturri.github.io/new-portfolio/](https://asierturri.github.io/new-portfolio/). La pestaña **Actions** muestra el resultado de cada ejecución.

El flujo establece `PAGES_BASE_PATH=/new-portfolio` para que las rutas y los recursos funcionen bajo el nombre del repositorio. El desarrollo local usa `/` por defecto. Para comprobar una compilación con ese prefijo desde PowerShell, ejecuta `$env:PAGES_BASE_PATH = '/new-portfolio'`, después `npm.cmd run build` y `npm.cmd run preview`. Abre la dirección con `/new-portfolio/` que indique la vista previa. Al terminar, elimina la variable con `Remove-Item Env:PAGES_BASE_PATH`.

Las rutas internas pasan por `sitePath` en `src/paths.ts`. Úsalo también para nuevos enlaces internos y archivos de `public/`. Si cambia el nombre del repositorio, actualiza el prefijo del flujo y las direcciones de publicación.

Después de compilar con el prefijo, ejecuta `node scripts/check-pages.mjs /new-portfolio` para verificar las referencias de las páginas generadas. El flujo ejecuta esta comprobación antes de publicar.
