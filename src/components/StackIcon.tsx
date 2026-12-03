import { stackIcon } from '../lib/stackIcons';

/** A skill's logo in the surrounding ink, or its first letter when there is no logo for it */
export function StackIcon({ skill }: { skill: string }) {
  const icon = stackIcon(skill);
  return icon ? (
    <svg
      className="tool-logo"
      viewBox={icon.viewBox}
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  ) : (
    <span className="tool-letter" aria-hidden="true">
      {skill[0]}
    </span>
  );
}
