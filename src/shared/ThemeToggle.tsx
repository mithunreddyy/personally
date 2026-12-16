import { toggleTheme, useTheme } from './useTheme';

/** The appearance as an icon: a moon while dark, a sun while light. It sits in the home page's tile bar and in
    every band's top corner, so there is no header to hold it. The name and what it switches to are in the
    label, and in a tooltip */
export function ThemeToggle() {
  const { theme } = useTheme();
  const label = `${theme === 'dark' ? 'Dark' : 'Light'} appearance. Switch to ${theme === 'dark' ? 'light' : 'dark'}`;
  return (
    <button type="button" onClick={toggleTheme} className="chip theme-chip print:hidden" aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {theme === 'dark' ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
