import Card from '../common/Card.jsx';

export default function PerformancePanel({ eventDetectionRate, detectionEvents }) {
  return (
    <Card title="Performance">
      <div className="metrics">
        <div>
          <div className="muted">Event Detection Rate</div>
          <div className="big">{eventDetectionRate === null ? '—' : `${eventDetectionRate}%`}</div>
          <div className="muted small">From backend evaluation</div>
        </div>
        <div>
          <div className="muted">Detection Events</div>
          <div className="big">{detectionEvents}</div>
          <div className="muted small">This session</div>
        </div>
      </div>
    </Card>
  );
}
