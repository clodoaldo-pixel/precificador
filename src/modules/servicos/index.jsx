import { useState, useEffect } from 'react'
import { api } from '../../lib/api.js'
import { Wizard, NavButtons } from '../../components/Wizard.jsx'
import Empresa from './steps/Empresa.jsx'
import Equipe from './steps/Equipe.jsx'
import Servicos from './steps/Servicos.jsx'
import Resultado from './steps/Resultado.jsx'

const STEPS = ['Empresa', 'Equipe', 'Serviços', 'Resultado']

const DEF_EMPRESA = {
  nome: '', rbt12: '', folha12: '',
  aluguel: '', contador: '', softwares: '', marketing: '', energiaInternet: '', outrasFixas: '',
  taxaCartao: 0.02, comissao: 0.01, outrasVenda: 0, lucro: 0.20,
}

export default function ModuloServicos({ modulo }) {
  const [step, setStep] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState(DEF_EMPRESA)
  const [equipe, setEquipe] = useState({ pessoas: [] })
  const [servicos, setServicos] = useState({ servicos: [] })

  useEffect(() => {
    Promise.all([
      api.getDados(modulo, 'empresa'),
      api.getDados(modulo, 'equipe'),
      api.getDados(modulo, 'servicos'),
    ]).then(([e, eq, s]) => {
      if (e) setEmpresa(e)
      if (eq) setEquipe(eq)
      if (s) setServicos(s)
      setLoaded(true)
    })
  }, [modulo])

  function upd(setter, chave) {
    return d => { setter(d); api.setDados(modulo, chave, d) }
  }

  if (!loaded) return (
    <div className="card text-center py-10" style={{ color: 'var(--texto-suave)' }}>
      Carregando dados...
    </div>
  )

  return (
    <div>
      <Wizard steps={STEPS} current={step} onGo={setStep} />
      {step === 0 && <Empresa data={empresa} onChange={upd(setEmpresa, 'empresa')} />}
      {step === 1 && <Equipe data={equipe} onChange={upd(setEquipe, 'equipe')} empresaData={empresa} />}
      {step === 2 && <Servicos data={servicos} onChange={upd(setServicos, 'servicos')} empresaData={empresa} equipeData={equipe} />}
      {step === 3 && <Resultado empresaData={empresa} equipeData={equipe} servicosData={servicos} />}
      <NavButtons current={step} total={STEPS.length} onPrev={() => setStep(s => s - 1)} onNext={() => setStep(s => s + 1)} />
    </div>
  )
}
