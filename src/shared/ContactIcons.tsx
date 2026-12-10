/** The three marks on the contact tiles. They take the text colour, so they follow the tile's ink */
const BASE = { width: 20, height: 20, 'aria-hidden': true, focusable: false, fill: 'currentColor' } as const;

export function GitHubMark() {
  return (
    <svg {...BASE} viewBox="0 0 16 16">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function LinkedInMark() {
  return (
    <svg {...BASE} viewBox="0 0 17 16">
      <path d="M2 6h3v9H2zM3.5 1.5a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5zM7 6h2.9v1.3c.5-.9 1.6-1.5 2.9-1.5 2.6 0 3.2 1.7 3.2 3.9V15h-3v-4.7c0-1.1 0-2.3-1.5-2.3S10 9.1 10 10.2V15H7z" />
    </svg>
  );
}

export function MailMark() {
  return (
    <svg {...BASE} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="2" y="4" width="16" height="12" rx="2" />
      <path d="M3 5.5l7 5.5 7-5.5" />
    </svg>
  );
}

export function PdfMark() {
  return (
    <svg {...BASE} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3v9M6.5 8.5L10 12l3.5-3.5M4 16h12" />
    </svg>
  );
}
