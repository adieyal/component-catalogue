/**
 * Theme toggle component for light/dark mode switching.
 * Persists preference to localStorage and respects system preference.
 */

const THEME_KEY = 'catalogue-theme';

export type Theme = 'light' | 'dark';

/**
 * Get the initial theme based on localStorage or system preference.
 */
export function getInitialTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Set the theme and persist to localStorage.
 */
export function setTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.setAttribute('data-theme', theme);

  // Also update all catalogue containers
  document.querySelectorAll('[data-catalogue-container]').forEach(el => {
    el.setAttribute('data-theme', theme);
  });
}

/**
 * Toggle between light and dark themes.
 */
export function toggleTheme(): Theme {
  const current = document.documentElement.getAttribute('data-theme') as Theme || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  setTheme(next);
  return next;
}

/**
 * Initialize the theme on page load.
 */
export function initTheme(): Theme {
  const theme = getInitialTheme();
  setTheme(theme);
  return theme;
}

/**
 * Create a theme toggle button element.
 */
export function createThemeToggle(): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'catalogue-theme-toggle';
  button.setAttribute('type', 'button');
  button.setAttribute('aria-label', 'Toggle theme');
  button.setAttribute('title', 'Toggle light/dark theme');

  const updateIcon = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    button.innerHTML = currentTheme === 'light'
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  };

  updateIcon();

  button.addEventListener('click', () => {
    toggleTheme();
    updateIcon();
  });

  return button;
}
