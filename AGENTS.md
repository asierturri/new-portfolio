# Guía de trabajo del portfolio

Este repositorio contiene un portfolio personal cuyo vestíbulo es una escena 3D jugable. Lee [ROADMAP.md](ROADMAP.md) antes de elegir una tarea. Es la referencia para el alcance, el orden de las fases y sus criterios de salida.

## Flujo de trabajo

1. Revisa el estado del repositorio y las instrucciones más cercanas a los archivos que vas a tocar. Conserva los cambios en curso y localiza el comportamiento existente antes de modificarlo.
2. Relaciona el cambio con una fase y con un resultado observable. Si ya hay implementación, sigue sus convenciones mientras sean compatibles con esta guía.
3. Haz cambios pequeños y revisables. Termina un recorrido completo antes de extenderlo a otras secciones. Mantén las rutas públicas y los contratos de contenido al refactorizar.
4. Ejecuta las comprobaciones pertinentes y prueba el recorrido afectado desde su entrada habitual. Actualiza el estado del roadmap cuando haya evidencia del avance. Para un relevo, apunta qué funciona, cómo se verificó y qué queda pendiente.

## Responsabilidades del código

- **Páginas Astro.** Componen las rutas y el HTML. Proyectos, fichas, biografía y enlaces se pueden cargar directamente.
- **Vestíbulo.** Coordina la entrada del usuario, la intención vigente, el movimiento y el acceso a la sección. La escena Three.js dibuja y anima a partir de ese estado. La cámara y el renderizado tienen su propio ciclo de vida.
- **Trampillas.** Cada una declara su destino, posición y punto de aproximación. Reutiliza el comportamiento de apertura, salto y navegación entre secciones.
- **Contenido.** Guarda los datos de cada proyecto en una fuente común para el listado y su ficha. Los enlaces y rótulos del vestíbulo comparten la definición de sus destinos.

Divide los módulos por motivos de cambio. Si un archivo mezcla detección de clics, movimiento, renderizado y navegación, extrae las responsabilidades que ya se puedan nombrar con claridad. Mantén juntas las funciones pequeñas que colaboran en una misma tarea. Introduce una abstracción cuando simplifique un caso que ya existe.

## Estilo y legibilidad

- Escribe TypeScript estricto. Da nombres de dominio a estados y valores, como `destination`, `approachPoint` y `openingHatch`. Usa un idioma coherente en identificadores y comentarios. Para código nuevo, usa inglés. La interfaz parte en español.
- Prefiere funciones con un propósito claro, parámetros cortos y tipos explícitos en los límites entre módulos. Evita `any` y las aserciones de tipo que oculten datos sin validar.
- Usa nombres descriptivos, sangría de dos espacios y líneas en blanco entre bloques que cumplen funciones distintas. Deja los detalles mecánicos al formateador del proyecto. Evita expresiones densas y refactorizaciones de estilo ajenas al cambio.
- Comenta decisiones que el código no explica por sí solo, como el sistema de coordenadas, la colocación del pivote o el momento en que se bloquean los clics. Revisa los comentarios al cambiar el comportamiento. Usa unidades visibles en nombres de tiempo y distancia cuando puedan confundirse.
- Guarda los ajustes de cámara, velocidad y tiempos junto al sistema que controlan. Al reemplazar un prototipo por un recurso final, conserva su contrato o actualiza todos sus consumidores.

## Interacción y verificación

- Modela estados explícitos para reposo, caminata, apertura y caída. Durante la caminata, una nueva selección sustituye a la anterior. Al iniciar la apertura, completa una sola transición. Si falla la escena, deja disponible la navegación HTML.
- Los rótulos son enlaces HTML con foco visible y destino real. Conserva el funcionamiento estándar al abrirlos en otra pestaña. Con movimiento reducido, abre la sección directamente.
- Al desmontar el vestíbulo, cancela sus animaciones y observadores, retira los eventos y libera los recursos gráficos que posea. Comprueba también el retorno desde una sección.
- Verifica tipos y compilación con los comandos del proyecto. Para cambios de interacción, prueba las rutas directas, el ratón, el tacto y el teclado según corresponda. Añade pruebas automatizadas donde fijen un contrato o cubran una regresión concreta.
