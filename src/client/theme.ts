export type ThemePreference = 'light' | 'dark';

const THEME_STORAGE_KEY = 'fontwars-theme';
const LEGACY_THEME_KEYS = ['fontWars-theme', 'fontwars-theme-preference'] as const;
const DEFAULT_THEME: ThemePreference = 'light';

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark';
}

/** Read the saved theme, falling back safely when storage is unavailable. */
export function getSavedTheme(): ThemePreference {
  if (typeof window === 'undefined') return DEFAULT_THEME;

  try {
    const current = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(current)) return current;

    for (const key of LEGACY_THEME_KEYS) {
      const legacy = window.localStorage.getItem(key);
      if (isThemePreference(legacy)) return legacy;
    }
  } catch {
    // Storage can be unavailable in privacy-restricted webviews.
  }

  return DEFAULT_THEME;
}

/** Apply a theme consistently to the document and body for existing CSS. */
export function applyTheme(theme: ThemePreference): ThemePreference {
  if (typeof document === 'undefined') return theme;

  const elements = [document.documentElement, document.body].filter(
    (element): element is HTMLElement => element instanceof HTMLElement,
  );

  for (const element of elements) {
    element.dataset.theme = theme;
    element.classList.toggle('theme-dark', theme === 'dark');
    element.classList.toggle('theme-light', theme === 'light');
    // Keep the conventional `dark` class synchronized for older selectors.
    element.classList.toggle('dark', theme === 'dark');
  }

  return theme;
}

/** Persist and immediately apply the selected appearance. */
export function saveTheme(theme: ThemePreference): ThemePreference {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Theme still applies for the current session when storage is blocked.
    }
  }

  return applyTheme(theme);
}

/** Apply the persisted preference during app startup. */
export function applySavedTheme(): ThemePreference {
  return applyTheme(getSavedTheme());
}
