# Roadmap del portfolio

El visitante aterriza sobre un suelo oscuro con un personaje pequeño y tres trampillas rotuladas **Proyectos**, **Sobre mí** y **Enlaces**. Puede hacer clic o tocar el suelo para caminar libremente. Al elegir una sección, el personaje se acerca a la trampilla, abre la tapa y salta. La sección aparece al final de esa transición. Las fichas tienen URLs propias para compartirlas desde el CV.

## Arquitectura inicial

Astro sirve la portada y las páginas de contenido. Un módulo de Three.js y TypeScript se carga en la portada. Las secciones usan HTML y CSS, incluso si se presentan como paneles de control. El personaje empieza con geometrías simples y puede pasar a un GLB animado desde Blender cuando el recorrido ya funcione.

La estructura propuesta se amplía al implementar cada fase. Crea un archivo o directorio cuando aparezca la responsabilidad que justifica su existencia.

| Ubicación | Responsabilidad |
| --- | --- |
| `src/pages/` | Portada, rutas de sección y fichas individuales |
| `src/layouts/` | Estructura HTML compartida de las páginas |
| `src/components/lobby/` | Montaje del vestíbulo, rótulos y enlaces accesibles |
| `src/lobby/` | Cámara y renderizado, detección del destino, movimiento del personaje y secuencia de trampillas |
| `src/content/projects/` | Fichas y metadatos de los proyectos |
| `public/models/` | Modelos GLB listos para cargar desde la escena |

Rutas de partida: `/`, `/proyectos`, `/proyectos/[slug]`, `/sobre-mi` y `/enlaces`. Elige slugs estables desde que los enlaces se compartan públicamente.

## Fases

### 0. Base del repositorio — completada

- [x] Inicializar Astro con TypeScript estricto, scripts de desarrollo, comprobación y compilación, y un formateador común. Versionar el archivo de bloqueo de dependencias.
- [x] Crear los layouts y las rutas de sección con enlaces HTML desde la portada. Documentar en el README cómo instalar, ejecutar y compilar.

**Salida.** Desde una instalación limpia se puede arrancar, comprobar tipos y compilar. Las rutas de sección abren directamente y llevan de vuelta a la portada.

**Verificación.** Tras `npm ci`, arrancó el servidor de desarrollo y pasaron `npm run check`, `npm run format:check` y `npm run build`. En la vista previa de producción, `/`, `/proyectos`, `/sobre-mi` y `/enlaces` respondieron con HTTP 200. Se comprobaron los enlaces de ida y vuelta de las tres secciones.

**Relevo.** La fase 1 parte del enlace a Proyectos de `src/pages/index.astro`. Usa su destino de `src/navigation.ts` para la primera trampilla y conserva el enlace como acceso directo. Las secciones tienen título y enlace de regreso. Su contenido se incorpora en la fase 2.

### 1. Prototipo jugable de extremo a extremo

- [ ] Montar una habitación despejada, una cámara ortográfica casi cenital y un personaje de geometrías básicas. Convertir clics y toques en puntos del suelo con raycasting. Girar y caminar hacia el destino dentro de la superficie transitable.
- [ ] Implementar la trampilla de Proyectos. El personaje se detiene delante de la tapa, gira hacia el tirador, la abre desde el pivote de la bisagra, salta y da paso a `/proyectos`.
- [ ] Mantener usable el enlace HTML mientras carga la escena y si falla WebGL. Probar qué ocurre al cambiar de destino durante la caminata o pulsar varias veces durante la apertura.

**Salida.** Se puede explorar el suelo y hacer el recorrido entero hasta Proyectos. Una nueva selección durante la marcha cambia el destino. Cada salto produce una sola navegación. Conviene observar si alguien encuentra Proyectos en su primera visita sin instrucciones.

### 2. Secciones y contenido del CV

- [ ] Reutilizar la interacción de Proyectos para Sobre mí y Enlaces. Definir desde los mismos datos el rótulo, la URL y la posición de cada trampilla.
- [ ] Construir el listado y las fichas a partir de una fuente de contenido común. Cada ficha incluye título, descripción, aportación personal, tecnologías y enlaces o medios si están disponibles.
- [ ] Incorporar biografía y enlaces reales, un regreso visible al vestíbulo y títulos de página para compartir enlaces individuales.

**Salida.** Las tres trampillas llevan a sus secciones. Una ficha abre desde su URL, incluso al recargar, y muestra contenido real sin depender del vestíbulo.

### 3. Dirección visual y animación

- [ ] Ajustar la composición del suelo y la iluminación que sale de cada abertura. Alinear los rótulos HTML con sus baldosas a distintos tamaños.
- [ ] Incorporar el personaje definitivo y sincronizar las animaciones de caminar, agacharse y saltar con la tapa y la cámara. Probar resolución interna baja y dithering en la escena.
- [ ] Añadir, si encaja, un secreto que recompense explorar el suelo. Por ejemplo, una baldosa suelta que revele un prototipo descartado y su historia. Esta tarea es opcional.

**Salida.** La apertura se entiende a primera vista, los rótulos siguen legibles y se reconoce la misma interacción en las tres trampillas.

### 4. Accesibilidad, rendimiento y regresiones

- [ ] Probar ratón, tacto y teclado, con foco visible y movimiento reducido. Revisar la composición en pantallas estrechas y comprobar la navegación con WebGL desactivado.
- [ ] Medir la primera carga y la fluidez en un móvil representativo. Revisar el tamaño de modelos y texturas y ajustar la resolución de renderizado según las mediciones.
- [ ] Comprobar visitas repetidas al vestíbulo, clics rápidos, cambio de tamaño en movimiento, botón Atrás y recarga de las fichas. Confirmar que al salir se detiene la animación y se liberan los recursos del vestíbulo.

**Salida.** Los recorridos principales pasan en escritorio y móvil. Las páginas de contenido funcionan como destino independiente y el vestíbulo se puede volver a abrir sin duplicar la escena ni sus eventos.

### 5. Publicación y relevo

- [ ] Revisar el contenido definitivo, los destinos de los enlaces y los metadatos de las fichas. Elegir alojamiento y documentar el proceso de publicación.
- [ ] Publicar cuando esté autorizado y verificar desde la URL pública la portada, las tres trampillas y un enlace directo de proyecto.
- [ ] Completar en el README cómo añadir un proyecto y probar el sitio. Registrar en el roadmap cualquier tarea opcional que quede abierta.

**Salida.** El portfolio está publicado, sus URLs se pueden usar en el CV y otra persona puede mantener el contenido y reproducir la compilación siguiendo el README.
