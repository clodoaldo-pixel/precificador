import { useState, useEffect } from 'react'
import { api } from '../lib/api.js'

import ComercioEmpresa from '../modules/comercio/steps/Empresa.jsx'
import ComercioProdutos from '../modules/comercio/steps/Produtos.jsx'

import ServicosEmpresa from '../modules/servicos/steps/Empresa.jsx'
import ServicosEquipe from '../modules/servicos/steps/Equipe.jsx'
import ServicosServicos from '../modules/servicos/steps/Servicos.jsx'

import PanificacaoEmpresa from '../modules/panificacao/steps/Empresa.jsx'
import PanificacaoIngredientes from '../modules/panificacao/steps/Ingredientes.jsx'
import PanificacaoProdutos from '../modules/panificacao/steps/Produtos.jsx'
import PanificacaoReceitas from '../modules/panificacao/steps/Receitas.jsx'

const RAMO_LABELS = {
  comercio: '🛒 Comércio',
  servicos: '💼 Serviços',
  panificacao: '🥖 Panificação',
}

function ComercioSection() {
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState({})
  const [produtos, setProdutos] = useState({ produtos: [] })
  const [secao, setSecao] = useState('produtos')

  useEffect(() => {
    Promise.all([
      api.getDados('comercio', 'empresa'),
      api.getDados('comercio', 'produtos'),
    ]).then(([e, p]) => {
      if (e) setEmpresa(e)
      if (p) setProdutos(p)
      setLoaded(true)
    })
  }, [])

  function updEmpresa(d) { setEmpresa(d); api.setDados('comercio', 'empresa', d) }
  function updProdutos(d) { setProdutos(d); api.setDados('comercio', 'produtos', d) }

  if (!loaded) return <Loading />

  return (
    <div>
      <SectionTabs secao={secao} onChange={setSecao} tabs={[
        { key: 'produtos', label: 'Produtos' },
        { key: 'empresa', label: 'Dados Financeiros' },
      ]} />
      {secao === 'empresa' && <ComercioEmpresa data={empresa} onChange={updEmpresa} />}
      {secao === 'produtos' && <ComercioProdutos data={produtos} onChange={updProdutos} empresaData={empresa} />}
    </div>
  )
}

function ServicosSection() {
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState({})
  const [equipe, setEquipe] = useState({ pessoas: [] })
  const [servicos, setServicos] = useState({ servicos: [] })
  const [secao, setSecao] = useState('servicos')

  useEffect(() => {
    Promise.all([
      api.getDados('servicos', 'empresa'),
      api.getDados('servicos', 'equipe'),
      api.getDados('servicos', 'servicos'),
    ]).then(([e, eq, s]) => {
      if (e) setEmpresa(e)
      if (eq) setEquipe(eq)
      if (s) setServicos(s)
      setLoaded(true)
    })
  }, [])

  function updEmpresa(d) { setEmpresa(d); api.setDados('servicos', 'empresa', d) }
  function updEquipe(d) { setEquipe(d); api.setDados('servicos', 'equipe', d) }
  function updServicos(d) { setServicos(d); api.setDados('servicos', 'servicos', d) }

  if (!loaded) return <Loading />

  return (
    <div>
      <SectionTabs secao={secao} onChange={setSecao} tabs={[
        { key: 'servicos', label: 'Serviços' },
        { key: 'equipe', label: 'Equipe' },
        { key: 'empresa', label: 'Dados Financeiros' },
      ]} />
      {secao === 'empresa' && <ServicosEmpresa data={empresa} onChange={updEmpresa} />}
      {secao === 'equipe' && <ServicosEquipe data={equipe} onChange={updEquipe} empresaData={empresa} />}
      {secao === 'servicos' && <ServicosServicos data={servicos} onChange={updServicos} empresaData={empresa} equipeData={equipe} />}
    </div>
  )
}

function PanificacaoSection() {
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState({})
  const [ingredientes, setIngredientes] = useState({ ingredientes: [] })
  const [produtos, setProdutos] = useState({ produtos: [] })
  const [receitas, setReceitas] = useState({ receitas: {} })
  const [secao, setSecao] = useState('produtos')

  useEffect(() => {
    Promise.all([
      api.getDados('panificacao', 'empresa'),
      api.getDados('panificacao', 'ingredientes'),
      api.getDados('panificacao', 'produtos'),
      api.getDados('panificacao', 'receitas'),
    ]).then(([e, ing, prod, rec]) => {
      if (e) setEmpresa(e)
      if (ing) setIngredientes(ing)
      if (prod) setProdutos(prod)
      if (rec) setReceitas(rec)
      setLoaded(true)
    })
  }, [])

  function upd(setter, chave) {
    return d => { setter(d); api.setDados('panificacao', chave, d) }
  }

  if (!loaded) return <Loading />

  return (
    <div>
      <SectionTabs secao={secao} onChange={setSecao} tabs={[
        { key: 'produtos', label: 'Produtos' },
        { key: 'ingredientes', label: 'Ingredientes' },
        { key: 'receitas', label: 'Receitas' },
        { key: 'empresa', label: 'Dados Financeiros' },
      ]} />
      {secao === 'empresa' && <PanificacaoEmpresa data={empresa} onChange={upd(setEmpresa, 'empresa')} />}
      {secao === 'ingredientes' && <PanificacaoIngredientes data={ingredientes} onChange={upd(setIngredientes, 'ingredientes')} />}
      {secao === 'produtos' && <PanificacaoProdutos data={produtos} onChange={upd(setProdutos, 'produtos')} />}
      {secao === 'receitas' && <PanificacaoReceitas data={receitas} onChange={upd(setReceitas, 'receitas')} ingredientesData={ingredientes} produtosData={produtos} />}
    </div>
  )
}

function SectionTabs({ secao, onChange, tabs }) {
  return (
    <div className="flex gap-1 mb-5 overflow-x-auto pb-1">
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap"
          style={secao === t.key
            ? { background: 'var(--azul-claro)', color: 'var(--azul-escuro)', border: '1px solid var(--azul-escuro)' }
            : { background: 'var(--superficie)', color: 'var(--texto-suave)', border: '1px solid var(--borda)' }
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function Loading() {
  return <div className="card text-center py-10" style={{ color: 'var(--texto-suave)' }}>Carregando...</div>
}

const SECTIONS = {
  comercio: ComercioSection,
  servicos: ServicosSection,
  panificacao: PanificacaoSection,
}

export default function CadastroProdutos({ ramos }) {
  const [ramoAtivo, setRamoAtivo] = useState(ramos[0] || 'comercio')

  if (ramos.length === 0) {
    return (
      <div className="card text-center py-10">
        <p className="text-sm" style={{ color: 'var(--texto-suave)' }}>
          Nenhum ramo selecionado. Vá na aba <strong>Empresa</strong> e marque os ramos de atuação.
        </p>
      </div>
    )
  }

  const ativo = ramos.includes(ramoAtivo) ? ramoAtivo : ramos[0]
  const Section = SECTIONS[ativo]

  return (
    <div>
      {ramos.length > 1 && (
        <div className="flex gap-2 mb-6">
          {ramos.map(r => (
            <button
              key={r}
              onClick={() => setRamoAtivo(r)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition"
              style={ativo === r
                ? { background: 'var(--azul-escuro)', color: '#fff' }
                : { background: 'var(--superficie)', color: 'var(--texto-suave)', border: '1px solid var(--borda)' }
              }
            >
              {RAMO_LABELS[r]}
            </button>
          ))}
        </div>
      )}

      {Section && <Section key={ativo} />}
    </div>
  )
}
