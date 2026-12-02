import { toggleTheme, useTheme } from '../hooks/useTheme';

/** The appearance, said in words: a ring for dark, a filled dot for light. It sits in the home page's tile
    bar and in every band's top corner, so there is no header to hold it */
export function ThemeToggle() {
  const { theme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="chip theme-chip print:hidden"
      aria-label={`${theme} appearance. Switch to ${theme === 'dark' ? 'light' : 'dark'}`}
    >
      <span className="theme-dot" aria-hidden="true" />
      {theme}
    </button>
  );
}
