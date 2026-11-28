import Card from '../common/Card.jsx';

function Frame({ src, label }) {
  return src ? (
    <img className="gradcam-img" src={src} alt={label} />
  ) : (
    <div className="placeholder">{label}</div>
  );
}

// INTEGRATION POINT: the backend sends gradcam = { original, overlay } image URLs.
export default function GradCamPanel({ gradcam }) {
  return (
    <Card title="AI Explainability (Grad-CAM)">
      <div className="two-col tight">
        <Frame src={gradcam?.original} label="Original eye region" />
        <Frame src={gradcam?.overlay} label="Grad-CAM heatmap overlay" />
      </div>
      <p className="muted note">Shows which eye regions influenced the prediction.</p>
    </Card>
  );
}
