export default function ConfirmModal({
  open,
  title = "Confirm",
  message,
  loading,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="actions">
          <button onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className="danger" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
