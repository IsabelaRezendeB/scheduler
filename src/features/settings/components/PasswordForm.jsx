import { useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog/ConfirmDialog";
import { Input } from "../../../components/ui/input/Input";
import { useFormFields } from "../../../hooks/useFormFields";
import { useAuthService } from "../../auth/services/authServiceContext";

const EMPTY_VALUES = { currentPassword: "", newPassword: "", confirmPassword: "" };
const MIN_PASSWORD_LENGTH = 8;

function validate({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};

  if (!currentPassword) errors.currentPassword = "Informe sua senha atual.";

  if (!newPassword) {
    errors.newPassword = "Informe a nova senha.";
  } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `A nova senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  } else if (newPassword === currentPassword) {
    errors.newPassword = "A nova senha deve ser diferente da atual.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Confirme a nova senha.";
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = "As senhas não coincidem.";
  }

  return errors;
}

export function PasswordForm({ email, onSaved }) {
  const authService = useAuthService();
  const { values, getFieldProps, validateAll, setFieldError, reset } = useFormFields({
    initialValues: EMPTY_VALUES,
    validate,
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const hasChanges = Object.values(values).some(Boolean);

  function handleSubmit(event) {
    event.preventDefault();

    const firstInvalidField = validateAll();
    if (firstInvalidField) {
      event.currentTarget.elements.namedItem(firstInvalidField).focus();
      return;
    }
    setIsConfirming(true);
  }

  async function handleConfirm() {
    setIsConfirming(false);
    setError("");
    setIsSaving(true);
    try {
      await authService.changePassword({
        email,
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      reset();
      onSaved();
    } catch (saveError) {
      // Errors about a field go below that field; anything else goes on top of the form
      if (saveError.field) {
        setFieldError(saveError.field, saveError.message);
      } else {
        setError(saveError.message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <form className="settings-form panel" onSubmit={handleSubmit} noValidate>
        <h2 className="panel__title">Alterar senha</h2>

        {error && (
          <p className="settings-form__error" role="alert">
            {error}
          </p>
        )}

        <Input
          label="Senha atual"
          type="password"
          autoComplete="current-password"
          {...getFieldProps("currentPassword")}
        />

        <Input
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          hint={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
          {...getFieldProps("newPassword")}
        />

        <Input
          label="Confirmar nova senha"
          type="password"
          autoComplete="new-password"
          {...getFieldProps("confirmPassword")}
        />

        <div className="settings-form__actions">
          <Button type="submit" disabled={!hasChanges || isSaving}>
            {isSaving ? "Alterando..." : "Alterar senha"}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={isConfirming}
        title="Alterar senha?"
        message="Depois da alteração, use a nova senha para entrar na sua conta."
        confirmLabel="Alterar senha"
        onConfirm={handleConfirm}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}
