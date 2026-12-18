import { useRef, useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog/ConfirmDialog";
import { Input } from "../../../components/ui/input/Input";
import { useAuthService } from "../../auth/services/authServiceContext";

export function PasswordForm({ email, onSaved }) {
  const authService = useAuthService();
  const formRef = useRef(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [pendingPasswords, setPendingPasswords] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Enables saving once a field is filled, and uses the browser's own validation to flag the confirmation
  function handleInput(event) {
    const { currentPassword, newPassword, confirmPassword } = event.currentTarget.elements;
    setHasChanges(Boolean(currentPassword.value || newPassword.value || confirmPassword.value));
    confirmPassword.setCustomValidity(
      confirmPassword.value === newPassword.value ? "" : "As senhas não coincidem."
    );
  }

  // Only runs when the browser validation passes; the change is saved after the confirmation
  function handleSubmit(event) {
    event.preventDefault();
    const { currentPassword, newPassword } = Object.fromEntries(new FormData(event.currentTarget));
    setPendingPasswords({ currentPassword, newPassword });
  }

  async function handleConfirm() {
    const { currentPassword, newPassword } = pendingPasswords;
    setPendingPasswords(null);
    setError("");
    setIsSaving(true);
    try {
      await authService.changePassword({ email, currentPassword, newPassword });
      formRef.current.reset();
      setHasChanges(false);
      onSaved();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <form
        ref={formRef}
        className="settings-form panel"
        onSubmit={handleSubmit}
        onInput={handleInput}
      >
        <h2 className="panel__title">Alterar senha</h2>

        {error && (
          <p className="settings-form__error" role="alert">
            {error}
          </p>
        )}

        <Input
          label="Senha atual"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />

        <Input
          label="Nova senha"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint="Mínimo de 8 caracteres."
          required
        />

        <Input
          label="Confirmar nova senha"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />

        <div className="settings-form__actions">
          <Button type="submit" disabled={!hasChanges || isSaving}>
            {isSaving ? "Alterando..." : "Alterar senha"}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={pendingPasswords !== null}
        title="Alterar senha?"
        message="Depois da alteração, use a nova senha para entrar na sua conta."
        confirmLabel="Alterar senha"
        onConfirm={handleConfirm}
        onCancel={() => setPendingPasswords(null)}
      />
    </>
  );
}
