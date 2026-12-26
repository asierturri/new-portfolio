interface Section {
  title: string;
  en: string;
  href: `/${string}`;
}

export const sections = {
  projects: { title: 'Proyectos', en: 'Projects', href: '/proyectos' },
  about: { title: 'Sobre mí', en: 'About me', href: '/sobre-mi' },
  links: { title: 'Enlaces', en: 'Links', href: '/enlaces' },
} as const satisfies Record<string, Section>;

export const destinations = {
  ...sections,
  menu: { title: 'Menú', en: 'Menu', href: '/#projects' },
};
