export function StatusBadge({ active, status }: { active?: boolean; status?: string }) {
  const isActive = active ?? ['ACTIVO', 'ACTIVE'].includes(status ?? '');
  const label = status ?? (isActive ? 'Activo' : 'Inactivo');
  return <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>{label}</span>;
}
