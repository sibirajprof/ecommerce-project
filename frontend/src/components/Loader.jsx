export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="grid-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card">
          <div className="skeleton" style={{ height: 190, borderRadius: 0 }} />
          <div className="card-body">
            <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 14, width: '45%', marginBottom: 14 }} />
            <div className="skeleton" style={{ height: 34, width: '100%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loader({ text = 'Loading...' }) {
  return (
    <div style={{ padding: '64px 20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
      <p>{text}</p>
    </div>
  );
}
