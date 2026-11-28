import Card from '../common/Card.jsx';
import StatusPill from '../common/StatusPill.jsx';
import { EYE_CLOSED_THRESHOLD, STATUS } from '../../config/constants.js';

// Note: the eye box assumes the video fills the frame (16:9 sources line up exactly).
export default function VideoPreview({ videoRef, status, bbox, eyes = [], sourceLabel, modelLabel, error, hasSource, children }) {
  const boxClass = status === STATUS.SLEEPY ? 'box box-sleepy' : 'box box-awake';
  const getBoxStyle = ({ x, y, w, h }) => ({
    left: `${x * 100}%`,
    top: `${y * 100}%`,
    width: `${w * 100}%`,
    height: `${h * 100}%`,
  });

  return (
    <Card title="Video preview">
      <div className="video">
        <video ref={videoRef} playsInline muted />
        {!hasSource && !error && <p className="video-empty">Choose a video file to preview it here.</p>}
        {error && <p className="video-empty video-error">{error}</p>}
        {status !== STATUS.IDLE && <StatusPill status={status} floating />}
        <span className="chip">
          {sourceLabel} · {modelLabel}
        </span>
        {eyes.length > 0 && status !== STATUS.IDLE && status !== STATUS.NO_FACE
          ? eyes.map((eye) => (
            <div
              key={eye.name}
              className={`box${eye.probability >= EYE_CLOSED_THRESHOLD ? ' box-sleepy' : ''}`}
              style={getBoxStyle(eye.box)}
            >
              <span className="eye-box-label">{eye.probability.toFixed(2)}</span>
            </div>
          ))
          : bbox && status !== STATUS.IDLE && status !== STATUS.NO_FACE && (
          <div
            className={boxClass}
            style={getBoxStyle(bbox)}
          />
        )}
      </div>
      {children}
    </Card>
  );
}
