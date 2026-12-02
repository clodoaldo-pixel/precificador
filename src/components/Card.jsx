export function Card({ title, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {title && (
        <h3 className="text-sm font-semibold mb-4 pb-2" style={{ color: 'var(--verde-escuro)', borderBottom: '1px solid var(--borda)' }}>
          {title}
        </h3>
      )}
      {children}
    </div>
  )
}

export function InfoRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-baseline py-2" style={{ borderBottom: '1px solid var(--borda)' }}>
      <span className="text-sm" style={{ color: 'var(--texto-suave)' }}>{label}</span>
      <span
        className={`text-sm font-${highlight ? 'bold' : 'medium'}`}
        style={{ color: highlight ? 'var(--verde-escuro)' : 'var(--texto)' }}
      >
        {value}
      </span>
    </div>
  )
}

export function StatusBadge({ status }) {
  if (!status || status === '—') return <span className="text-xs" style={{ color: 'var(--texto-suave)' }}>—</span>
  if (status.startsWith('✔')) return <span className="badge-bom">{status}</span>
  if (status.startsWith('⚠')) return <span className="badge-aviso">{status}</span>
  return <span className="badge-ruim">{status}</span>
}

export function StatCard({ value, label, color = 'var(--verde-escuro)' }) {
  return (
    <div className="card text-center py-5">
      <div className="text-3xl font-bold mb-1" style={{ color }}>{value}</div>
      <div className="text-xs font-medium" style={{ color: 'var(--texto-suave)' }}>{label}</div>
    </div>
  )
}
