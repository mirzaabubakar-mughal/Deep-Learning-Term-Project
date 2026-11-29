import Card from '../components/common/Card.jsx';

export default function About() {
  return (
    <>
      <span className="tag">About</span>
      <h1>About DriveSafe AI</h1>
      <p className="sub intro">
        A drowsiness detection project that classifies the driver&apos;s eyes as Awake or Sleepy using three deep
        learning models.
      </p>

      <div className="row spaced">
        <Card title="The 5-second rule">
          <p className="sub small-text">
            When eyes are classified as Sleepy, a timer starts. If they stay sleepy for 5 seconds, the alarm triggers.
            Returning to Awake resets the timer.
          </p>
        </Card>
        <Card title="Explainability">
          <p className="sub small-text">
            Grad-CAM is not implemented yet; predictions are currently based on each model&apos;s eye-crop
            classification.
          </p>
        </Card>
      </div>

      <h2 className="section-title">Models</h2>
      <div className="three-col spaced">
        <Card>
          <h3 className="card-heading">CNN</h3>
          <p className="sub small-text">Convolutional neural network trained for Awake and Sleepy eye classification.</p>
        </Card>
        <Card>
          <h3 className="card-heading">EfficientNet</h3>
          <p className="sub small-text">EfficientNet-B0 fine-tuned for the same two classes.</p>
        </Card>
        <Card>
          <h3 className="card-heading">ResNet18</h3>
          <p className="sub small-text">ResNet18 trained for the same two classes.</p>
        </Card>
      </div>

      <h2 className="section-title">Built with</h2>
      <div className="three-col">
        <Card title="Frontend">
          <p className="sub small-text">React with Vite, HTML and CSS.</p>
        </Card>
        <Card title="Backend">
          <p className="sub small-text">Python deep learning service, connected later.</p>
        </Card>
        <Card title="Note">
          <p className="sub small-text">An assistive warning tool. It does not replace rest or driver responsibility.</p>
        </Card>
      </div>
    </>
  );
}
