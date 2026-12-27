export const languages = ['es', 'en'] as const;
export type Language = (typeof languages)[number];
const key = 'portfolio-language';

export function currentLanguage(): Language {
  return document.documentElement.lang === 'en' ? 'en' : 'es';
}

export function applyLanguage(language: Language) {
  document.documentElement.lang = language;
  for (const node of document.querySelectorAll<HTMLElement>('[data-en]')) {
    node.dataset.es ??= node.textContent ?? '';
    node.textContent = language === 'en' ? node.dataset.en! : node.dataset.es;
  }
  const button = document.querySelector<HTMLButtonElement>('[data-language]');
  if (button) {
    button.hidden = false;
    const label = language === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish';
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  const nav = document.querySelector('nav');
  nav?.setAttribute(
    'aria-label',
    language === 'en' ? 'Portfolio sections' : 'Secciones del portfolio',
  );
  const heading = document.querySelector('[data-section-heading]');
  if (heading) document.title = heading.textContent + ' | Portfolio';
  document.dispatchEvent(new Event('portfolio-language'));
}

export function setupLanguage() {
  function restore() {
    try {
      applyLanguage(localStorage.getItem(key) === 'en' ? 'en' : 'es');
    } catch {
      applyLanguage(currentLanguage());
    }
  }
  restore();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restore();
  });
  document.addEventListener('click', (event) => {
    const button =
      event.target instanceof Element &&
      event.target.closest('[data-language]');
    if (button && !button.closest('[data-ready]')) toggleLanguage();
  });
}

export function toggleLanguage() {
  const language = currentLanguage() === 'es' ? 'en' : 'es';
  try {
    localStorage.setItem(key, language);
  } catch {
    // Switching still works on this page when storage is blocked.
  }
  applyLanguage(language);
}
