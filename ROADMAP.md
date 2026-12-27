# Roadmap del portfolio de Asier Turrillo

El portfolio tiene dos entradas. Desde el CV se podrá abrir directamente la ficha de un juego o una aplicación. Desde la portada se puede elegir una sección de inmediato o descubrir que el suelo entero es jugable. La exploración y los secretos son opcionales.

**Estado actual.** La base y el vestíbulo de escritorio funcionan. Proyectos tiene una sala jugable y un catálogo de demostración. Faltan el catálogo definitivo, las fichas individuales, la biografía y los enlaces reales. La composición específica de móvil queda aplazada.

**Siguiente entrega.** Completar el recorrido de un proyecto real desde el listado hasta su ficha y comprobar que la URL funciona al abrirla directamente. Después, ampliar el catálogo con el mismo formato.

## Fase 0. Base del repositorio · completada

- [x] Configurar Astro estático, TypeScript estricto, Prettier, pruebas con Node y archivo de bloqueo de npm.
- [x] Compartir la estructura de página en `BaseLayout` y `SectionLayout`, con regreso al vestíbulo.
- [x] Generar `/`, `/proyectos`, `/sobre-mi` y `/enlaces`. Centralizar los títulos y destinos en `src/navigation.ts`.

**Verificación.** Se comprobó la instalación con `npm ci`, la compilación y el acceso directo a las cuatro rutas. El [README](README.md) contiene los comandos de desarrollo.

## Fase 1. Vestíbulo jugable · completada

- [x] Construir cinco pantallas en cruz. El centro contiene los tres accesos. Las cuatro exteriores están vacías y solo conectan con el centro. El minimapa indica la posición actual.
- [x] Iluminar la baldosa de destino bajo el cursor. Al pulsar, suena la nota de la baldosa y la piedra baja 0,34 unidades, se mantiene 55 ms y regresa a su altura en un ciclo de 320 ms.
- [x] Mantener Do mayor continuo entre pantallas. Generar el [mapa de notas](docs/mapa-de-notas.md) con `npm run map:notes` para diseñar secretos fuera del sitio público.
- [x] Caminar en línea recta al centro elegido. Una nueva selección cambia el rumbo desde la posición actual. Cruzar pulsando una baldosa visible de la pantalla contigua. El vacío y las diagonales inaccesibles no responden.
- [x] Al seleccionar una sección, llegar al centro del ascensor, levitar y descender. Bloquear los nuevos destinos durante el descenso y navegar una sola vez.
- [x] Conservar los enlaces HTML durante la carga y si falla la escena. Admitir teclado, clic con modificadores y entrada directa con movimiento reducido.

**Criterio cumplido.** Desde la portada se puede llegar a cada sección y volver. También se puede recorrer el mapa sin entrar en ninguna sección.

## Fase 2. Contenido y enlaces para el CV · en curso

- [x] Conectar los tres ascensores con sus páginas y preparar el espacio para contenido en `SectionLayout`.
- [x] Cambiar entre español e inglés con la baldosa de dos caras abajo a la derecha. Girar de izquierda a derecha mientras los tres ascensores bajan y suben con tiempos aleatorios escalonados, cambiar los rótulos en el fondo y subir con el personaje si está encima. Comprobar los tres destinos, la recarga y el regreso al vestíbulo en Edge.
- [x] Compartir la escala de cámara entre salas. Fundir a negro tras salir, revelar la nueva sala y bajar la plataforma junto al personaje. Verificado en Edge en ambos sentidos con baldosas de 96 px de ancho a 1056 × 594.
- [x] Conectar la llegada E7 de Proyectos, los mandos F7 y el ascensor Menú D7 con regreso a E3 del vestíbulo. El cristal admite cruces con pasos propios y rechaza destinos.
- [x] Mostrar una lista bilingüe y detalles en la pantalla 3D mientras el personaje está sentado. Compartir las tres entradas provisionales de `src/projects/catalog.ts` con la alternativa HTML.
- [x] Abrir Sobre mí y Enlaces como salas de baldosas. El personaje se acerca al cartel de piedra con reloj de arena para leer «Work in progress». El panel centrado se dibuja debajo del cursor 3D. Cerrar o Escape devuelve el control. Menú en D7 regresa al ascensor de origen.
- [ ] Reunir datos y recursos reales de un primer proyecto. Definir un identificador estable, título, descripción, aportación personal, tecnologías y enlaces o medios disponibles.
- [ ] Migrar el catálogo provisional a una fuente común para el listado y las fichas con URL propia. Se propone una colección de Astro en `src/content/projects/` y la ruta `src/pages/proyectos/[slug].astro`. Ninguna de las dos existe todavía.
- [ ] Mostrar una ficha completa, con título de página propio, enlace compartible y regreso al listado. Verificar acceso desde el CV, recarga y navegación sin JavaScript.
- [ ] Incorporar el resto de juegos y software, la biografía y los perfiles reales. Documentar cómo añadir un proyecto.

