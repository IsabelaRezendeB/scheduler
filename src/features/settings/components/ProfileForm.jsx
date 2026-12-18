import { useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog/ConfirmDialog";
import { Input } from "../../../components/ui/input/Input";
import { useAuthService } from "../../auth/services/authServiceContext";

export function ProfileForm({ user, onSaved }) {
  const authService = useAuthService();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [pendingName, setPendingName] = useState(null);
  const [name, setName] = useState(user.name);
  const hasChanges = name.trim() !== user.name;

  // Only runs when the browser validation passes; the change is saved after the confirmation
  function handleSubmit(event) {
    event.preventDefault();
    setPendingName(name.trim());
  }

  async function handleConfirm() {
    const newName = pendingName;
    setPendingName(null);
    setError("");
    setIsSaving(true);
    try {
      const updatedUser = await authService.updateProfile({ email: user.email, name: newName });
      onSaved(updatedUser);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <form className="settings-form panel" onSubmit={handleSubmit}>
        <h2 className="panel__title">Dados da conta</h2>

        {error && (
          <p className="settings-form__error" role="alert">
            {error}
          </p>
        )}

        <Input
          label="Nome completo"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />

        <Input
          label="E-mail"
          type="email"
          value={user.email}
          hint="O e-mail não pode ser alterado."
          disabled
        />

        <div className="settings-form__actions">
          <Button type="submit" disabled={!hasChanges || isSaving}>
            {isSaving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={pendingName !== null}
        title="Salvar alterações?"
        message={pendingName && `Seu nome será alterado para "${pendingName}".`}
        confirmLabel="Salvar"
        onConfirm={handleConfirm}
        onCancel={() => setPendingName(null)}
      />
    </>
  );
}
