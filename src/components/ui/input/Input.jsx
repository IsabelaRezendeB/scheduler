import "./Input.css";

// Native <input> with a label. Any input attribute (type, required, pattern...) is passed through.
export function Input({ label, hint, ...rest }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input className="field__input" {...rest} />
      {hint && <small className="field__hint">{hint}</small>}
    </label>
  );
}
