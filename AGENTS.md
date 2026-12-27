# Guía de trabajo del portfolio

Este es el portfolio de Asier Turrillo. Lee [ROADMAP.md](ROADMAP.md) antes de elegir una tarea y [README.md](README.md) para arrancar el proyecto. El vestíbulo de escritorio ya es jugable. El siguiente trabajo de contenido corresponde a la fase 2. El diseño específico para móvil está aplazado.

## Flujo de trabajo

1. Revisa el estado de Git, las instrucciones más cercanas y el código del recorrido afectado. Conserva los cambios en curso.
2. Relaciona el cambio con una fase y un resultado observable. Respeta las decisiones vigentes salvo que el usuario pida modificarlas.
3. Haz cambios pequeños y revisables. Termina un recorrido antes de extenderlo. Mantén las rutas públicas y los contratos de contenido al refactorizar.
4. Ejecuta las comprobaciones pertinentes y prueba el recorrido desde su entrada habitual. Actualiza el roadmap con evidencia del avance. Para el relevo indica qué funciona, qué verificaste y qué queda pendiente. Si cambian las convenciones o los comandos, actualiza esta guía o el README.

## Responsabilidades del código

| Ubicación | Responsabilidad |
| --- | --- |
| `src/pages/`, `src/layouts/` y `src/navigation.ts` | HTML, rutas, títulos, destinos y regreso al vestíbulo. Las páginas de contenido deben abrir directamente. |
| `src/components/lobby/` | Enlaces accesibles, alternativa HTML, minimapa y controles de teclado. |
| `src/lobby/lobby.ts`, `controls.ts` y `overlay.ts` | Ciclo de vida, controles, sincronización entre DOM y escena y navegación. |
| `floorPlan.ts`, `screens.ts` y `motion.ts` | Encuadre, cuadrícula, vecinos, destino, tiempos y estados del personaje. |
| `scene.ts`, `dither.ts` y `lighting.ts` | Cámara, proyección del puntero, recursos Three.js, luz y posprocesado. |
| `lettering.ts`, `engraving.ts` e `inscription.ts` | Trazos vectoriales, relieve de las baldosas y distribución del nombre. |
| `room.ts`, `lift.ts` y `liftLabel.ts` | Suelo y plataformas grabadas. Los iconos se comparten con el HTML desde `icons.ts`. |
| `character.ts`, `gait.ts`, `tileMotion.ts` y `tileSound.ts` | Personaje, articulaciones, confirmación visual y sonido de cada selección. |
| `src/projects/` | Catálogo bilingüe, mesa, pantalla 3D y sus controles. Comparte las dimensiones de la textura y de los botones HTML mediante `displayLayout.ts`. |

Los módulos sin ruta completa están en `src/lobby/`. Carga Three.js en las cuatro rutas mediante `Stage.astro`. `RoomContent.astro` contiene las vistas de cada sala. Sobre mí y Enlaces tienen un cartel central en E4, punto de lectura en E5 y un único control de suelo en D7 para regresar al ascensor de origen. Al implementar las fichas, usa una fuente común para listado y detalle, con datos reales y slugs estables. Conserva la lectura y navegación sin la escena.

## Estilo y legibilidad

- Usa TypeScript estricto. Prefiere funciones con un propósito claro, parámetros cortos y tipos explícitos en los límites entre módulos. Evita `any` y las aserciones que oculten datos sin validar.
- Escribe identificadores y comentarios en inglés y ofrece la interfaz en español e inglés. Conserva los títulos en `src/navigation.ts` y la selección de idioma en `src/language.ts`. Usa nombres del dominio como `destination`, `target` y `descending`. Indica unidades de tiempo y distancia cuando puedan confundirse.
- Usa sangría de dos espacios, espacios en blanco entre responsabilidades y el formateador del proyecto. Evita refactorizaciones de estilo ajenas al cambio.
- Divide los módulos por motivos de cambio. Mantén juntas las funciones pequeñas que colaboran. Extrae una abstracción cuando simplifique un caso real. Separa la entrada, las reglas de movimiento, el renderizado y la navegación.
- Comenta decisiones que el código no explique, como las coordenadas, la proyección y los bloqueos de entrada. Revisa esos comentarios al cambiar el comportamiento. Guarda cada ajuste junto al sistema que controla.

## Contrato de escritorio

