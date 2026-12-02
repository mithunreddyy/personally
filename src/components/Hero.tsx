import { CSSProperties, useEffect, useState } from 'react';

import { toggleTheme } from '../hooks/useTheme';
import { PersonalInfo } from '../types';
import { announce } from './Notice';
import { Tiles } from './Tiles';

const SHORTCUT_KEYS = ['m', 'v', 'd', 't'];
// The name people search for; the profile's own name is the lowercase brand (docs/seo, A-8)
const FULL_NAME = 'Mithun Reddy Sudireddy';

// The name builds once per page load, like the tiles
let built = false;

export function downloadResume(url: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Mithun_Reddy_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** The name in Micro 5, a face drawn on a grid of 1/11 em. Each letter builds up from its bottom row in
    pixel steps, then an amber pixel lands as its full stop */
function Wordmark({ text }: { text: string }) {
  const [build] = useState(() => !built);
  useEffect(() => {
    built = true;
  }, []);
  return (
    <span className="wordmark" data-build={build || undefined} aria-hidden="true">
      {[...text].map((letter, i) => (
        <span key={i} className="wordmark-l" style={{ '--i': i } as CSSProperties}>
          {letter}
        </span>
      ))}
      <span className="wordmark-dot" />
    </span>
  );
}

export function Hero({ personalInfo }: { personalInfo: PersonalInfo }) {
  // M, V, D and T work everywhere on the home page; ⌘K lists them beside their commands
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      const key = e.key.toLowerCase();
      if (!SHORTCUT_KEYS.includes(key) || e.repeat) return;
      if (key === 'm') {
        // Only confirm once the clipboard accepts it, so nothing false is claimed
        navigator.clipboard?.writeText(personalInfo.email).then(() => announce(`Copied ${personalInfo.email}`), () => {});
      } else if (key === 't') {
        toggleTheme();
        announce(document.documentElement.getAttribute('data-theme') === 'light' ? 'Light appearance' : 'Dark appearance');
      } else if (key === 'v') {
        // A blocked popup returns null; only claim the tab opened if it did
        if (window.open(personalInfo.resumeUrl, '_blank')) announce('Resume opened in a new tab');
      } else if (key === 'd') {
        downloadResume(personalInfo.resumeUrl);
        announce('Resume downloading');
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [personalInfo.email, personalInfo.resumeUrl]);

  return (
    <section id="hero" aria-labelledby="start-title" className="start">
      <header className="start-head">
        <h1 id="start-title" className="start-name">
          <Wordmark text={personalInfo.name || 'mithun'} />
          <span className="start-full">{FULL_NAME}</span>
        </h1>
        <p className="start-role">
          {personalInfo.summary.replace(/^a /, 'A ')} By day I work on data pipelines at HSBC.
        </p>
      </header>
      <Tiles />
    </section>
  );
}
