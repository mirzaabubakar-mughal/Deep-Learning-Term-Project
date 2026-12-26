import { useEffect, useRef, useState } from 'react';
import SourceSelector from '../components/dashboard/SourceSelector.jsx';
import ModelSelect from '../components/dashboard/ModelSelect.jsx';
import VideoPreview from '../components/dashboard/VideoPreview.jsx';
import DetectionControls from '../components/dashboard/DetectionControls.jsx';
import MockControls from '../components/dashboard/MockControls.jsx';
import StatusCard from '../components/dashboard/StatusCard.jsx';
import TimerCard from '../components/dashboard/TimerCard.jsx';
import AlarmCard from '../components/dashboard/AlarmCard.jsx';
import PerformancePanel from '../components/dashboard/PerformancePanel.jsx';
import GradCamPanel from '../components/dashboard/GradCamPanel.jsx';
import useVideoSource from '../hooks/useVideoSource.js';
import useDetection from '../hooks/useDetection.js';
import useAlarm from '../hooks/useAlarm.js';
import useEvaluation from '../hooks/useEvaluation.js';
import { setMockSleepy } from '../services/mockDetector.js';
import { MODELS, SOURCE_MODES, USE_MOCK } from '../config/constants.js';

export default function Dashboard() {
  const videoRef = useRef(null);
  const [modelId, setModelId] = useState(MODELS[0].id);
  const [simulateSleepy, setSimulateSleepy] = useState(false);

  const source = useVideoSource(videoRef);
  const detection = useDetection({ videoRef, modelId, sourceMode: source.mode, ready: source.ready });
  const alarm = useAlarm();
  const { eventDetectionRate } = useEvaluation(modelId, detection.running);

  // Sound the alarm only while the 5-second rule is triggered.
  useEffect(() => {
    if (detection.alarmActive) alarm.start();
    else alarm.stop();
  }, [detection.alarmActive, alarm]);

  const handleStart = () => {
    alarm.prime();
    detection.start();
  };

  const handleSimulate = (value) => {
    setSimulateSleepy(value);
    setMockSleepy(value);
  };

  const isWebcam = source.mode === SOURCE_MODES.WEBCAM;
  const model = MODELS.find((item) => item.id === modelId);

  return (
    <>
      <h1>Driver Drowsiness Detection Dashboard</h1>
      <p className="sub">Pick a source and model, then start detection.</p>

      <div className="row spaced">
        <SourceSelector
          mode={source.mode}
          onModeChange={source.setMode}
          fileName={source.file?.name}
          onFileSelect={source.setFile}
          disabled={detection.running}
        />
        <ModelSelect value={modelId} onChange={setModelId} disabled={detection.running} />
      </div>

      <div className="main">
        <VideoPreview
          videoRef={videoRef}
          status={detection.status}
          bbox={detection.bbox}
          eyes={detection.eyes}
          sourceLabel={isWebcam ? 'Webcam' : 'Uploaded video'}
          modelLabel={model.label}
          error={source.error || detection.error}
          hasSource={source.ready}
        >
          <DetectionControls
            running={detection.running}
            canStart={source.ready}
            onStart={handleStart}
            onStop={detection.stop}
          />
          {USE_MOCK && <MockControls checked={simulateSleepy} onChange={handleSimulate} />}
        </VideoPreview>

        <div className="col">
          <StatusCard status={detection.status} />
          <TimerCard elapsedMs={detection.elapsedMs} status={detection.status} />
          <AlarmCard active={detection.alarmActive} />
        </div>
      </div>

      {/* <div className="row">
        <PerformancePanel eventDetectionRate={eventDetectionRate} detectionEvents={detection.eventCount} />
        <GradCamPanel gradcam={detection.gradcam} />
      </div> */}
    </>
  );
}
