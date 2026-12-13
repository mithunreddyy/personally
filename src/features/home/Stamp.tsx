import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { PERSONAL_INFO } from '../../constants';

const heart = '01010' + '11111' + '11111' + '01110' + '00100';
const blank = '0'.repeat(25);

function readStamp(search: string) {
  const code = new URLSearchParams(search).get('stamp');
  if (!code || !/^[01][0-9a-f]{6}$/.test(code)) return heart;
  return parseInt(code, 16).toString(2).padStart(25, '0');
}

export function Stamp() {
  const { search } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pixels, setPixels] = useState(heart);
  const [receipt, setReceipt] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => setPixels(readStamp(search)), [search]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const code = parseInt(pixels, 2).toString(16).padStart(7, '0');
  const link = open ? `${window.location.origin}${import.meta.env.BASE_URL}?stamp=${code}#contact` : '';

  function draw(next: string) {
    setPixels(next);
    setReceipt('');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setReceipt('Stamp link copied');
    } catch {
      setReceipt(link);
    }
  }

  return (
    <>
      <button type="button" className="stamp-open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg aria-hidden="true" viewBox="0 0 120 88" fill="currentColor">
          <g transform="rotate(8 78 44)">
            <path fill="var(--tile-cell)" stroke="var(--tile-bg)" strokeWidth="5" strokeDasharray=".1 8" strokeLinecap="round" d="M46 8h64v72H46Z" />
            <path fill="none" stroke="var(--tile-cell-fg)" d="M52 14h52v60H52Z" />
            {[...pixels].map((bit, i) => bit === '1' && (
              <rect key={i} x={58 + i % 5 * 8} y={24 + Math.floor(i / 5) * 8} width="8" height="8" fill="var(--tile-cell-fg)" />
            ))}
          </g>
          <g fill="none" stroke="currentColor" strokeWidth="2" transform="rotate(-12 30 54)">
            {[46, 53, 60].map(y => <path key={y} d={`M3 ${y}q7 -5 14 0t14 0t14 0t14 0`} />)}
          </g>
        </svg>
        <span className="link-line">{pixels === heart ? 'Draw' : 'Edit'} a stamp</span>
      </button>
      <dialog ref={dialog} className="stamp-editor" aria-labelledby="stamp-title"
        onClose={() => { setOpen(false); setReceipt(''); }}
        onKeyDown={event => event.stopPropagation()}>
        {open && <>
          <div className="stamp-actions">
            <h2 id="stamp-title">Draw a stamp</h2>
            <button type="button" className="link-line" onClick={() => dialog.current?.close()}>Done</button>
          </div>
          <p>Tap a square to draw or erase. Choose “Email me” to put the stamp link in a draft.</p>
          <div className="stamp-grid" role="group" aria-label="Stamp pixels"
            onKeyDown={event => {
              const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 };
              const step = steps[event.key];
              if (!step) return;
              event.preventDefault();
              const cells = Array.from(event.currentTarget.querySelectorAll('button'));
              const index = cells.indexOf(event.target as HTMLButtonElement);
              if (Math.abs(step) === 1 && Math.floor(index / 5) !== Math.floor((index + step) / 5)) return;
              cells[index + step]?.focus();
            }}>
            {[...pixels].map((bit, i) => (
              <button type="button" key={i} aria-pressed={bit === '1'}
                aria-label={`Row ${Math.floor(i / 5) + 1}, column ${i % 5 + 1}`}
                onClick={() => draw(pixels.slice(0, i) + (bit === '1' ? '0' : '1') + pixels.slice(i + 1))} />
            ))}
          </div>
          <div className="stamp-actions">
            <button type="button" className="link-line" onClick={() => draw(blank)}>Clear</button>
            <button type="button" className="link-line" onClick={copy}>Copy link</button>
            <a className="link-line" href={`mailto:${PERSONAL_INFO.email}?body=${encodeURIComponent(link)}`}>Email me</a>
          </div>
          <p role="status">{receipt}</p>
        </>}
      </dialog>
    </>
  );
}
