export const APPOINTMENT_TYPES = [
  { value: "routine", label: "Rotina" },
  { value: "follow-up", label: "Retorno" },
  { value: "urgent", label: "Urgência" },
];

export const DEFAULT_APPOINTMENT_TYPE = "routine";

export function getAppointmentTypeLabel(value) {
  const type = APPOINTMENT_TYPES.find((item) => item.value === value);
  return type?.label ?? "Consulta";
}
