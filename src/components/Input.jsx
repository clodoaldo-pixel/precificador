export function Input({ label, value, onChange, onBlur, type = 'number', hint, prefix, suffix, readOnly, step, placeholder }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--texto)' }}>
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3 text-sm pointer-events-none z-10" style={{ color: 'var(--texto-suave)' }}>
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value ?? ''}
          onChange={e => {
            if (!onChange) return
            const v = e.target.value
            if (type === 'number') onChange(v === '' ? '' : parseFloat(v))
            else onChange(v)
          }}
          readOnly={readOnly}
          step={step}
          placeholder={placeholder}
          onBlur={onBlur}
          className="input-amarelo"
          style={{
            paddingLeft: prefix ? '2.25rem' : '0.75rem',
            paddingRight: suffix ? '2.75rem' : '0.75rem',
          }}
        />
        {suffix && (
          <span className="absolute right-3 text-sm pointer-events-none" style={{ color: 'var(--texto-suave)' }}>
            {suffix}
          </span>
        )}
      </div>
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>{hint}</p>}
    </div>
  )
}

export function Select({ label, value, onChange, options, hint, readOnly }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--texto)' }}>
          {label}
        </label>
      )}
      <select
        value={value ?? ''}
        onChange={e => onChange && onChange(e.target.value)}
        disabled={readOnly}
        className="input-amarelo"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>{hint}</p>}
    </div>
  )
}
