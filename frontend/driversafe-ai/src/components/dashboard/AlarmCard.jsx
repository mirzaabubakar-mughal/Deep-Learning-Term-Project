import Card from '../common/Card.jsx';

export default function AlarmCard({ active }) {
  return (
    <Card title="Alarm">
      {active ? (
        <>
          <div className="alert alert-on" role="alert">
            DROWSINESS DETECTED! PLEASE WAKE UP!
          </div>
          <p className="muted note">Alarm is sounding. It stops when eyes return to Awake.</p>
        </>
      ) : (
        <div className="alert alert-off">No alarm. A warning appears after 5 s of continuous sleepy eyes.</div>
      )}
    </Card>
  );
}
