import { useEffect, useState } from 'react';

import { PERSONAL_INFO } from '../constants';
import { TransitionLink } from '../shared/List';

/** The end of every page: the way home (away from home), the ways to reach me, and who the site belongs to, on one
    quiet line. Places are not repeated here: the tiles and each band's back link are the navigation. The command
    menu's Connect lands on id="contact" */
export function SiteFooter({ pathname }: { pathname: string }) {
  // The server can't know the keyboard, so it draws ⌘K and a PC's visitor sees Ctrl K once the page is up
  const [keys, setKeys] = useState('⌘K');
  useEffect(() => {
    if (!/mac|iphone|ipad/i.test(navigator.platform)) setKeys('Ctrl K');
  }, []);
  const { name, email, github, linkedin, resumeUrl } = PERSONAL_INFO;
  const contacts = [
    { label: 'Email', href: `mailto:${email}`, aria: `Email ${email}` },
    { label: 'GitHub', href: `https://github.com/${github}`, aria: 'GitHub (opens in a new tab)' },
    { label: 'LinkedIn', href: `https://linkedin.com/in/${linkedin}`, aria: 'LinkedIn (opens in a new tab)' },
    { label: 'CV PDF', href: resumeUrl, aria: 'CV PDF, opens in a new tab' },
  ];
  return (
    <footer id="contact" className="foot print:hidden">
      <div className="foot-id">
        {pathname !== '/' && (
          <TransitionLink to="/" className="foot-mark" aria-label="mithun, the start">
            <span aria-hidden="true">mithun</span>
          </TransitionLink>
        )}
        <p className="foot-legal">
          © {__BUILD_YEAR__} {name}
        </p>
      </div>
      <ul className="foot-contacts" aria-label="Contact">
        {contacts.map(c => (
          <li key={c.label}>
            <a href={c.href} className="foot-contact" aria-label={c.aria} {...(c.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}>
              {c.label}
            </a>
          </li>
        ))}
        <li className="foot-palette">
          <button type="button" className="foot-contact" onClick={() => window.dispatchEvent(new Event('open-command-palette'))} aria-label="Open the command menu">
            Menu<kbd className="foot-keys">{keys}</kbd>
          </button>
        </li>
      </ul>
    </footer>
  );
}
