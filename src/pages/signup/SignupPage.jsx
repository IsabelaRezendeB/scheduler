import { Link } from "react-router";
import { AuthLayout } from "../../features/auth/components/AuthLayout";
import { SignupForm } from "../../features/auth/components/SignupForm";

export function SignupPage() {
  return (
    <AuthLayout
      title="Crie sua conta"
      subtitle="Cadastre-se para agendar consultas e acompanhar seus tratamentos."
      footer={
        <>
          Já tem uma conta? <Link className="text-link" to="/login">Entrar</Link>
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
