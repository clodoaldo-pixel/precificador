import { useState } from 'react'
import { useAuth } from '../lib/auth.jsx'

export default function AuthGate({ children }) {
  if (window.electronAPI) return children
  const { loggedIn } = useAuth()
  if (loggedIn) return children
  return <LoginScreen />
}

function LoginScreen() {
  const { login, register } = useAuth()
  const [modo, setModo] = useState('login') // 'login' | 'register'
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErro('')
    setLoading(true)
    try {
      if (modo === 'login') await login(email, senha)
      else await register(email, senha)
    } catch (err) {
      setErro(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--superficie)' }}>
      {/* Painel esquerdo — identidade */}
      <div
        className="hidden md:flex flex-col justify-between w-2/5 p-12"
        style={{ background: 'var(--verde-escuro)' }}
      >
        <div>
          <div className="text-white text-2xl font-bold tracking-tight mb-1">Precificador</div>
          <div className="text-blue-300 text-sm">Ferramenta de apoio à precificação</div>
        </div>

        <div className="space-y-8">
          {[
            { n: '3', desc: 'módulos de precificação', sub: 'Comércio, Serviços e Panificação' },
            { n: '100%', desc: 'baseado no Simples Nacional', sub: 'Cálculo automático do DAS' },
            { n: '∞', desc: 'produtos por empresa', sub: 'Sem limite de cadastros' },
          ].map((item, i) => (
            <div key={i}>
              <div className="text-4xl font-bold text-white mb-0.5">{item.n}</div>
              <div className="text-blue-200 text-sm font-medium">{item.desc}</div>
              <div className="text-blue-400 text-xs mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>

        <p className="text-blue-500 text-xs">
          Ferramenta de apoio. Não substitui orientação do contador.
        </p>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Logo mobile */}
          <div className="md:hidden mb-8 text-center">
            <div className="text-xl font-bold" style={{ color: 'var(--verde-escuro)' }}>Precificador</div>
          </div>

          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--texto)' }}>
            {modo === 'login' ? 'Entrar' : 'Criar conta'}
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--texto-suave)' }}>
            {modo === 'login'
              ? 'Acesse seus dados de precificação'
              : 'Crie sua conta e comece a precificar'}
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--texto)' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="seu@email.com"
                className="input-amarelo"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--texto)' }}>
                Senha {modo === 'register' && <span className="font-normal text-xs" style={{ color: 'var(--texto-suave)' }}>(mín. 6 caracteres)</span>}
              </label>
              <input
                type="password"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                minLength={modo === 'register' ? 6 : 1}
                placeholder="••••••"
                className="input-amarelo"
              />
            </div>

            {erro && (
              <div className="text-sm rounded-lg px-3 py-2.5 bg-red-50 text-red-700 border border-red-100">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? 'Aguarde...' : modo === 'login' ? 'Entrar' : 'Criar conta'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-sm" style={{ color: 'var(--texto-suave)' }}>
              {modo === 'login' ? 'Ainda não tem conta?' : 'Já tem conta?'}
            </span>{' '}
            <button
              onClick={() => { setModo(modo === 'login' ? 'register' : 'login'); setErro('') }}
              className="text-sm font-semibold"
              style={{ color: 'var(--verde-escuro)' }}
            >
              {modo === 'login' ? 'Criar conta' : 'Entrar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
