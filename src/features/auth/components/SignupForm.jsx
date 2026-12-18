import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../../components/ui/button/Button";
import { Input } from "../../../components/ui/input/Input";
import { useFormFields } from "../../../hooks/useFormFields";
import { formatPhone } from "../../../utils/formatters";
import { useAuthService } from "../services/authServiceContext";

const INITIAL_VALUES = { name: "", email: "", phone: "", password: "", confirmPassword: "" };
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ name, email, phone, password, confirmPassword }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Informe seu nome completo.";
  } else if (name.trim().split(/\s+/).length < 2) {
    errors.name = "Informe nome e sobrenome.";
  }

  if (!email.trim()) {
    errors.email = "Informe seu e-mail.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Informe um e-mail válido.";
  }

  const phoneDigits = phone.replace(/\D/g, "");
  if (!phoneDigits) {
    errors.phone = "Informe seu telefone.";
  } else if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errors.phone = "Informe o telefone com DDD.";
  }

  if (!password) {
    errors.password = "Crie uma senha.";
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Confirme sua senha.";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "As senhas não coincidem.";
  }

  return errors;
}

export function SignupForm() {
  const authService = useAuthService();
  const navigate = useNavigate();
  const { values, getFieldProps, validateAll, setFieldError } = useFormFields({
    initialValues: INITIAL_VALUES,
    validate,
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const firstInvalidField = validateAll();
    if (firstInvalidField) {
      event.currentTarget.elements.namedItem(firstInvalidField).focus();
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const { name, email, phone, password } = values;
      const user = await authService.signup({ name, email, phone, password });
      navigate("/login", { state: { registered: true, email: user.email } });
    } catch (signupError) {
      // Errors about a field go below that field; anything else goes on top of the form
      if (signupError.field) {
        setFieldError(signupError.field, signupError.message);
      } else {
        setError(signupError.message);
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {error}
        </p>
      )}

      <Input
        label="Nome completo"
        placeholder="Seu nome completo"
        autoComplete="name"
        {...getFieldProps("name")}
      />

      <div className="auth-form__row">
        <Input
          label="E-mail"
          type="email"
          placeholder="seuemail@exemplo.com"
          autoComplete="email"
          {...getFieldProps("email")}
        />

        <Input
          label="Telefone"
          type="tel"
          inputMode="numeric"
          placeholder="(31) 98888-7777"
          autoComplete="tel-national"
          maxLength={15}
          {...getFieldProps("phone", formatPhone)}
        />
      </div>

      <Input
        label="Senha"
        type="password"
        placeholder="Crie uma senha"
        autoComplete="new-password"
        hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
        {...getFieldProps("password")}
      />

      <Input
        label="Confirmar senha"
        type="password"
        placeholder="Repita a senha"
        autoComplete="new-password"
        {...getFieldProps("confirmPassword")}
      />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  );
}
