import { Link } from "react-router";
import { AuthLayout } from "../../features/auth/components/AuthLayout";
import { LoginForm } from "../../features/auth/components/LoginForm";

export function LoginPage() {
  return (
    <AuthLayout
      title="Bem-vindo de volta"
      subtitle="Entre na sua conta para acompanhar e agendar suas consultas."
      footer={
        <>
          Ainda não tem uma conta? <Link className="text-link" to="/signup">Cadastre-se</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
