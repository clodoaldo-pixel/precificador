import { calcSimplesComerco } from '../../../utils/simples.js'
import { calcPrecoIdeal, calcPrecoMinimo, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js'
import { StatusBadge } from '../../../components/Card.jsx'

function calcCusto(p) {
  const nota = parseFloat(p.nota) || 0
  const desconto = parseFloat(p.desconto) || 0
  const unidades = parseFloat(p.unidades) || 1
  const frete = parseFloat(p.frete) || 0
  return (nota * (1 - desconto / 100)) / unidades + frete / unidades
}

function Cell({ children, highlight }) {
  return (
    <td
      className="py-3 px-3 text-sm"
      style={highlight ? { background: 'var(--ouro-claro)' } : {}}
    >
      {children}
    </td>
  )
}

function InlineInput({ value, onChange, type = 'text', placeholder, width = '100%' }) {
  return (
    <input
      type={type}
      value={value ?? ''}
      onChange={e => onChange(type === 'number' ? (e.target.value === '' ? '' : parseFloat(e.target.value)) : e.target.value)}
      placeholder={placeholder}
      style={{
        width,
        background: 'transparent',
        border: 'none',
        outline: 'none',
        fontSize: '0.875rem',
        color: 'var(--texto)',
        fontFamily: 'inherit',
      }}
    />
  )
}

function ProdutoRow({ p, idx, onChange, onRemove, imposto, gastoVenda, overheadPct, lucro }) {
  const custo = calcCusto(p)
  const ideal = calcPrecoIdeal(custo, imposto, gastoVenda, overheadPct, lucro)
  const minimo = calcPrecoMinimo(custo, imposto, gastoVenda, overheadPct)
  const lucroHoje = p.precoAtual ? calcLucroAtual(parseFloat(p.precoAtual), custo, imposto, gastoVenda, overheadPct) : null
  const sit = lucroHoje ? situacao(lucroHoje.pct, lucro) : ''

  function set(field) {
    return val => onChange(idx, { ...p, [field]: val })
  }

  return (
    <tr style={{ borderBottom: '1px solid var(--borda)' }} className="group">
      <Cell highlight>
        <InlineInput value={p.nome} onChange={set('nome')} placeholder="Nome do produto" />
      </Cell>
      <Cell highlight>
        <InlineInput value={p.nota} onChange={set('nota')} type="number" placeholder="0,00" width="80px" />
      </Cell>
      <Cell highlight>
        <InlineInput value={p.desconto} onChange={set('desconto')} type="number" placeholder="0" width="52px" />
      </Cell>
      <Cell highlight>
        <InlineInput value={p.unidades} onChange={set('unidades')} type="number" placeholder="1" width="52px" />
      </Cell>
      <Cell highlight>
        <InlineInput value={p.frete} onChange={set('frete')} type="number" placeholder="0,00" width="72px" />
      </Cell>
      <Cell highlight>
        <InlineInput value={p.precoAtual} onChange={set('precoAtual')} type="number" placeholder="opcional" width="80px" />
      </Cell>
      <td className="py-3 px-3 text-sm text-right" style={{ color: 'var(--texto-suave)' }}>
        {fmtBRL(custo)}
      </td>
      <td className="py-3 px-3 text-sm text-right font-bold" style={{ color: 'var(--verde-escuro)' }}>
        {fmtBRL(ideal)}
      </td>
      <td className="py-3 px-3 text-sm text-right" style={{ color: 'var(--texto-suave)' }}>
        {fmtBRL(minimo)}
      </td>
      <td className="py-3 px-3 text-sm text-right" style={{ color: 'var(--texto)' }}>
        {lucroHoje ? fmtPct(lucroHoje.pct) : <span style={{ color: 'var(--borda)' }}>—</span>}
      </td>
      <td className="py-3 px-3">
        <StatusBadge status={sit} />
      </td>
      <td className="py-3 px-2">
        <button
          onClick={() => onRemove(idx)}
          className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-full flex items-center justify-center text-sm"
          style={{ background: 'var(--superficie)', color: 'var(--perigo)' }}
        >
          ×
        </button>
      </td>
    </tr>
  )
}

export default function Produtos({ data, onChange, empresaData }) {
  const rbt12 = parseFloat(empresaData.rbt12) || 0
  const vendasMes = parseFloat(empresaData.vendasMes) || (rbt12 / 12) || 0
  const totalFixas = [empresaData.aluguel, empresaData.salarios, empresaData.prolabore, empresaData.contador, empresaData.energia, empresaData.internet, empresaData.sistema, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.comissao) || 0) + (parseFloat(empresaData.embalagens) || 0) + (parseFloat(empresaData.outrasVenda) || 0)
  const lucro = parseFloat(empresaData.lucro) || 0
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : calcSimplesComerco(rbt12).aliq
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0

  const produtos = data.produtos || []

  function addProduto() {
    onChange({ ...data, produtos: [...produtos, { nome: '', nota: '', desconto: '', unidades: '', frete: '', precoAtual: '' }] })
  }
  function updateProduto(idx, p) {
    const list = [...produtos]; list[idx] = p
    onChange({ ...data, produtos: list })
  }
  function removeProduto(idx) {
    onChange({ ...data, produtos: produtos.filter((_, i) => i !== idx) })
  }

  const thBase = {
    padding: '10px 12px',
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: 'var(--ouro-claro)', color: 'var(--ouro)', border: '1px solid var(--ouro-borda)' }}>
          Amarelo = preencher
        </span>
        <span className="text-xs" style={{ color: 'var(--texto-suave)' }}>Cinza = calculado automaticamente</span>
      </div>

      <div className="overflow-x-auto rounded-xl" style={{ border: '1px solid var(--borda)' }}>
        <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--superficie)', borderBottom: '2px solid var(--borda)' }}>
              {[
                { label: 'Produto', input: true },
                { label: 'Nota (R$)', input: true },
                { label: 'Desc. (%)', input: true },
                { label: 'Unid.', input: true },
                { label: 'Frete (R$)', input: true },
                { label: 'Preço hoje', input: true },
                { label: 'Custo unit.' },
                { label: 'Preço ideal', accent: true },
                { label: 'Mínimo' },
                { label: 'Lucro hoje' },
                { label: 'Situação' },
                { label: '' },
              ].map(({ label, input, accent }) => (
                <th
                  key={label}
                  style={{
                    ...thBase,
                    background: input ? 'var(--ouro-claro)' : accent ? 'var(--verde-claro)' : 'var(--superficie)',
                    color: accent ? 'var(--verde-escuro)' : 'var(--texto-suave)',
                    textAlign: input ? 'left' : 'right',
                  }}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: 'white' }}>
            {produtos.map((p, i) => (
              <ProdutoRow
                key={i} p={p} idx={i}
                onChange={updateProduto} onRemove={removeProduto}
                imposto={imposto} gastoVenda={totalVenda} overheadPct={overheadPct} lucro={lucro}
              />
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={addProduto}
        className="mt-3 w-full py-3 text-sm font-medium rounded-xl transition-colors"
        style={{
          border: '2px dashed var(--borda)',
          color: 'var(--verde)',
          background: 'transparent',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--verde-claro)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        + Adicionar produto
      </button>

      {produtos.length === 0 && (
        <div className="text-center py-10 text-sm" style={{ color: 'var(--texto-suave)' }}>
          Nenhum produto ainda. Clique em "+ Adicionar produto" para começar.
        </div>
      )}
    </div>
  )
}
