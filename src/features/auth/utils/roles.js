export const ROLE_LABELS = {
  client: "Paciente",
  professional: "Profissional",
};

export function getRoleLabel(role) {
  return ROLE_LABELS[role] ?? ROLE_LABELS.client;
}
