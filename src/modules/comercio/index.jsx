import { useState, useEffect } from 'react'
import { api } from '../../lib/api.js'
import { Wizard, NavButtons } from '../../components/Wizard.jsx'
import Empresa from './steps/Empresa.jsx'
import Produtos from './steps/Produtos.jsx'
import Canais from './steps/Canais.jsx'
import Resultado from './steps/Resultado.jsx'

const STEPS = ['Empresa', 'Produtos', 'Canais', 'Resultado']

const DEF_EMPRESA = {
  nome: '', rbt12: '', vendasMes: '', aluguel: '', salarios: '', prolabore: '',
  contador: '', energia: '', internet: '', sistema: '', outrasFixas: '',
  taxaCartao: 0.03, comissao: 0, embalagens: 0.01, outrasVenda: 0, lucro: 0.15,
}

export default function ModuloComerco({ modulo }) {
  const [step, setStep] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState(DEF_EMPRESA)
  const [produtos, setProdutos] = useState({ produtos: [] })
  const [canais, setCanais] = useState({})

  useEffect(() => {
    Promise.all([
      api.getDados(modulo, 'empresa'),
      api.getDados(modulo, 'produtos'),
      api.getDados(modulo, 'canais'),
    ]).then(([e, p, c]) => {
      if (e) setEmpresa(e)
      if (p) setProdutos(p)
      if (c) setCanais(c)
      setLoaded(true)
    })
  }, [modulo])

  function updateEmpresa(d) { setEmpresa(d); api.setDados(modulo, 'empresa', d) }
  function updateProdutos(d) { setProdutos(d); api.setDados(modulo, 'produtos', d) }
  function updateCanais(d) { setCanais(d); api.setDados(modulo, 'canais', d) }

  if (!loaded) return (
    <div className="card text-center py-10" style={{ color: 'var(--texto-suave)' }}>
      Carregando dados...
    </div>
  )

  return (
    <div>
      <Wizard steps={STEPS} current={step} onGo={setStep} />
      {step === 0 && <Empresa data={empresa} onChange={updateEmpresa} />}
      {step === 1 && <Produtos data={produtos} onChange={updateProdutos} empresaData={empresa} />}
      {step === 2 && <Canais data={canais} onChange={updateCanais} empresaData={empresa} produtosData={produtos} />}
      {step === 3 && <Resultado empresaData={empresa} produtosData={produtos} />}
      <NavButtons current={step} total={STEPS.length} onPrev={() => setStep(s => s - 1)} onNext={() => setStep(s => s + 1)} />
    </div>
  )
}
