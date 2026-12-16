import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../../../components/ui/button/Button";
import { Input } from "../../../components/ui/input/Input";
import { useAuthService } from "../services/authServiceContext";

export function SignupForm() {
  const authService = useAuthService();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Uses the browser's own validation to flag the confirmation field
  function checkPasswordsMatch(event) {
    const { password, confirmPassword } = event.currentTarget.elements;
    confirmPassword.setCustomValidity(
      confirmPassword.value === password.value ? "" : "As senhas não coincidem."
    );
  }

  // Only runs when the browser validation passes
  async function handleSubmit(event) {
    event.preventDefault();
    const { name, email, phone, password } = Object.fromEntries(new FormData(event.currentTarget));

    setError("");
    setIsSubmitting(true);
    try {
      const user = await authService.signup({ name, email, phone, password });
      navigate("/login", { state: { registered: true, email: user.email } });
    } catch (signupError) {
      setError(signupError.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} onInput={checkPasswordsMatch}>
      {error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {error}
        </p>
      )}

      <Input
        label="Nome completo"
        name="name"
        placeholder="Seu nome completo"
        autoComplete="name"
        required
      />

      <div className="auth-form__row">
        <Input
          label="E-mail"
          name="email"
          type="email"
          placeholder="seuemail@exemplo.com"
          autoComplete="email"
          required
        />

        <Input
          label="Telefone"
          name="phone"
          type="tel"
          placeholder="(31) 98888-7777"
          autoComplete="tel-national"
          pattern="\(?\d{2}\)?\s?\d{4,5}-?\d{4}"
          title="Informe o telefone com DDD, por exemplo (31) 98888-7777."
          required
        />
      </div>

      <Input
        label="Senha"
        name="password"
        type="password"
        placeholder="Crie uma senha"
        autoComplete="new-password"
        minLength={8}
        hint="Mínimo de 8 caracteres."
        required
      />

      <Input
        label="Confirmar senha"
        name="confirmPassword"
        type="password"
        placeholder="Repita a senha"
        autoComplete="new-password"
        required
      />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  );
}
