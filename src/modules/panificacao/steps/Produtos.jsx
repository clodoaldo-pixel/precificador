const TIPO_ALIQ = ['Normal', 'Alíquota zero (cesta básica)', 'Alíquota reduzida'];

export default function Produtos({ data, onChange }) {
  const produtos = data.produtos || [];

  function add() {
    onChange({ ...data, produtos: [...produtos, { nome: '', rendimento: '', minutos: '', gasEnergia: '', precoHoje: '', tipoAliq: 'Normal' }] });
  }
  function update(idx, p) { const list = [...produtos]; list[idx] = p; onChange({ ...data, produtos: list }); }
  function remove(idx) { onChange({ ...data, produtos: produtos.filter((_, i) => i !== idx) }); }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Um produto por linha. Monte a receita dele no Passo 4.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 bg-yellow-50 text-left">Produto</th>
              <th className="py-2 px-2 bg-yellow-50">Rendimento (un.)</th>
              <th className="py-2 px-2 bg-yellow-50">Minutos de trabalho</th>
              <th className="py-2 px-2 bg-yellow-50">Gás + energia (R$)</th>
              <th className="py-2 px-2 bg-yellow-50">Preço hoje (R$/un.)</th>
              <th className="py-2 px-2 bg-yellow-50">Tipo Reforma</th>
              <th className="py-2 px-1"></th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p, i) => (
              <tr key={i} className="border-b">
                <td className="py-1 px-2">
                  <input className="w-40 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={p.nome} onChange={e => update(i, { ...p, nome: e.target.value })} placeholder="Ex: Pão francês (50g)" />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.rendimento} onChange={e => update(i, { ...p, rendimento: e.target.value })} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.minutos} onChange={e => update(i, { ...p, minutos: e.target.value })} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.gasEnergia} onChange={e => update(i, { ...p, gasEnergia: e.target.value })} />
                </td>
                <td className="py-1 px-2">
                  <input className="w-24 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.precoHoje} onChange={e => update(i, { ...p, precoHoje: e.target.value })} placeholder="opcional" />
                </td>
                <td className="py-1 px-2">
                  <select className="border-0 bg-yellow-50 rounded px-2 py-1 text-xs" value={p.tipoAliq || 'Normal'} onChange={e => update(i, { ...p, tipoAliq: e.target.value })}>
                    {TIPO_ALIQ.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </td>
                <td className="py-1 px-1">
                  <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button onClick={add} className="mt-4 px-4 py-2 text-sm border-2 border-dashed border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 w-full">
        + Adicionar produto
      </button>
      {produtos.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">Nenhum produto ainda.</div>}
    </div>
  );
}
