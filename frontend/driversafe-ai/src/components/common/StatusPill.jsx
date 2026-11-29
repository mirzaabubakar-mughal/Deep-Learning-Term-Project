import { STATUS } from '../../config/constants.js';

const LABELS = {
  [STATUS.IDLE]: 'Idle',
  [STATUS.AWAKE]: 'Awake',
  [STATUS.SLEEPY]: 'Sleepy',
  [STATUS.NO_FACE]: 'Face not detected',
};

export default function StatusPill({ status, large = false, floating = false }) {
  const styleStatus = status === STATUS.NO_FACE ? STATUS.IDLE : status;

  return (
    <span className={`pill pill-${styleStatus} ${large ? 'pill-large' : ''} ${floating ? 'pill-floating' : ''}`.trim()}>
      <span className="dot" />
      {LABELS[status]}
    </span>
  );
}
