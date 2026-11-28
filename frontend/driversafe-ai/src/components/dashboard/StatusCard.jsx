import Card from '../common/Card.jsx';
import StatusPill from '../common/StatusPill.jsx';

export default function StatusCard({ status }) {
  return (
    <Card title="Driver status">
      <StatusPill status={status} large />
    </Card>
  );
}
