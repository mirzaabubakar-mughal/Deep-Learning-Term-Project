export default function DetectionControls({ running, canStart, onStart, onStop }) {
  return (
    <div className="btns">
      <button type="button" className="btn pri" disabled={running || !canStart} onClick={onStart}>
        Start Detection
      </button>
      <button type="button" className="btn sec" disabled={!running} onClick={onStop}>
        Stop Detection
      </button>
    </div>
  );
}
