import Card from '../common/Card.jsx';
import StatusPill from '../common/StatusPill.jsx';
import { STATUS } from '../../config/constants.js';

// Note: the eye box assumes the video fills the frame (16:9 sources line up exactly).
export default function VideoPreview({ videoRef, status, bbox, sourceLabel, modelLabel, error, hasSource, children }) {
  const boxClass = status === STATUS.SLEEPY ? 'box box-sleepy' : 'box box-awake';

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
        {bbox && status !== STATUS.IDLE && (
          <div
            className={boxClass}
            style={{
              left: `${bbox.x * 100}%`,
              top: `${bbox.y * 100}%`,
              width: `${bbox.w * 100}%`,
              height: `${bbox.h * 100}%`,
            }}
          />
        )}
      </div>
      {children}
    </Card>
  );
}
