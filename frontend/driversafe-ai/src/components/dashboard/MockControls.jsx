// Only rendered in mock mode so the alarm can be tested without a backend.
export default function MockControls({ checked, onChange }) {
  return (
    <label className="mock-toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      Simulate sleepy eyes (placeholder mode)
    </label>
  );
}
