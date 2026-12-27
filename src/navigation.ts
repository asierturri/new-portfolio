import { sitePath } from './paths.ts';

interface Section {
  title: string;
  en: string;
  href: `/${string}`;
}

export const sections = {
  projects: {
    title: 'Proyectos',
    en: 'Projects',
    href: sitePath('/proyectos'),
  },
  about: { title: 'Sobre mí', en: 'About me', href: sitePath('/sobre-mi') },
  links: { title: 'Enlaces', en: 'Links', href: sitePath('/enlaces') },
} as const satisfies Record<string, Section>;

export function menuHref(room: keyof typeof sections) {
  return sitePath(`/#${room}`);
}

export const destinations = {
  ...sections,
  menu: { title: 'Menú', en: 'Menu', href: menuHref('projects') },
};
