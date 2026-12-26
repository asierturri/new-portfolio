# Mapa de notas del vestíbulo

[Centro](#centro) · [Norte](#norte) · [Este](#este) · [Sur](#sur) · [Oeste](#oeste)

Cada tabla se lee como la pantalla, desde **A1** arriba a la izquierda hasta **I7** abajo a la derecha. Las franjas que se ven de las pantallas vecinas figuran en sus propias tablas.

- **Do mayor** con La4 a 440 Hz. El número indica la octava. Centro A4 es Do4 y Centro H4 es Do5.
- **↑ o →** sube una nota. **↓ o ←** baja una. Los pasos en diagonal ↖ y ↘ repiten la misma nota.
- **Cruces.** Desde Centro I4 (Re5), la siguiente baldosa hacia la derecha es Este A4 (Mi5). Al pulsarla suena la nota de destino.

## Para diseñar secretos

Anota cada paso con pantalla, columna y fila. Centro E4 y Centro F5 suenan igual (Sol4). Para una clave melódica puedes comparar el valor de `tileMidi`. Para exigir un recorrido concreto, guarda las coordenadas.

Cuenta las pulsaciones, no las casillas que atraviesa el personaje. Evita los tres ascensores y los botones de idioma y sonido en mitad de una secuencia porque activan otras acciones. El inicio solo marca la posición de partida.

Este documento se genera con `npm run map:notes` desde el plano y el sonido del juego. Para cambiar la guía edita `scripts/write-note-map.mjs`.

## Centro

| Fila |         A          |  B   |          C          |  D   |          E           |  F   |         G          |         H          |         I         |
| ---- | :----------------: | :--: | :-----------------: | :--: | :------------------: | :--: | :----------------: | :----------------: | :---------------: |
| 1    |        Fa4         | Sol4 |         La4         | Si4  |         Do5          | Re5  |        Mi5         |        Fa5         |       Sol5        |
| 2    |        Mi4         | Fa4  |        Sol4         | La4  |         Si4          | Do5  |        Re5         |        Mi5         |        Fa5        |
| 3    |        Re4         | Mi4  | **Fa4**<br>Sobre mí | Sol4 | **La4**<br>Proyectos | Si4  | **Do5**<br>Enlaces |        Re5         |        Mi5        |
| 4    |        Do4         | Re4  |         Mi4         | Fa4  |         Sol4         | La4  |        Si4         |        Do5         |        Re5        |
| 5    |        Si3         | Do4  |         Re4         | Mi4  |         Fa4          | Sol4 |        La4         |        Si4         |        Do5        |
| 6    |        La3         | Si3  |         Do4         | Re4  |         Mi4          | Fa4  |        Sol4        |        La4         |        Si4        |
| 7    | **Sol3**<br>Inicio | La3  |         Si3         | Do4  |         Re4          | Mi4  |        Fa4         | **Sol4**<br>Sonido | **La4**<br>Idioma |

## Norte

| Fila |  A   |  B   |  C   |  D   |  E   |  F   |  G   |  H   |  I   |
| ---- | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: |
| 1    | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  | Sol6 |
| 2    | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  |
| 3    | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  |
| 4    | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  |
| 5    | Si4  | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  |
| 6    | La4  | Si4  | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  |
| 7    | Sol4 | La4  | Si4  | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  |

## Este

| Fila |  A   |  B   |  C   |  D   |  E   |  F   |  G   |  H   |  I   |
| ---- | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: |
| 1    | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  | Sol6 | La6  | Si6  |
| 2    | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  | Sol6 | La6  |
| 3    | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  | Sol6 |
| 4    | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  | Fa6  |
| 5    | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  | Mi6  |
| 6    | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  | Re6  |
| 7    | Si4  | Do5  | Re5  | Mi5  | Fa5  | Sol5 | La5  | Si5  | Do6  |

## Sur

| Fila |  A   |  B   |  C   |  D   |  E   |  F   |  G   |  H   |  I   |
| ---- | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: |
| 1    | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  | Mi4  | Fa4  | Sol4 |
| 2    | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  | Mi4  | Fa4  |
| 3    | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  | Mi4  |
| 4    | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  |
| 5    | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  |
| 6    | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  |
| 7    | Sol2 | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  |

## Oeste

| Fila |  A   |  B   |  C   |  D   |  E   |  F   |  G   |  H   |  I   |
| ---- | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: | :--: |
| 1    | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  | Mi4  |
| 2    | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  | Re4  |
| 3    | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  | Do4  |
| 4    | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  | Si3  |
| 5    | Sol2 | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 | La3  |
| 6    | Fa2  | Sol2 | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  | Sol3 |
| 7    | Mi2  | Fa2  | Sol2 | La2  | Si2  | Do3  | Re3  | Mi3  | Fa3  |
