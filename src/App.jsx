import { useState, useEffect, useCallback } from 'react'
import { AuthProvider } from './lib/auth.jsx'
import AuthGate from './components/AuthGate.jsx'
import SplashScreen from './components/SplashScreen.jsx'
import { useAuth } from './lib/auth.jsx'
import { api } from './lib/api.js'
import CadastroEmpresa from './pages/CadastroEmpresa.jsx'
import CadastroProdutos from './pages/CadastroProdutos.jsx'
import Relatorios from './pages/Relatorios.jsx'

function AppShell() {
  const { email, logout } = useAuth()
  const [ativo, setAtivo] = useState('empresa')
  const [cadastro, setCadastro] = useState({})
  const [loaded, setLoaded] = useState(false)
  const [backupMsg, setBackupMsg] = useState('')
  const [showSplash, setShowSplash] = useState(true)
  const onSplashFinish = useCallback(() => setShowSplash(false), [])

  async function doBackup() {
    if (!window.electronAPI?.backup) return
    const r = await window.electronAPI.backup()
    if (r.ok) { setBackupMsg('Backup salvo!'); setTimeout(() => setBackupMsg(''), 3000) }
  }

  async function doRestore() {
    if (!window.electronAPI?.restore) return
    if (!confirm('Restaurar backup vai substituir todos os dados atuais. Continuar?')) return
    const r = await window.electronAPI.restore()
    if (r.ok) { alert('Backup restaurado. O app vai reiniciar.'); location.reload() }
  }

  useEffect(() => {
    api.getDados('empresa', 'cadastro').then(d => {
      if (d) setCadastro(d)
      setLoaded(true)
    })
  }, [])

  function updateCadastro(d) {
    setCadastro(d)
    api.setDados('empresa', 'cadastro', d)
  }

  const ramos = cadastro.ramos || []

  const tabs = [
    { key: 'empresa', label: '🏢 Empresa' },
    { key: 'produtos', label: '📦 Produtos' },
    { key: 'relatorios', label: '📊 Relatórios' },
  ]

  if (!loaded) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--superficie)' }}>
      <p style={{ color: 'var(--texto-suave)' }}>Carregando...</p>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ background: 'var(--superficie)' }}>
      {showSplash && <SplashScreen onFinish={onSplashFinish} />}
      <header className="sticky top-0 z-10 shadow-card" style={{ background: 'var(--azul-escuro)' }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <img src="./logo.svg" alt="Precificador" className="w-8 h-8" />
            <div className="min-w-0">
              <span className="text-white font-bold text-base tracking-tight">Precificador</span>
              <span className="hidden sm:inline text-xs ml-2 px-2 py-0.5 rounded-full font-semibold"
                style={{ background: 'rgba(34,197,94,0.2)', color: '#86efac', border: '1px solid rgba(34,197,94,0.3)' }}>
                Gratuito
              </span>
              <span className="hidden sm:inline text-blue-300 text-xs ml-2">
                Ferramenta de apoio — não substitui orientação do contador
              </span>
            </div>
          </div>

          <nav className="flex gap-1 ml-auto overflow-x-auto">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setAtivo(t.key)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap"
                style={
                  ativo === t.key
                    ? { background: 'rgba(255,255,255,0.2)', color: '#fff' }
                    : { color: 'rgba(255,255,255,0.7)' }
                }
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {window.electronAPI && (
              <>
                <button
                  onClick={doBackup}
                  className="text-xs px-2.5 py-1 rounded-full font-medium transition"
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}
                  title="Exportar backup do banco de dados"
                >
                  💾 Backup
                </button>
                <button
                  onClick={doRestore}
                  className="text-xs px-2.5 py-1 rounded-full font-medium transition"
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}
                  title="Restaurar backup do banco de dados"
                >
                  📂 Restaurar
                </button>
              </>
            )}
            {!window.electronAPI && (
              <>
                <span className="hidden md:block text-xs text-blue-300 max-w-[140px] truncate">{email}</span>
                <button
                  onClick={logout}
                  className="text-xs px-2.5 py-1 rounded-full font-medium transition"
                  style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}
                >
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {backupMsg && (
        <div className="max-w-6xl mx-auto px-4 mt-3">
          <div className="px-4 py-2.5 rounded-lg text-sm font-medium text-center"
            style={{ background: 'var(--azul-claro)', color: 'var(--azul-escuro)', border: '1px solid var(--azul-escuro)' }}>
            {backupMsg}
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-6">
        {ativo === 'empresa' && (
          <>
            <div className="mb-5">
              <h2 className="text-xl font-bold" style={{ color: 'var(--azul-escuro)' }}>Cadastro da Empresa</h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--texto-suave)' }}>Dados gerais e ramos de atuação</p>
            </div>
            <CadastroEmpresa data={cadastro} onChange={updateCadastro} />
          </>
        )}

        {ativo === 'produtos' && (
          <>
            <div className="mb-5">
              <h2 className="text-xl font-bold" style={{ color: 'var(--azul-escuro)' }}>Cadastro de Produtos</h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--texto-suave)' }}>Produtos e serviços por ramo de atuação</p>
            </div>
            <CadastroProdutos ramos={ramos} />
          </>
        )}

        {ativo === 'relatorios' && (
          <>
            <div className="mb-5">
              <h2 className="text-xl font-bold" style={{ color: 'var(--azul-escuro)' }}>Relatórios</h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--texto-suave)' }}>Precificação consolidada e resumo da empresa</p>
            </div>
            <Relatorios ramos={ramos} />
          </>
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <AppShell />
      </AuthGate>
    </AuthProvider>
  )
}
