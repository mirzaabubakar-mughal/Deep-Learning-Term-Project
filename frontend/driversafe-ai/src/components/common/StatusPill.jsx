import { STATUS } from '../../config/constants.js';

const LABELS = {
  [STATUS.IDLE]: 'Idle',
  [STATUS.AWAKE]: 'Awake',
  [STATUS.SLEEPY]: 'Sleepy',
};

export default function StatusPill({ status, large = false, floating = false }) {
  return (
    <span className={`pill pill-${status} ${large ? 'pill-large' : ''} ${floating ? 'pill-floating' : ''}`.trim()}>
      <span className="dot" />
      {LABELS[status]}
    </span>
  );
}