- `floorPlan.ts` define la resolución lógica de 528 × 297 y la proporción 16:9. El plano XZ usa baldosas de dos unidades y la altura corresponde a Y. Cada pantalla tiene 9 columnas y 7 filas propias. El encuadre deja visibles las baldosas contiguas.
- `dither.ts` usa un renderizado intermedio de 1056 × 594 para conservar la nitidez de los rótulos. En Proyectos, la composición final de 2112 × 1188 permite más detalle en el cristal. En el renderizado intermedio, cada bloque de 2 × 2 representa un píxel de la escena. Mantén la trama Bayer y la paleta monocromática independientes del tamaño de ventana y de la densidad del dispositivo.
- Al redimensionar, escala el contenedor completo con CSS, conserva su proporción y centra los márgenes negros. No recrees el mundo ni alteres la marcha, la pantalla, la cámara o el descenso. Calcula el puntero con el rectángulo real del lienzo. Alinea los enlaces por porcentaje respecto al mismo marco.
- Conserva una letra por baldosa en PORTFOLIO, ASIER y TURRILLO. Usa la matriz pixel art de 5 × 7 para el nombre y el título, y trazos vectoriales para los ascensores. Reserva la baldosa inferior derecha del centro para el selector de idioma de dos caras. Eleva los controles antes de girar de izquierda a derecha y bájalos sin deformar la piedra. Sortea los tiempos de bajada y subida una vez por giro, separa las llegadas y sincroniza al personaje con su propia plataforma. Cambia las etiquetas cuando estén ocultas. Usa trazo grueso y comprueba la cobertura de los glifos al cambiar el texto. El encabezado de la portada es accesible y no se superpone al suelo. Mantén la misma composición en ventanas estrechas hasta abordar la tarea de móvil.
- En Proyectos reserva las siete columnas de B a H y las seis filas de 1 a 6 para el cristal. Permite cruzarlo sin marcar destinos dentro. El asiento de F7 controla la pantalla. Menú en D7 devuelve a E3 del vestíbulo. Verifica las dos vistas del terminal en ambos idiomas y la lectura sin WebGL.
- El suelo termina en el vacío con laterales que se oscurecen. La sombra de la esquina inicial depende de la posición en el mundo. El personaje debe seguir siendo ligeramente visible y oscurecerse al volver.

## Interacción y ciclo de vida

- Comparte el cálculo de destino entre resaltado, clic, pulsación y nota. Ignora el vacío y los márgenes. El clic válido genera una nota breve de Web Audio. Si el sonido falla, la navegación sigue disponible.
- El movimiento es recto hasta el centro elegido. Usa estados explícitos de reposo, marcha, cruce, cambio de idioma, descenso y fin. Durante la marcha se puede cambiar de rumbo al instante. Bloquea nuevas órdenes durante el cruce y el descenso. Cada descenso finalizado navega una vez.
- Las pantallas forman una cruz. Para pasar a otra se pulsa una baldosa vecina visible. El minimapa refleja la pantalla activa. Conserva Tab y Enter para los controles de salida y enlaces.
- Los tres accesos comparten el ascensor. La plataforma tiene letras e iconos tallados en profundidad sin emisión de luz. Cuando el personaje llega, la plataforma levita y desciende con él. Mantén ambos a la misma altura.
- Los enlaces HTML conservan destino real, nombre accesible, foco visible y clics modificados. Los rótulos visibles pertenecen al mundo 3D cuando la escena está lista. Si tarda o falla WebGL, deja visible y utilizable el HTML.
- Con movimiento reducido, entra directamente en las secciones y cambia de baldosa o pantalla sin animar. Suspende el parpadeo y la respiración en reposo. Al ocultar la pestaña, detén el trabajo en reposo.
- Al desmontar, cancela animaciones y temporizadores, desconecta observadores si existen, retira eventos y libera geometrías, materiales, texturas, recursos de renderizado y audio. Comprueba el retorno desde una sección.

## Verificación y relevo

- Ejecuta `npm test`, `npm run format:check` y `npm run build`. La compilación incluye `astro check`. En PowerShell usa `npm.cmd` si la política local bloquea `npm.ps1`. Añade pruebas que fijen contratos o cubran regresiones concretas.
- Para cambios de encuadre usa una ventana 16:9, otra más ancha y otra más alta. Comprueba dimensiones internas, grabados, minimapa, centro de los tres enlaces y márgenes inactivos. Con movimiento reducido compara la misma escena a igual escala. Redimensiona también durante la marcha, el cruce y el descenso.
- Para cambios de interacción prueba ratón, teclado y tacto según corresponda. Incluye cambios rápidos de destino, regreso, rutas directas y las alternativas sin JavaScript, sin WebGL y con movimiento reducido. Distingue las comprobaciones manuales de las pruebas automáticas y el tacto simulado de una prueba en móvil físico.
