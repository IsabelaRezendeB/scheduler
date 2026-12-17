import { useEffect, useRef } from "react";
import { Button } from "../button/Button";
import "./ConfirmDialog.css";

/**
 * Confirmation popup built on the native <dialog> element, which already handles
 * focus, the Esc key and blocking the page behind it.
 * The cancel button comes first, so it gets the initial focus (the safe choice).
 * variant: "primary" | "danger" (style of the confirm button)
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Voltar",
  variant = "primary",
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Esc key: let React decide when to close
  function handleNativeCancel(event) {
    event.preventDefault();
    onCancel();
  }

  // A click outside the content box lands on the <dialog> itself, which covers the backdrop
  function handleClick(event) {
    if (event.target === dialogRef.current) onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      onCancel={handleNativeCancel}
      onClick={handleClick}
    >
      <div className="confirm-dialog__content">
        <h2 id="confirm-dialog-title" className="confirm-dialog__title">
          {title}
        </h2>
        {message && <p className="confirm-dialog__message">{message}</p>}

        <div className="confirm-dialog__actions">
          <Button variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
