export function Wizard({ steps, current, onGo }) {
  return (
    <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-1">
          <button
            onClick={() => onGo(i)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition"
            style={
              i === current
                ? { background: 'var(--verde-escuro)', color: '#fff' }
                : i < current
                ? { background: 'var(--verde-claro)', color: 'var(--verde-escuro)' }
                : { background: 'var(--borda)', color: 'var(--texto-suave)' }
            }
          >
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
              style={
                i === current
                  ? { background: 'rgba(255,255,255,0.2)', color: '#fff' }
                  : i < current
                  ? { background: 'var(--verde)', color: '#fff' }
                  : { background: 'var(--superficie)', color: 'var(--texto-suave)' }
              }
            >
              {i < current ? '✓' : i + 1}
            </span>
            {s}
          </button>
          {i < steps.length - 1 && (
            <span className="text-xs" style={{ color: 'var(--borda)' }}>›</span>
          )}
        </div>
      ))}
    </div>
  )
}

export function NavButtons({ current, total, onPrev, onNext, nextLabel }) {
  return (
    <div className="flex justify-between mt-6 pt-4" style={{ borderTop: '1px solid var(--borda)' }}>
      {current > 0
        ? <button onClick={onPrev} className="btn-secondary">← Anterior</button>
        : <div />}
      {current < total - 1 && (
        <button onClick={onNext} className="btn-primary">
          {nextLabel || 'Próximo →'}
        </button>
      )}
    </div>
  )
}
