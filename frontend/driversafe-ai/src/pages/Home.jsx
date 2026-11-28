import { Link } from 'react-router-dom';
import Card from '../components/common/Card.jsx';

const STEPS = [
  { title: 'Choose a source', text: 'Use the live webcam or upload a recorded video.' },
  { title: 'Pick a model', text: 'Run detection with the CNN or the EfficientNet model.' },
  { title: 'Get alerted', text: 'Sleepy eyes for 5 seconds trigger a clear on-screen alarm.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <span className="tag">CNN + EfficientNet</span>
          <h1 className="hero-title">Stay alert. Stay safe on every drive.</h1>
          <p className="sub">
            DriveSafe AI watches the driver&apos;s eyes through a webcam or an uploaded video and sounds an alarm after
            5 seconds of continuous closed or sleepy eyes.
          </p>
          <div className="btns">
            <Link to="/dashboard" className="btn pri">
              Open Dashboard
            </Link>
            <Link to="/about" className="btn sec">
              Learn more
            </Link>
          </div>
        </div>
        <div className="video" aria-hidden="true">
          <span className="pill pill-awake pill-floating">
            <span className="dot" />
            Awake
          </span>
          <div className="box box-awake" style={{ left: '30%', top: '38%', width: '40%', height: '16%' }} />
        </div>
      </section>

      <h2 className="section-title">How it works</h2>
      <p className="sub spaced-sm">Three steps from video to warning.</p>
      <div className="three-col">
        {STEPS.map((step, index) => (
          <Card key={step.title}>
            <div className="num">{index + 1}</div>
            <h3 className="card-heading">{step.title}</h3>
            <p className="sub small-text">{step.text}</p>
          </Card>
        ))}
      </div>

      <Card className="cta">
        <div>
          <h2 className="section-title">See how the model decides</h2>
          <p className="sub small-text">Grad-CAM heatmaps show which part of the eye drove each prediction.</p>
        </div>
        <Link to="/dashboard" className="btn pri">
          Open Dashboard
        </Link>
      </Card>
    </>
  );
}
