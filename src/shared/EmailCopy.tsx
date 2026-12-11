import { Check, Copy } from './Icons';
import { useEffect, useRef, useState } from 'react';

/** Mail link with a small copy button beside it, kept on one line, and the copy receipt as a line under them */
export function EmailCopy({ email }: { email: string }) {
  // The receipt names the moment of the copy, so it says more than a tick: it was this address, just now
  const [copied, setCopied] = useState<string | null>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard blocked: leave the icon unchanged rather than claim a copy
      return;
    }
    setCopied(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }));
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(null), 4000);
  };

  return (
    <span>
      <span className="whitespace-nowrap">
        <a href={`mailto:${email}`} className="link-line hit-44">
          {email}
        </a>
        <button
          type="button"
          onClick={copyEmail}
          aria-label={`Copy email address ${email}`}
          title="Copy email"
          className="inline-flex items-center justify-center w-11 h-11 -my-3 align-middle text-current opacity-80 hover:opacity-100 focus-visible:opacity-100 transition-opacity print:hidden"
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        </button>
      </span>
      <span role="status" className="block font-sans text-[13px] font-normal leading-5 tracking-normal min-h-5 pt-1 print:hidden">
        {copied ? `Copied ${email}, ${copied}` : ''}
      </span>
    </span>
  );
}
