import { calcSimplesComerco } from '../../../utils/simples.js';
import { calcPrecoIdeal, calcLucroAtual, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { Input } from '../../../components/Input.jsx';

const CANAIS_PADRAO = [
  { nome: 'Loja física (balcão)', taxa: 0, extra: 0 },
  { nome: 'WhatsApp / entrega própria', taxa: 0, extra: 6 },
  { nome: 'Site próprio', taxa: 0.02, extra: 5 },
  { nome: 'Marketplace', taxa: 0.16, extra: 8 },
];

function calcCustoUnitario(p) {
  const nota = parseFloat(p.nota) || 0;
  const desconto = parseFloat(p.desconto) || 0;
  const unidades = parseFloat(p.unidades) || 1;
  const frete = parseFloat(p.frete) || 0;
  return (nota * (1 - desconto / 100)) / unidades + frete / unidades;
}

export default function Canais({ data, onChange, empresaData, produtosData }) {
  const rbt12 = parseFloat(empresaData.rbt12) || 0;
  const vendasMes = parseFloat(empresaData.vendasMes) || (rbt12 / 12) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.salarios, empresaData.prolabore, empresaData.contador, empresaData.energia, empresaData.internet, empresaData.sistema, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.comissao) || 0) + (parseFloat(empresaData.embalagens) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : calcSimplesComerco(rbt12).aliq;
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;

  const canais = data.canais || CANAIS_PADRAO;
  const produtos = (produtosData.produtos || []).filter(p => p.nome);

  function setCanal(idx, field, val) {
    const list = [...canais];
    list[idx] = { ...list[idx], [field]: val };
    onChange({ ...data, canais: list });
  }
  function addCanal() {
    onChange({ ...data, canais: [...canais, { nome: '', taxa: 0, extra: 0 }] });
  }
  function removeCanal(idx) {
    onChange({ ...data, canais: canais.filter((_, i) => i !== idx) });
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Canais com taxas extras além das do Passo 1. A tabela de preços aparece automaticamente.</p>

      <div className="mb-6">
        <table className="w-full text-sm mb-2">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 text-left bg-yellow-50">Canal</th>
              <th className="py-2 px-2 bg-yellow-50">Taxa (%)</th>
              <th className="py-2 px-2 bg-yellow-50">Gasto extra (R$)</th>
              <th className="py-2 px-1"></th>
            </tr>
          </thead>
          <tbody>
            {canais.map((c, i) => (
              <tr key={i} className="border-b">
                <td className="py-1 px-2">
                  <input className="w-full border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={c.nome} onChange={e => setCanal(i, 'nome', e.target.value)} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={(c.taxa * 100).toFixed(1)} onChange={e => setCanal(i, 'taxa', (parseFloat(e.target.value) || 0) / 100)} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={c.extra} onChange={e => setCanal(i, 'extra', parseFloat(e.target.value) || 0)} />
                </td>
                <td className="py-1 px-1">
                  <button onClick={() => removeCanal(i)} className="text-red-400 hover:text-red-600">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={addCanal} className="text-sm text-blue-600 hover:underline">+ Canal</button>
      </div>

      {produtos.length > 0 && (
        <div className="overflow-x-auto">
          <h4 className="font-medium text-gray-700 mb-2 text-sm">Preço ideal por canal (R$)</h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="py-2 px-2 text-left">Produto</th>
                <th className="py-2 px-2 text-right">Custo unit.</th>
                {canais.map((c, i) => <th key={i} className="py-2 px-2 text-right text-blue-700">{c.nome}</th>)}
              </tr>
            </thead>
            <tbody>
              {produtos.map((p, pi) => {
                const custo = calcCustoUnitario(p);
                return (
                  <tr key={pi} className="border-b">
                    <td className="py-2 px-2 font-medium">{p.nome}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custo)}</td>
                    {canais.map((c, ci) => {
                      const taxaTotal = totalVenda + (parseFloat(c.taxa) || 0);
                      const custoCanal = custo + (parseFloat(c.extra) || 0);
                      const ideal = calcPrecoIdeal(custoCanal, imposto, taxaTotal, overheadPct, lucro);
                      return <td key={ci} className="py-2 px-2 text-right font-semibold text-blue-700">{fmtBRL(ideal)}</td>;
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {produtos.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-4">Cadastre produtos no Passo 2 para ver os preços por canal.</p>
      )}
    </div>
  );
}
