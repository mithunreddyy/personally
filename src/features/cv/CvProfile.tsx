import { CV_HEADLINE, PERSONAL_INFO } from '../../constants';
import { CvPanel } from './CvPanel';

export function CvProfile() {
  return (
    <CvPanel id="profile" title="Profile" tone="writing">
      <div className="pf">
        <p className="pf-headline">{CV_HEADLINE}</p>
        <p>{PERSONAL_INFO.intro}</p>
      </div>
    </CvPanel>
  );
}
