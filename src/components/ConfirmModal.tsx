export function ConfirmModal({ open, title, message, onConfirm, onCancel }: { open: boolean; title: string; message: string; onConfirm: () => void; onCancel: () => void }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2><p>{message}</p>
        <div className="modal-actions"><button type="button" className="button secondary" onClick={onCancel}>Cancelar</button><button type="button" className="button danger" onClick={onConfirm}>Confirmar</button></div>
      </section>
    </div>
  );
}
