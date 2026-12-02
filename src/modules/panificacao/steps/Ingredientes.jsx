import { fmtBRL } from '../../../utils/pricing.js';

const ALIQ_TIPOS = ['Normal', 'Alíquota zero (cesta básica)', 'Alíquota reduzida'];

export function calcCustoUnitario(ing) {
  const preco = parseFloat(ing.preco) || 0;
  const qtd = parseFloat(ing.qtd) || 1;
  const desconto = ing.mei ? 0 : 0.12; // aproximação: Simples tem crédito
  return preco / qtd;
}

export default function Ingredientes({ data, onChange }) {
  const ingredientes = data.ingredientes || [];

  function add() {
    onChange({ ...data, ingredientes: [...ingredientes, { nome: '', unidade: 'kg', preco: '', qtd: '', mei: false, tipoAliq: 'Normal' }] });
  }
  function update(idx, ing) {
    const list = [...ingredientes]; list[idx] = ing;
    onChange({ ...data, ingredientes: list });
  }
  function remove(idx) {
    onChange({ ...data, ingredientes: ingredientes.filter((_, i) => i !== idx) });
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Um item por linha com o preço da nota fiscal.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 bg-yellow-50 text-left">Ingrediente / embalagem</th>
              <th className="py-2 px-2 bg-yellow-50">Unidade</th>
              <th className="py-2 px-2 bg-yellow-50">Preço embalagem (R$)</th>
              <th className="py-2 px-2 bg-yellow-50">Qtd. na embalagem</th>
              <th className="py-2 px-2 bg-yellow-50">Comprou de MEI/Simples?</th>
              <th className="py-2 px-2 bg-yellow-50">Tipo Reforma</th>
              <th className="py-2 px-2">Custo/unidade hoje</th>
              <th className="py-2 px-1"></th>
            </tr>
          </thead>
          <tbody>
            {ingredientes.map((ing, i) => (
              <tr key={i} className="border-b">
                <td className="py-1 px-2">
                  <input className="w-36 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={ing.nome} onChange={e => update(i, { ...ing, nome: e.target.value })} placeholder="Nome" />
                </td>
                <td className="py-1 px-2">
                  <input className="w-16 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={ing.unidade} onChange={e => update(i, { ...ing, unidade: e.target.value })} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={ing.preco} onChange={e => update(i, { ...ing, preco: e.target.value })} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={ing.qtd} onChange={e => update(i, { ...ing, qtd: e.target.value })} />
                </td>
                <td className="py-1 px-2 text-center">
                  <input type="checkbox" checked={ing.mei || false} onChange={e => update(i, { ...ing, mei: e.target.checked })} />
                </td>
                <td className="py-1 px-2">
                  <select className="border-0 bg-yellow-50 rounded px-2 py-1 text-xs" value={ing.tipoAliq || 'Normal'} onChange={e => update(i, { ...ing, tipoAliq: e.target.value })}>
                    {ALIQ_TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </td>
                <td className="py-1 px-2 text-right font-medium text-blue-700">{fmtBRL(calcCustoUnitario(ing))}</td>
                <td className="py-1 px-1">
                  <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={add} className="mt-4 px-4 py-2 text-sm border-2 border-dashed border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 w-full">
        + Adicionar ingrediente / embalagem
      </button>
      {ingredientes.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">Nenhum ingrediente ainda.</div>}
    </div>
  );
}
