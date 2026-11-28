import Card from '../common/Card.jsx';
import { SLEEPY_LIMIT_MS, STATUS } from '../../config/constants.js';
import { formatSeconds } from '../../utils/format.js';

export default function TimerCard({ elapsedMs, status }) {
  const percent = (elapsedMs / SLEEPY_LIMIT_MS) * 100;
  const sleepy = status === STATUS.SLEEPY;

  return (
    <Card title="Sleepy-eye timer">
      <div className="big">
        {formatSeconds(elapsedMs)} <span className="big-unit">/ {SLEEPY_LIMIT_MS / 1000} s</span>
      </div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={SLEEPY_LIMIT_MS} aria-valuenow={elapsedMs}>
        <i style={{ width: `${percent}%` }} className={sleepy ? 'bar-sleepy' : 'bar-awake'} />
      </div>
      <p className="muted note">Resets when eyes return to Awake.</p>
    </Card>
  );
}