**Salida.** Cada proyecto publicado tiene una URL estable y suficiente contexto para entender qué hizo Asier. La escena no es un requisito para consultar el contenido. Mantener la lectura en HTML al ampliar la consola de Proyectos.

## Fase 3. Dirección visual, sonido y movimiento · escritorio implementado

- [x] Fijar la cámara ortográfica en 16:9. Cada pantalla contiene 9 × 7 baldosas propias y muestra parte de las vecinas disponibles. Conservar el encuadre al cambiar el tamaño de la ventana.
- [x] Mantener el dithering Bayer de 4 × 4 sobre 528 × 297 píxeles lógicos. El lienzo de 1056 × 594 permite mayor definición en los rótulos. CSS escala el conjunto y centra los márgenes negros.
- [x] Tallar letras de trazo vectorial grueso en los tres ascensores de piedra gris. Comprobar la legibilidad en reposo y al seleccionar el ascensor.
- [x] Grabar PORTFOLIO, ASIER y TURRILLO en pixel art de 5 × 7 a razón de una letra por baldosa. Situar Sobre mí, Proyectos y Enlaces en la misma fila entre el título y el nombre. Mantener el encabezado para lectores de pantalla.
- [x] Unificar el grosor de las baldosas, incluidos los cantos visibles al bajar los ascensores. Oscurecer los laterales hacia el vacío y atenuar gradualmente las pantallas laterales durante los cruces.
- [x] Bajar el suelo sur al desplazarse al este u oeste para que no oculte el canto inferior de la columna visible del vestíbulo.
- [x] Elevar las baldosas de sonido e idioma, girarlas rígidamente sobre el suelo y volver a encajarlas. El degradado sigue la altura del bloque.
- [x] Mostrar el grosor solo hacia abajo. Mantener el mismo tono oscuro en los cantos del suelo, los ascensores y los controles giratorios. Distribuir cinco grabados geométricos simétricos de bajo contraste entre las baldosas lisas con posiciones estables en las cinco pantallas.
- [x] Marcar el punto de clic con un rombo hueco sin emisión de luz. El terminal activo conserva su flecha.
- [x] Mantener el humanoide sin rostro apenas visible en la esquina inferior izquierda. La sombra pertenece al lugar y vuelve a afectarle al regresar. Animar respiración, balanceo, articulaciones y apoyo de los pies.
- [x] Grabar texto e iconos en los accesos con surcos más profundos sobre piedra clara, sin emisión de luz. La plataforma levita sin cables y baja con el personaje.
- [x] Separar los pasos de piedra de los golpes de plataforma. Alternar el peso del talón y añadir un roce tenue de suela, conservando el paso de cristal.
- [x] Activar un ambiente grave y tenue tras la primera pulsación válida. Sincronizar los pasos con los apoyos, el roce de piedra con la subida y bajada, los giros y los golpes de encaje con cada llegada. Pausar el audio al ocultar la pestaña.
- [x] Silenciar todo el audio con la baldosa de altavoz H7, junto a la bandera I7. Compartir el giro sin mover los ascensores y recordar la preferencia en el navegador.
- [x] Acompañar el giro con un roce grave y dos golpes suaves al soltar y encajar la baldosa. Atenuar los movimientos simultáneos de las plataformas traducidas.
- [x] Apagar el roce de piedra y el giro al terminar la animación. En Edge, al cambiar de español a inglés y volver, solo el canal ambiental conservó volumen tras 800 ms de reposo.
- [ ] Opcional. Probar un secreto en una pantalla exterior, como una baldosa que revele la historia de un prototipo descartado. Mantener el acceso principal independiente de este descubrimiento.

**Salida.** El aspecto y las interacciones se mantienen entre ventanas de escritorio. El secreto es una posibilidad futura y no bloquea la publicación.

## Fase 4. Accesibilidad, rendimiento y regresiones · en curso

- [x] Probar en Edge los accesos con ratón, teclado y tacto simulado, la preferencia de movimiento reducido, el regreso y la navegación HTML sin JavaScript o tras perder el contexto WebGL.
- [x] Verificar la resolución fija en ocho tamaños de ventana, incluidos 800 × 600, 1920 × 1080 y 2560 × 1080. Comprobar alineación de los tres enlaces y comparar capturas con la misma superficie visible y márgenes distintos.
- [x] Probar un cambio de tamaño durante la marcha, el cruce y el descenso, incluido un recorrido con densidad de pantalla doble. Comprobar que los márgenes no activan destinos.
- [ ] Observar una primera visita sin instrucciones. Comprobar si se reconocen los tres accesos y si se descubre la exploración libre.
- [ ] Medir carga, fluidez, coste en reposo y consumo de recursos tras varias visitas. Verificar foco, contraste y navegación de las futuras fichas.
- [ ] **Móvil, aplazado.** Diseñar la disposición específica de pantalla estrecha, revisar los tamaños táctiles y medir en un dispositivo real. Hoy se escala la misma composición de escritorio incluso en vertical.

