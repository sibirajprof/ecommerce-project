const MAP = {
  pending: 'badge-warning',
  confirmed: 'badge-info',
  preparing: 'badge-orange',
  shipped: 'badge-navy',
  delivered: 'badge-success',
  cancelled: 'badge-error',
};

export default function StatusBadge({ status, label }) {
  const cls = MAP[status] || 'badge-navy';
  return <span className={`badge ${cls}`}>{label || status}</span>;
}
