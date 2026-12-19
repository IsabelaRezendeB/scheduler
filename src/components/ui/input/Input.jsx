import { useId, useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { Tooltip } from "../tooltip/Tooltip";
import "./Input.css";

/**
 * Native <input> with a label. Any input attribute (type, required, pattern...) is passed through.
 * `error` shows a red message below the field; password fields get a show/hide button.
 */
export function Input({ label, hint, error, type = "text", ...rest }) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = type === "password";
  const message = error || hint;

  return (
    <div className={`field ${error ? "field--error" : ""}`.trim()}>
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>

      <div className="field__control">
        <input
          id={inputId}
          className={`field__input ${isPassword ? "field__input--with-toggle" : ""}`.trim()}
          type={isPassword && isPasswordVisible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />

        {isPassword && (
          <Tooltip
            className="field__toggle-tooltip"
            label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
            placement="top"
            align="end"
          >
            <button
              className="field__toggle"
              type="button"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              aria-pressed={isPasswordVisible}
            >
              {isPasswordVisible ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
            </button>
          </Tooltip>
        )}
      </div>

      {message && (
        <small id={messageId} className={error ? "field__error" : "field__hint"}>
          {message}
        </small>
      )}
    </div>
  );
}
