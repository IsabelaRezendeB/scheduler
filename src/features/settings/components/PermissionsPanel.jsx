import { useCallback, useEffect, useState } from "react";
import { LuChevronDown, LuChevronUp, LuChevronsUpDown } from "react-icons/lu";
import { Button } from "../../../components/ui/button/Button";
import { StatusMessage } from "../../../components/ui/status-message/StatusMessage";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog/ConfirmDialog";
import { useAuthService } from "../../auth/services/authServiceContext";
import { ROLE_LABELS, getRoleLabel } from "../../auth/utils/roles";
import "./PermissionsPanel.css";

const COLUMNS = [
  { key: "name", label: "Nome" },
  { key: "email", label: "E-mail" },
  { key: "role", label: "Função" },
];

const COMPARE_BY = {
  name: (a, b) => a.name.localeCompare(b.name, "pt-BR"),
  email: (a, b) => a.email.localeCompare(b.email),
  role: (a, b) =>
    getRoleLabel(a.role).localeCompare(getRoleLabel(b.role), "pt-BR") ||
    a.name.localeCompare(b.name, "pt-BR"),
};

function getInitials(name) {
  const words = name.trim().split(/\s+/);
  return (words[0][0] + (words.length > 1 ? words.at(-1)[0] : "")).toUpperCase();
}

function getConfirmMessage(changedUsers, draftRoles) {
  if (changedUsers.length === 1) {
    const [user] = changedUsers;
    return `${user.name} passará a ser ${getRoleLabel(draftRoles[user.email]).toLowerCase()}.`;
  }
  return `${changedUsers.length} contas terão a função alterada.`;
}

// Professionals only: role changes stay as a draft until "Salvar alterações" is confirmed
export function PermissionsPanel({ email, onSaved }) {
  const authService = useAuthService();
  const [users, setUsers] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [draftRoles, setDraftRoles] = useState({});
  const [sort, setSort] = useState({ key: "name", direction: "asc" });
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const requestUsers = useCallback(
    () =>
      authService
        .getUsers({ email })
        .then(setUsers)
        .catch((requestError) => setLoadError(requestError.message)),
    [authService, email]
  );

  useEffect(() => {
    requestUsers();
  }, [requestUsers]);

  function retryLoad() {
    setLoadError("");
    requestUsers();
  }

  // Sorted by the saved roles, so a row doesn't jump while its role is being edited
  const sortedUsers = users
    ? [...users].sort(
        (a, b) => COMPARE_BY[sort.key](a, b) * (sort.direction === "asc" ? 1 : -1)
      )
    : [];
  const changedUsers = sortedUsers.filter(
    (user) => draftRoles[user.email] && draftRoles[user.email] !== user.role
  );
  const hasChanges = changedUsers.length > 0;

  function handleSort(key) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function handleRoleChange(userEmail, role) {
    setDraftRoles((current) => ({ ...current, [userEmail]: role }));
  }

  async function handleConfirm() {
    setIsConfirming(false);
    setIsSaving(true);
    setError("");
    try {
      const updatedUsers = await authService.updateUserRoles({
        email,
        changes: changedUsers.map((user) => ({ email: user.email, role: draftRoles[user.email] })),
      });
      setUsers((current) =>
        current.map((user) => updatedUsers.find((item) => item.email === user.email) ?? user)
      );
      setDraftRoles({});
      onSaved(updatedUsers);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function getSortIcon(key) {
    if (sort.key !== key) return LuChevronsUpDown;
    return sort.direction === "asc" ? LuChevronUp : LuChevronDown;
  }

  return (
    <section className="permissions panel">
      <h2 className="panel__title">Permissões</h2>
      <p className="permissions__description">
        Defina quais contas são de pacientes e quais são de profissionais.
      </p>

      {error && (
        <p className="settings-form__error permissions__error" role="alert">
          {error}
        </p>
      )}

      {users === null && !loadError && (
        <StatusMessage status="loading">Carregando usuários...</StatusMessage>
      )}

      {loadError && (
        <StatusMessage status="error" onRetry={retryLoad}>
          {loadError}
        </StatusMessage>
      )}

      {users && (
        <div className="permissions__table-wrapper">
          <table className="permissions__table">
            <thead>
              <tr>
                {COLUMNS.map(({ key, label }) => {
                  const SortIcon = getSortIcon(key);
                  const isSorted = sort.key === key;
                  return (
                    <th
                      key={key}
                      scope="col"
                      aria-sort={
                        isSorted ? (sort.direction === "asc" ? "ascending" : "descending") : "none"
                      }
                    >
                      <button
                        className="permissions__sort"
                        type="button"
                        onClick={() => handleSort(key)}
                      >
                        {label}
                        <SortIcon aria-hidden="true" />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {sortedUsers.map((user) => {
                const role = draftRoles[user.email] ?? user.role;
                const isSelf = user.email === email;
                const isChanged = role !== user.role;

                return (
                  <tr key={user.email} className={isChanged ? "permissions__row--changed" : ""}>
                    <td>
                      <div className="permissions__user">
                        <span className="permissions__avatar" aria-hidden="true">
                          {getInitials(user.name)}
                        </span>
                        <span className="permissions__name" title={user.name}>
                          {user.name}
                        </span>
                        {isSelf && <span className="permissions__self">Você</span>}
                      </div>
                    </td>

                    <td className="permissions__email" title={user.email}>
                      {user.email}
                    </td>

                    <td>
                      <div className={`permissions__role permissions__role--${role}`}>
                        <select
                          value={role}
                          onChange={(event) => handleRoleChange(user.email, event.target.value)}
                          disabled={isSelf || isSaving}
                          aria-label={`Role of ${user.name}`}
                          title={isSelf ? "Você não pode alterar a sua própria função." : undefined}
                        >
                          {Object.entries(ROLE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <LuChevronDown className="permissions__role-icon" aria-hidden="true" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {users && (
        <div className="permissions__footer">
          <span className="permissions__pending">
            {hasChanges &&
              `${changedUsers.length} ${changedUsers.length === 1 ? "alteração pendente" : "alterações pendentes"}`}
          </span>

          <Button
            variant="outline"
            onClick={() => setDraftRoles({})}
            disabled={!hasChanges || isSaving}
          >
            Descartar
          </Button>
          <Button onClick={() => setIsConfirming(true)} disabled={!hasChanges || isSaving}>
            {isSaving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={isConfirming}
        title="Salvar alterações de permissão?"
        message={hasChanges && getConfirmMessage(changedUsers, draftRoles)}
        confirmLabel="Salvar"
        onConfirm={handleConfirm}
        onCancel={() => setIsConfirming(false)}
      />
    </section>
  );
}
