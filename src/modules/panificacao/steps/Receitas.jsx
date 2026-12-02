import { useState } from 'react';
import { calcCustoUnitario } from './Ingredientes.jsx';
import { fmtBRL } from '../../../utils/pricing.js';

export function calcCustoReceita(receita, ingredientes) {
  return (receita || []).reduce((s, r) => {
    const ing = ingredientes.find(x => x.nome === r.ingrediente);
    if (!ing) return s;
    return s + calcCustoUnitario(ing) * (parseFloat(r.qtd) || 0);
  }, 0);
}

export default function Receitas({ data, onChange, ingredientesData, produtosData }) {
  const [produtoSelecionado, setProdutoSelecionado] = useState(0);
  const ingredientes = ingredientesData.ingredientes || [];
  const produtos = (produtosData.produtos || []).filter(p => p.nome);
  const receitas = data.receitas || {};

  const produto = produtos[produtoSelecionado];
  const receita = produto ? (receitas[produto.nome] || []) : [];
  const custoReceita = produto ? calcCustoReceita(receita, ingredientes) : 0;

  function addLinha() {
    const novaReceita = [...receita, { ingrediente: ingredientes[0]?.nome || '', qtd: '' }];
    onChange({ ...data, receitas: { ...receitas, [produto.nome]: novaReceita } });
  }
  function updateLinha(idx, linha) {
    const novaReceita = [...receita]; novaReceita[idx] = linha;
    onChange({ ...data, receitas: { ...receitas, [produto.nome]: novaReceita } });
  }
  function removeLinha(idx) {
    const novaReceita = receita.filter((_, i) => i !== idx);
    onChange({ ...data, receitas: { ...receitas, [produto.nome]: novaReceita } });
  }

  if (produtos.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">Cadastre produtos no Passo 3 primeiro.</p>;
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Escolha o produto e adicione os ingredientes da receita.</p>

      <div className="flex gap-2 mb-6 flex-wrap">
        {produtos.map((p, i) => (
          <button key={i} onClick={() => setProdutoSelecionado(i)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${i === produtoSelecionado ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {p.nome}
          </button>
        ))}
      </div>

      {produto && (
        <>
          <div className="bg-blue-50 rounded-lg p-3 mb-4 text-sm">
            <strong>{produto.nome}</strong> — Rendimento: {produto.rendimento || '—'} un. | Trabalho: {produto.minutos || '—'} min | Gás/Energia: R$ {produto.gasEnergia || '0'}
          </div>

          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                <th className="py-2 px-2 bg-yellow-50 text-left">Ingrediente</th>
                <th className="py-2 px-2 bg-yellow-50">Quantidade usada</th>
                <th className="py-2 px-2">Custo (R$)</th>
                <th className="py-2 px-1"></th>
              </tr>
            </thead>
            <tbody>
              {receita.map((r, i) => {
                const ing = ingredientes.find(x => x.nome === r.ingrediente);
                const custo = ing ? calcCustoUnitario(ing) * (parseFloat(r.qtd) || 0) : 0;
                return (
                  <tr key={i} className="border-b">
                    <td className="py-1 px-2">
                      <select className="border-0 bg-yellow-50 rounded px-2 py-1 text-sm w-48" value={r.ingrediente} onChange={e => updateLinha(i, { ...r, ingrediente: e.target.value })}>
                        {ingredientes.map(ing => <option key={ing.nome} value={ing.nome}>{ing.nome} ({ing.unidade})</option>)}
                      </select>
                    </td>
                    <td className="py-1 px-2">
                      <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={r.qtd} onChange={e => updateLinha(i, { ...r, qtd: e.target.value })} placeholder={ing?.unidade || ''} />
                    </td>
                    <td className="py-1 px-2 text-right text-gray-600">{fmtBRL(custo)}</td>
                    <td className="py-1 px-1">
                      <button onClick={() => removeLinha(i)} className="text-red-400 hover:text-red-600">×</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="flex justify-between items-center">
            <button onClick={addLinha} className="text-sm text-blue-600 hover:underline">+ Ingrediente</button>
            <div className="text-sm font-semibold">
              Custo dos ingredientes: <span className="text-blue-700">{fmtBRL(custoReceita)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
