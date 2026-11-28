import Card from '../common/Card.jsx';
import { SOURCE_MODES } from '../../config/constants.js';

export default function SourceSelector({ mode, onModeChange, fileName, onFileSelect, disabled }) {
  return (
    <Card title="Video source">
      <div className="seg" role="group" aria-label="Video source">
        <button
          type="button"
          className={mode === SOURCE_MODES.WEBCAM ? 'on' : ''}
          aria-pressed={mode === SOURCE_MODES.WEBCAM}
          disabled={disabled}
          onClick={() => onModeChange(SOURCE_MODES.WEBCAM)}
        >
          Use Webcam
        </button>
        <button
          type="button"
          className={mode === SOURCE_MODES.UPLOAD ? 'on' : ''}
          aria-pressed={mode === SOURCE_MODES.UPLOAD}
          disabled={disabled}
          onClick={() => onModeChange(SOURCE_MODES.UPLOAD)}
        >
          Upload Video
        </button>
      </div>

      {mode === SOURCE_MODES.UPLOAD && (
        <div className="upload">
          <input
            id="video-file"
            className="sr-only"
            type="file"
            accept="video/*"
            disabled={disabled}
            onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
          />
          <label htmlFor="video-file" className="btn sec">
            Choose video file
          </label>
          <span className="muted file-name">{fileName || 'No file selected'}</span>
        </div>
      )}
    </Card>
  );
}
