import './Segmented.css';
import { useSelectionIndicator } from '../../hooks/useSelectionIndicator.js';

export default function Segmented({ label, options, value, onChange }) {
  const ref = useSelectionIndicator(value);
  return (
    <div ref={ref} className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value}
          className={`seg__btn${o.value === value ? ' is-active' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
