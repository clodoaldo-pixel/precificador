import { useState, useEffect } from 'react'
import { api } from '../lib/api.js'
import { Card, InfoRow } from '../components/Card.jsx'
import { calcSimplesComerco, calcSimplesServicos } from '../utils/simples.js'
import { calcPrecoIdeal, calcPrecoMinimo, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../utils/pricing.js'
import { StatusBadge } from '../components/Card.jsx'

function calcCustoComercio(p) {
  const nota = parseFloat(p.nota) || 0
  const desconto = parseFloat(p.desconto) || 0
  const unidades = parseFloat(p.unidades) || 1
  const frete = parseFloat(p.frete) || 0
  return (nota * (1 - desconto / 100)) / unidades + frete / unidades
}

export default function Relatorios({ ramos }) {
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState('precificacao')
  const [cadastro, setCadastro] = useState({})
  const [dados, setDados] = useState({})

  useEffect(() => {
    async function load() {
      const c = await api.getDados('empresa', 'cadastro') || {}
      setCadastro(c)

      const result = {}
      for (const ramo of ramos) {
        const empresa = await api.getDados(ramo, 'empresa') || {}
        const produtos = await api.getDados(ramo, 'produtos') || {}
        const servicos = await api.getDados(ramo, 'servicos') || {}
        const equipe = await api.getDados(ramo, 'equipe') || {}
        result[ramo] = { empresa, produtos, servicos, equipe }
      }
      setDados(result)
      setLoaded(true)
    }
    load()
  }, [ramos.join(',')])

  if (!loaded) return <div className="card text-center py-10" style={{ color: 'var(--texto-suave)' }}>Carregando...</div>

  function getComercioRows() {
    const d = dados.comercio
    if (!d) return []
    const emp = d.empresa
    const rbt12 = parseFloat(emp.rbt12) || 0
    const vendasMes = parseFloat(emp.vendasMes) || (rbt12 / 12) || 0
    const totalFixas = [emp.aluguel, emp.salarios, emp.prolabore, emp.contador, emp.energia, emp.internet, emp.sistema, emp.outrasFixas]
      .reduce((s, v) => s + (parseFloat(v) || 0), 0)
    const totalVenda = (parseFloat(emp.taxaCartao) || 0) + (parseFloat(emp.comissao) || 0) + (parseFloat(emp.embalagens) || 0) + (parseFloat(emp.outrasVenda) || 0)
    const lucro = parseFloat(emp.lucro) || 0
    const imposto = emp.aliqManual !== undefined ? parseFloat(emp.aliqManual) : calcSimplesComerco(rbt12).aliq
    const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0

    return (d.produtos.produtos || []).filter(p => p.nome).map(p => {
      const custo = calcCustoComercio(p)
      const ideal = calcPrecoIdeal(custo, imposto, totalVenda, overheadPct, lucro)
      const minimo = calcPrecoMinimo(custo, imposto, totalVenda, overheadPct)
      const lh = p.precoAtual ? calcLucroAtual(parseFloat(p.precoAtual), custo, imposto, totalVenda, overheadPct) : null
      const sit = lh ? situacao(lh.pct, lucro) : ''
      return { ramo: 'Comércio', nome: p.nome, custo, ideal, minimo, lucroHoje: lh, sit, precoAtual: p.precoAtual }
    })
  }

  function getServicosRows() {
    const d = dados.servicos
    if (!d) return []
    const emp = d.empresa
    const rbt12 = parseFloat(emp.rbt12) || 0
    const folha12 = parseFloat(emp.folha12) || 0
    const totalFixas = [emp.aluguel, emp.contador, emp.softwares, emp.marketing, emp.energiaInternet, emp.outrasFixas]
      .reduce((s, v) => s + (parseFloat(v) || 0), 0)
    const totalVenda = (parseFloat(emp.taxaCartao) || 0) + (parseFloat(emp.comissao) || 0) + (parseFloat(emp.outrasVenda) || 0)
    const lucro = parseFloat(emp.lucro) || 0
    const imposto = emp.aliqManual !== undefined ? parseFloat(emp.aliqManual) : calcSimplesServicos(rbt12 || 1, folha12).aliq

    const pessoas = d.equipe.pessoas || []
    const custoEquipe = pessoas.reduce((s, p) => {
      const sal = parseFloat(p.salario) || 0
      const enc = parseFloat(p.encargos) >= 0 ? parseFloat(p.encargos) : (p.tipo === 'Funcionário CLT' ? 0.40 : p.tipo === 'Sócio (pró-labore)' ? 0.11 : 0)
      return s + sal * (1 + enc)
    }, 0)
    const horasVendidas = pessoas.reduce((s, p) => s + (parseFloat(p.horas) || 160) * (parseFloat(p.pctVendido) || 0), 0)
    const custoHora = horasVendidas > 0 ? (custoEquipe + totalFixas) / horasVendidas : 0

    return (d.servicos.servicos || []).filter(s => s.nome).map(s => {
      const horas = parseFloat(s.horas) || 0
      const extras = parseFloat(s.extras) || 0
      const custo = horas * custoHora + extras
      const ideal = calcPrecoIdeal(custo, imposto, totalVenda, 0, lucro)
      const lh = s.precoAtual ? calcLucroAtual(parseFloat(s.precoAtual), custo, imposto, totalVenda, 0) : null
      const sit = lh ? situacao(lh.pct, lucro) : ''
      return { ramo: 'Serviços', nome: s.nome, custo, ideal, minimo: null, lucroHoje: lh, sit, precoAtual: s.precoAtual }
    })
  }

  const allRows = [...getComercioRows(), ...getServicosRows()]
  const bons = allRows.filter(r => r.sit.startsWith?.('✔')).length
  const avisos = allRows.filter(r => r.sit.startsWith?.('⚠')).length
  const ruins = allRows.filter(r => r.sit.startsWith?.('✘') || r.sit.startsWith?.('❌')).length

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {[
          { key: 'precificacao', label: '📊 Precificação' },
          { key: 'resumo', label: '🏢 Resumo da Empresa' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition"
            style={tab === t.key
              ? { background: 'var(--azul-escuro)', color: '#fff' }
              : { background: 'var(--superficie)', color: 'var(--texto-suave)', border: '1px solid var(--borda)' }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'precificacao' && (
        <div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card className="text-center">
              <div className="text-2xl font-bold" style={{ color: 'var(--azul-escuro)' }}>{allRows.length}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>Total de itens</div>
            </Card>
            <Card className="text-center">
              <div className="text-2xl font-bold text-blue-600">{bons}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>Preço bom</div>
            </Card>
            <Card className="text-center">
              <div className="text-2xl font-bold text-amber-600">{avisos}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>Atenção</div>
            </Card>
            <Card className="text-center">
              <div className="text-2xl font-bold text-red-600">{ruins}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--texto-suave)' }}>Prejuízo</div>
            </Card>
          </div>

          {allRows.length === 0 ? (
            <Card className="text-center py-10">
              <p style={{ color: 'var(--texto-suave)' }}>Nenhum produto/serviço cadastrado ainda. Preencha os dados nos ramos selecionados.</p>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid var(--borda)' }}>
              <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--superficie)', borderBottom: '2px solid var(--borda)' }}>
                    <th className="py-2.5 px-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Ramo</th>
                    <th className="py-2.5 px-3 text-left text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Produto / Serviço</th>
                    <th className="py-2.5 px-3 text-right text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Custo</th>
                    <th className="py-2.5 px-3 text-right text-xs font-semibold uppercase" style={{ color: 'var(--azul-escuro)' }}>Preço Ideal</th>
                    <th className="py-2.5 px-3 text-right text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Mínimo</th>
                    <th className="py-2.5 px-3 text-right text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Preço Atual</th>
                    <th className="py-2.5 px-3 text-right text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Lucro Hoje</th>
                    <th className="py-2.5 px-3 text-xs font-semibold uppercase" style={{ color: 'var(--texto-suave)' }}>Situação</th>
                  </tr>
                </thead>
                <tbody style={{ background: 'white' }}>
                  {allRows.map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--borda)' }}>
                      <td className="py-2.5 px-3 text-xs font-medium">
                        <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--azul-claro)', color: 'var(--azul-escuro)' }}>{r.ramo}</span>
                      </td>
                      <td className="py-2.5 px-3 font-medium">{r.nome}</td>
                      <td className="py-2.5 px-3 text-right" style={{ color: 'var(--texto-suave)' }}>{fmtBRL(r.custo)}</td>
                      <td className="py-2.5 px-3 text-right font-bold" style={{ color: 'var(--azul-escuro)' }}>{fmtBRL(r.ideal)}</td>
                      <td className="py-2.5 px-3 text-right" style={{ color: 'var(--texto-suave)' }}>{r.minimo ? fmtBRL(r.minimo) : '—'}</td>
                      <td className="py-2.5 px-3 text-right">{r.precoAtual ? fmtBRL(parseFloat(r.precoAtual)) : '—'}</td>
                      <td className="py-2.5 px-3 text-right">{r.lucroHoje ? fmtPct(r.lucroHoje.pct) : '—'}</td>
                      <td className="py-2.5 px-3"><StatusBadge status={r.sit} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'resumo' && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card title="Dados da Empresa">
            <InfoRow label="Razão Social" value={cadastro.razaoSocial || '—'} />
            <InfoRow label="Nome Fantasia" value={cadastro.nomeFantasia || '—'} />
            <InfoRow label="CNPJ" value={cadastro.cnpj || '—'} />
            <InfoRow label="Regime" value={
              { simples: 'Simples Nacional', lucro_presumido: 'Lucro Presumido', lucro_real: 'Lucro Real', mei: 'MEI' }[cadastro.regime] || '—'
            } />
            <InfoRow label="Telefone" value={cadastro.telefone || '—'} />
            <InfoRow label="E-mail" value={cadastro.email || '—'} />
            <InfoRow label="Cidade/UF" value={cadastro.cidade ? `${cadastro.cidade}/${cadastro.uf}` : '—'} />
          </Card>

          <div>
            <Card title="Contador">
              <InfoRow label="Nome" value={cadastro.contadorNome || '—'} />
              <InfoRow label="Telefone" value={cadastro.contadorTel || '—'} />
              <InfoRow label="E-mail" value={cadastro.contadorEmail || '—'} />
            </Card>

            <Card title="Ramos Ativos" className="mt-4">
              {ramos.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--texto-suave)' }}>Nenhum ramo selecionado.</p>
              ) : (
                <div className="space-y-2">
                  {ramos.map(r => {
                    const d = dados[r]
                    const count = r === 'servicos'
                      ? (d?.servicos?.servicos || []).filter(s => s.nome).length
                      : (d?.produtos?.produtos || []).filter(p => p.nome).length
                    const labels = { comercio: 'Comércio', servicos: 'Serviços', panificacao: 'Panificação' }
                    return (
                      <div key={r} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--borda)' }}>
                        <span className="text-sm font-medium">{labels[r]}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--azul-claro)', color: 'var(--azul-escuro)' }}>
                          {count} {count === 1 ? 'item' : 'itens'}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>

            <Card title="Indicadores Gerais" className="mt-4">
              <InfoRow label="Total de itens" value={allRows.length} highlight />
              <InfoRow label="Preço bom" value={bons} />
              <InfoRow label="Precisam atenção" value={avisos} />
              <InfoRow label="Prejuízo" value={ruins} />
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