**Salida.** Documentar las mediciones y los recorridos verificados en los dispositivos admitidos. El tacto simulado solo acredita la interacción probada.

## Fase 5. Publicación y relevo · pendiente

**Preparación de GitHub Pages.** Se añadió el flujo de despliegue desde `main`, el prefijo de rutas y la verificación de referencias de las cuatro páginas generadas. Las compilaciones locales con y sin prefijo y las pruebas de Node pasan. Quedan pendientes la activación de Pages, el primer despliegue y la comprobación de la URL pública. El procedimiento está en el [README](README.md).

- [ ] Revisar contenido definitivo, permisos de los recursos, metadatos y enlaces. Elegir alojamiento y documentar el proceso de publicación.
- [ ] Publicar cuando esté autorizado. Desde la URL pública comprobar las cuatro rutas actuales y una ficha enlazada desde el CV.
- [ ] Actualizar el README con el flujo de mantenimiento y registrar aquí las tareas abiertas.

**Salida.** El portfolio está publicado y las URLs del CV abren las fichas correctas.

## Última verificación local

Se comprobó en Edge el marco con el monitor encendido y apagado. El bisel interior sombrea la piedra para dar profundidad al cristal. El contorno curvo se suaviza antes de aplicar la misma trama Bayer y la misma paleta que en las baldosas. La junta exterior separa el marco del suelo.

Proyectos tiene una luz ambiental más tenue. En Edge se verificó que al encender el monitor se iluminan el marco, las baldosas cercanas, la mesa y el personaje, con una luz independiente sobre los controles de sonido e idioma. La sombra inicial se limita al vestíbulo central.

La baldosa de llegada en E7 es de piedra lisa. El acceso del vestíbulo mantiene su rótulo bilingüe.

El terminal usa 400 × 245 píxeles lógicos y una textura de 1600 × 980. La lista y las fichas comparten las dimensiones de los controles con la capa HTML.

La consola curva el cristal y las líneas de barrido, con sombra en el borde interior. El puntero y las zonas de selección comparten la misma curvatura. Se verificó en Edge con ratón, teclado y tacto simulado.

En Proyectos, la textura de 1088 × 784 se compone sobre el cristal con líneas de barrido, reflejo y sombreado periférico. Se comprobó en Edge a 1920 × 1080 el listado, el detalle, el cambio de idioma y el regreso al menú.

El descenso combina aire filtrado y un zumbido grave que se atenúan al frenar. Se midieron por separado el sonido de llegada y el golpe de frecuencias medias en Edge con reproducción automática restringida. Ambos dieron señal en los dos sentidos del viaje, sin recrear el contexto de audio.

La consola usa texto monoespaciado, apertura y cierre de tubo y sonidos de navegación. En Edge se verificaron ambas lenguas, teclado, ratón y tacto simulado. Con reproducción automática restringida se midió señal durante el descenso y el impacto. El intercambio de salas conserva el contexto de audio activo.

El ascensor entra desde fuera del encuadre tras el fundido y baja en 1,55 s. En Edge se verificó en ambos sentidos la activación del roce durante el descenso y un único impacto con resonancia grave de 240 ms al encajar.

Pasaron `npm test` (28 pruebas), `npm run format:check` y `npm run build` con las cuatro páginas estáticas. Las comprobaciones de ventana y navegación se ejecutaron en Edge sobre una vista previa de producción. Las pruebas de Node cubren las reglas del plano, el movimiento, los ascensores, las conexiones, los pasos y las notas. En Edge se verificaron Do4 con ratón, La4 con tacto simulado y Mi5 al cruzar al este. También se comprobó el silencio con ratón, teclado y tacto simulado, incluida la persistencia tras recargar y volver de Proyectos. Los pasos de navegador se describen en [AGENTS.md](AGENTS.md).

En Proyectos se comprobó el recorrido desde la portada hasta el ascensor de vuelta, la lista y sus detalles, la navegación con teclado, el tacto simulado, el movimiento reducido y el acceso sin JavaScript. El monitor ocupa B1–H6. Las 42 posiciones de cristal se pueden atravesar sin admitir destinos. Pulsar la pantalla apagada no activó ninguna nota.
