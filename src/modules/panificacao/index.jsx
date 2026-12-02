import { useState, useEffect } from 'react'
import { api } from '../../lib/api.js'
import { Wizard, NavButtons } from '../../components/Wizard.jsx'
import Empresa from './steps/Empresa.jsx'
import Ingredientes from './steps/Ingredientes.jsx'
import Produtos from './steps/Produtos.jsx'
import Receitas from './steps/Receitas.jsx'
import Precos from './steps/Precos.jsx'
import Resultado from './steps/Resultado.jsx'

const STEPS = ['Empresa', 'Ingredientes', 'Produtos', 'Receitas', 'Preços', 'Resultado']

const DEF_EMPRESA = {
  nome: '', regime: 'lucro_presumido', vendasMes: '',
  aluguel: '', salariosAdmin: '', prolabore: '', contador: '', energiaGas: '', outrasFixas: '',
  custoEquipeProd: '', pessoasProd: '', horasProd: '',
  taxaCartao: 0.03, aplicativos: 0, outrasVenda: 0.01, lucro: 0.12,
}

export default function ModuloPanificacao({ modulo }) {
  const [step, setStep] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [empresa, setEmpresa] = useState(DEF_EMPRESA)
  const [ingredientes, setIngredientes] = useState({ ingredientes: [] })
  const [produtos, setProdutos] = useState({ produtos: [] })
  const [receitas, setReceitas] = useState({ receitas: {} })

  useEffect(() => {
    Promise.all([
      api.getDados(modulo, 'empresa'),
      api.getDados(modulo, 'ingredientes'),
      api.getDados(modulo, 'produtos'),
      api.getDados(modulo, 'receitas'),
    ]).then(([e, ing, prod, rec]) => {
      if (e) setEmpresa(e)
      if (ing) setIngredientes(ing)
      if (prod) setProdutos(prod)
      if (rec) setReceitas(rec)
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
      {step === 1 && <Ingredientes data={ingredientes} onChange={upd(setIngredientes, 'ingredientes')} />}
      {step === 2 && <Produtos data={produtos} onChange={upd(setProdutos, 'produtos')} />}
      {step === 3 && <Receitas data={receitas} onChange={upd(setReceitas, 'receitas')} ingredientesData={ingredientes} produtosData={produtos} />}
      {step === 4 && <Precos empresaData={empresa} ingredientesData={ingredientes} produtosData={produtos} receitasData={receitas} />}
      {step === 5 && <Resultado empresaData={empresa} ingredientesData={ingredientes} produtosData={produtos} receitasData={receitas} />}
      <NavButtons current={step} total={STEPS.length} onPrev={() => setStep(s => s - 1)} onNext={() => setStep(s => s + 1)} />
    </div>
  )
}
