import { useEffect, useRef } from 'react';
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';

import type { Experience } from '../../types';
import { printLines } from '../../shared/print';

// Three and CSS matrix3d both use column-major matrices. Keep the dates as selectable HTML.
const folded = new Quaternion().setFromEuler(new Euler(-0.26, 0.28, 0));
const facing = new Quaternion();
const duration = 420;
const frames = Array.from({ length: 21 }, (_, i) => {
  const t = i / 20;
  const turn = folded.clone().slerp(facing, t);
  const lift = Math.sin(Math.PI * t);
  const position = new Vector3(0, -4 * lift, t * 15 + lift * 22);
  const matrix = new Matrix4().compose(position, turn, new Vector3(1, 1, 1));
  return { transform: `matrix3d(${matrix.elements.join(',')})` };
});

export function TimelineJob({ job, current }: { job: Experience; current: boolean }) {
  const plate = useRef<HTMLSpanElement>(null);
  const [month, year] = job.period.split(' ');
  const expandable = job.highlights.length > 0;

  useEffect(() => {
    const el = plate.current;
    if (!el || !expandable || !el.animate) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const details = el.closest('details')!;
    const animation = el.animate(frames, { duration, easing: 'ease-in-out', fill: 'both' });
    const settle = () => {
      animation.pause();
      animation.currentTime = details.open ? duration : 0;
    };
    const toggle = () => {
      if (motion.matches) return settle();
      animation.updatePlaybackRate(details.open ? 1 : -1);
      animation.play();
      if (details.open) printLines(details.querySelectorAll('.job-points > li'));
    };
    settle();
    details.addEventListener('toggle', toggle);
    motion.addEventListener('change', settle);
    return () => {
      motion.removeEventListener('change', settle);
      details.removeEventListener('toggle', toggle);
      animation.cancel();
    };
  }, [expandable]);

  const heading = (
    <>
      <span className="job-date" aria-hidden="true">
        <span ref={plate} className="job-plate">
          <span>{year}</span>
          <span>{month}</span>
        </span>
      </span>
      <span className="job-info">
        <span className="job-co">{job.company}</span>
        <span className="job-role">{[job.role, job.location].filter(Boolean).join(', ')}</span>
        <span className="job-role">{job.period}</span>
      </span>
      {expandable && <svg className="job-mark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 5l7 7-7 7" />
      </svg>}
    </>
  );

  return (
    <li className="job">
      {expandable ? (
        <details name="experience" open={current}>
          <summary onClick={event => {
            const row = event.currentTarget.closest('details')!;
            // Closing a longer job above this one can pull its heading off screen.
            requestAnimationFrame(() => {
              if (row.open && row.getBoundingClientRect().top < 0) row.scrollIntoView({ behavior: 'instant' });
            });
          }}>{heading}</summary>
          <ul className="job-points">
            {job.highlights.map(line => <li key={line}>{line}</li>)}
          </ul>
        </details>
      ) : <div className="job-static">{heading}</div>}
    </li>
  );
}
