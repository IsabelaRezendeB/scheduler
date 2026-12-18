import { useState } from "react";

/**
 * Form state with per-field errors shown below each field.
 * `validate(values)` returns { fieldName: message } for the invalid fields.
 * A field shows its error after the user leaves it (or tries to submit), then updates as they type.
 */
export function useFormFields({ initialValues, validate }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const errors = validate(values);
  Object.entries(serverErrors).forEach(([name, message]) => {
    if (message) errors[name] = message;
  });

  // `format` (optional) transforms what the user types, e.g. a phone mask
  function getFieldProps(name, format) {
    return {
      name,
      value: values[name],
      onChange: (event) => {
        const value = format ? format(event.target.value) : event.target.value;
        setValues((current) => ({ ...current, [name]: value }));
        setServerErrors((current) => ({ ...current, [name]: undefined }));
      },
      onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
      error: touched[name] ? errors[name] : undefined,
    };
  }

  // Shows every error and returns the first invalid field name (null when the form is valid)
  function validateAll() {
    setTouched(Object.fromEntries(Object.keys(values).map((name) => [name, true])));
    return Object.keys(validate(values))[0] ?? null;
  }

  // For errors that only the backend can detect, like an e-mail already in use
  function setFieldError(name, message) {
    setServerErrors((current) => ({ ...current, [name]: message }));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function reset() {
    setValues(initialValues);
    setTouched({});
    setServerErrors({});
  }

  return { values, getFieldProps, validateAll, setFieldError, reset };
}
