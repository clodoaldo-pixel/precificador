import { useState, useEffect } from 'react'

const WHATSAPP_NUMBER = '5588993069428'
const WHATSAPP_MSG = encodeURIComponent('Olá! Gostaria de solicitar uma demonstração do sistema de gestão TI Sistemas.')
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`

export default function SplashScreen({ onFinish }) {
  const [visible, setVisible] = useState(true)
  const [fade, setFade] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setFade(true), 4500)
    const t2 = setTimeout(() => { setVisible(false); onFinish() }, 5000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onFinish])

  if (!visible) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'linear-gradient(135deg, #1a3a8f 0%, #2563eb 50%, #1e40af 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'opacity 0.5s ease',
        opacity: fade ? 0 : 1,
      }}
    >
      <div style={{ maxWidth: 800, width: '90%', textAlign: 'center', padding: '2rem' }}>
        {/* Logo TI Sistemas */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 100, height: 100, borderRadius: 24,
            background: 'linear-gradient(145deg, #1e3a8a, #2563eb)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            border: '2px solid rgba(255,255,255,0.15)',
          }}>
            <span style={{ fontSize: 42, fontWeight: 800, color: '#fff', fontFamily: 'system-ui' }}>
              T<span style={{ color: '#f97316' }}>.</span>i
            </span>
          </div>
        </div>

        <h1 style={{
          color: '#fff', fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
          fontWeight: 800, lineHeight: 1.15, marginBottom: '0.5rem',
          fontFamily: 'system-ui, sans-serif',
        }}>
          <span style={{ color: '#f97316' }}>SISTEMAS</span>
        </h1>
        <p style={{
          color: '#93c5fd', fontSize: 'clamp(0.7rem, 2vw, 0.9rem)',
          letterSpacing: '0.15em', fontWeight: 600, textTransform: 'uppercase',
          marginBottom: '2rem',
        }}>
          Assistência Técnica
        </p>

        <p style={{
          color: '#e0e7ff', fontSize: 'clamp(0.85rem, 2.5vw, 1.1rem)',
          lineHeight: 1.6, marginBottom: '2rem', maxWidth: 500, marginInline: 'auto',
        }}>
          Sistema de gestão completo, online e offline, com emissão
          de documentos fiscais e integração TEF.
        </p>

        {/* Badges */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
          gap: '0.75rem', marginBottom: '2.5rem',
        }}>
          {['NF-e, NFC-e e NFS-e', 'Online e offline', 'TEF / Pinpad / PIX'].map(t => (
            <span key={t} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.1)', borderRadius: 20,
              padding: '6px 14px', color: '#bfdbfe', fontSize: '0.75rem',
              border: '1px solid rgba(255,255,255,0.1)',
            }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="7" fill="#22c55e" opacity="0.8"/>
                <path d="M4 7l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t}
            </span>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem' }}>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => {
              if (window.electronAPI) {
                e.preventDefault()
                window.electronAPI.openExternal?.(WHATSAPP_URL) ||
                  window.open(WHATSAPP_URL, '_blank')
              }
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: '#f97316', color: '#fff', border: 'none',
              borderRadius: 30, padding: '12px 28px',
              fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(249,115,22,0.4)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.564a.5.5 0 00.647.647l4.53-1.495A11.952 11.952 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.37 0-4.567-.686-6.42-1.869l-.447-.29-2.909.959.959-2.909-.29-.447A9.953 9.953 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z"/>
            </svg>
            Solicitar demonstração
          </a>

          <button
            onClick={() => { setFade(true); setTimeout(() => { setVisible(false); onFinish() }, 500) }}
            style={{
              background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: 30, padding: '12px 28px',
              fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
            }}
          >
            Entrar no sistema
          </button>
        </div>

        {/* Ferramenta Gratuita badge */}
        <div style={{
          marginTop: '2rem', display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(34,197,94,0.15)', borderRadius: 20,
          padding: '6px 16px', border: '1px solid rgba(34,197,94,0.3)',
        }}>
          <span style={{ fontSize: 14 }}>✅</span>
          <span style={{ color: '#86efac', fontSize: '0.8rem', fontWeight: 600 }}>
            Precificador — Ferramenta 100% Gratuita
          </span>
        </div>
      </div>
    </div>
  )
}
