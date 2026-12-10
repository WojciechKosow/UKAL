/** Warianty kolorystyczne strony (demo dla klienta). „noc” = domyślny, bez atrybutu data-theme. */
export const THEMES = [
  { id: 'noc', label: 'Noc', swatch: '#05080f' },
  { id: 'granat', label: 'Granat', swatch: '#0e2a6e' },
  { id: 'grafit', label: 'Grafit', swatch: '#1a1a1d' },
  { id: 'jasny', label: 'Jasny', swatch: '#f5f5f7' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export const THEME_KEY = 'ukal_theme';

/**
 * Uruchamiany w <head> przed pierwszym malowaniem — bez mignięcia domyślnym motywem.
 * `?theme=jasny` w adresie zapisuje wariant (do wysłania klientowi gotowego linku).
 */
export const THEME_INIT = `(function(){try{var q=new URLSearchParams(location.search).get('theme');if(q)localStorage.setItem('${THEME_KEY}',q);var t=localStorage.getItem('${THEME_KEY}');if(t&&t!=='noc')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;
