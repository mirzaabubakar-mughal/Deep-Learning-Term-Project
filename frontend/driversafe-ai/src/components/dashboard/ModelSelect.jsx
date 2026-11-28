import Card from '../common/Card.jsx';
import { MODELS } from '../../config/constants.js';

export default function ModelSelect({ value, onChange, disabled }) {
  return (
    <Card title="Model">
      <label className="field-label" htmlFor="model">
        Detection model
      </label>
      <select id="model" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        {MODELS.map((model) => (
          <option key={model.id} value={model.id}>
            {model.label}
          </option>
        ))}
      </select>
    </Card>
  );
}
