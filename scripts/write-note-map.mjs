import { mkdir, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { createFloorPlan, tileSize } from '../src/lobby/floorPlan.ts';
import { directions, origin, screenIds } from '../src/lobby/screens.ts';
import { tileMidi } from '../src/lobby/tileSound.ts';

const plan = createFloorPlan();
const notes = ['Do', '', 'Re', '', 'Mi', 'Fa', '', 'Sol', '', 'La', '', 'Si'];
const columns = Array.from({ length: 1 + (2 * plan.maxX) / tileSize }, (_, i) =>
  String.fromCharCode(65 + i),
);
const landmarks = [
  [plan.start, 'Inicio'],
  [plan.flag, 'Idioma'],
  [plan.mute, 'Sonido'],
  [plan.lifts.about.center, 'Sobre mí'],
  [plan.lifts.projects.center, 'Proyectos'],
  [plan.lifts.links.center, 'Enlaces'],
];

function cell(x, z) {
  const midi = tileMidi({ x, z });
  const note = notes[midi % 12] + (Math.floor(midi / 12) - 1);
  const landmark = landmarks.find(([point]) => point.x === x && point.z === z);
  return landmark ? `**${note}**<br>${landmark[1]}` : note;
}

function grid(screen) {
  const center = origin(screen, plan);
  const title = screen === 'center' ? 'Centro' : directions[screen].label;
  const rows = [
    `## ${title}`,
    '',
    ['Fila', ...columns].join('|'),
    ['---', ...columns.map(() => ':---:')].join('|'),
  ];
  for (let dz = -plan.maxZ; dz <= plan.maxZ; dz += tileSize) {
    const row = 1 + (dz + plan.maxZ) / tileSize;
    const cells = columns.map((_, i) =>
      cell(center.x - plan.maxX + i * tileSize, center.z + dz),
    );
    rows.push([row, ...cells].join('|'));
  }
  return rows.join('\n');
}

const guide = `# Mapa de notas del vestíbulo

[Centro](#centro) · [Norte](#norte) · [Este](#este) · [Sur](#sur) · [Oeste](#oeste)

Cada tabla se lee como la pantalla, desde **A1** arriba a la izquierda hasta **I7** abajo a la derecha. Las franjas que se ven de las pantallas vecinas figuran en sus propias tablas.

- **Do mayor** con La4 a 440 Hz. El número indica la octava. Centro A4 es Do4 y Centro H4 es Do5.
- **↑ o →** sube una nota. **↓ o ←** baja una. Los pasos en diagonal ↖ y ↘ repiten la misma nota.
- **Cruces.** Desde Centro I4 (Re5), la siguiente baldosa hacia la derecha es Este A4 (Mi5). Al pulsarla suena la nota de destino.

## Para diseñar secretos

Anota cada paso con pantalla, columna y fila. Centro E4 y Centro F5 suenan igual (Sol4). Para una clave melódica puedes comparar el valor de \`tileMidi\`. Para exigir un recorrido concreto, guarda las coordenadas.

Cuenta las pulsaciones, no las casillas que atraviesa el personaje. Evita los tres ascensores y los botones de idioma y sonido en mitad de una secuencia porque activan otras acciones. El inicio solo marca la posición de partida.

Este documento se genera con \`npm run map:notes\` desde el plano y el sonido del juego. Para cambiar la guía edita \`scripts/write-note-map.mjs\`.
`;

const directory = new URL('../docs/', import.meta.url);
await mkdir(directory, { recursive: true });
const markdown = [guide, ...screenIds.map(grid)].join('\n\n');
await writeFile(
  new URL('mapa-de-notas.md', directory),
  await format(markdown, { parser: 'markdown' }),
);
