# Portfolio

Portfolio personal con un vestíbulo que conecta las secciones de proyectos, biografía y enlaces.

## Desarrollo

Usa Node.js 22.23.4 o posterior y npm 9.6.5 o posterior. Instala las dependencias con `npm ci`. En Windows, usa `npm.cmd` si PowerShell bloquea el script `npm.ps1`.

| Comando                | Resultado                              |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Servidor de desarrollo                 |
| `npm run check`        | Comprobación de tipos y archivos Astro |
| `npm run build`        | Sitio estático en `dist/`              |
| `npm run preview`      | Vista previa local de la compilación   |
| `npm run format`       | Aplica el formato de Prettier          |
| `npm run format:check` | Comprueba el formato                   |

La portada y las secciones viven en `src/pages/`. Sus nombres y destinos se editan en `src/navigation.ts`. El estado del proyecto está en [ROADMAP.md](ROADMAP.md) y las convenciones de trabajo están en [AGENTS.md](AGENTS.md).
