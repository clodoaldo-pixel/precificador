import { calcSimplesServicos } from '../../../utils/simples.js';
import { calcPrecoIdeal, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { StatusBadge } from '../../../components/Card.jsx';

function calcCustoHora(pessoas, totalFixas) {
  const custoEquipe = pessoas.reduce((s, p) => {
    const salario = parseFloat(p.salario) || 0;
    const enc = parseFloat(p.encargos) >= 0 ? parseFloat(p.encargos) : (p.tipo === 'Funcionário CLT' ? 0.40 : p.tipo === 'Sócio (pró-labore)' ? 0.11 : 0);
    return s + salario * (1 + enc);
  }, 0);
  const horasVendidas = pessoas.reduce((s, p) => {
    const horas = parseFloat(p.horas) || 160;
    const pct = parseFloat(p.pctVendido) || 0;
    return s + horas * pct;
  }, 0);
  return horasVendidas > 0 ? (custoEquipe + totalFixas) / horasVendidas : 0;
}

export default function Servicos({ data, onChange, empresaData, equipeData }) {
  const rbt12 = parseFloat(empresaData.rbt12) || 0;
  const folha12 = parseFloat(empresaData.folha12) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.contador, empresaData.softwares, empresaData.marketing, empresaData.energiaInternet, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.comissao) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : calcSimplesServicos(rbt12 || 1, folha12).aliq;
  const custoHora = calcCustoHora(equipeData.pessoas || [], totalFixas);

  const servicos = data.servicos || [];

  function add() {
    onChange({ ...data, servicos: [...servicos, { nome: '', horas: '', extras: '', precoAtual: '' }] });
  }
  function update(idx, s) {
    const list = [...servicos]; list[idx] = s;
    onChange({ ...data, servicos: list });
  }
  function remove(idx) {
    onChange({ ...data, servicos: servicos.filter((_, i) => i !== idx) });
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-2">Um serviço por linha. Custo da hora: <strong>{fmtBRL(custoHora)}</strong> (vem do Passo 2).</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 bg-yellow-50 text-left">Serviço</th>
              <th className="py-2 px-2 bg-yellow-50">Horas</th>
              <th className="py-2 px-2 bg-yellow-50">Extras (R$)</th>
              <th className="py-2 px-2 bg-yellow-50">Preço hoje (R$)</th>
              <th className="py-2 px-2">Custo (R$)</th>
              <th className="py-2 px-2 text-blue-700">Preço ideal</th>
              <th className="py-2 px-2">Valor/hora ideal</th>
              <th className="py-2 px-2">Lucro hoje</th>
              <th className="py-2 px-2">Situação</th>
              <th className="py-2 px-1"></th>
            </tr>
          </thead>
          <tbody>
            {servicos.map((s, i) => {
              const horas = parseFloat(s.horas) || 0;
              const extras = parseFloat(s.extras) || 0;
              const custo = horas * custoHora + extras;
              const overhead = 0; // overhead já está no custoHora
              const ideal = calcPrecoIdeal(custo, imposto, totalVenda, 0, lucro);
              const valorHoraIdeal = ideal && horas > 0 ? ideal / horas : null;
              const lh = s.precoAtual ? calcLucroAtual(parseFloat(s.precoAtual), custo, imposto, totalVenda, 0) : null;
              const sit = lh ? situacao(lh.pct, lucro) : '—';
              return (
                <tr key={i} className="border-b">
                  <td className="py-1 px-2">
                    <input className="w-40 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={s.nome} onChange={e => update(i, { ...s, nome: e.target.value })} placeholder="Nome do serviço" />
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-16 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={s.horas} onChange={e => update(i, { ...s, horas: e.target.value })} />
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={s.extras} onChange={e => update(i, { ...s, extras: e.target.value })} />
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-24 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={s.precoAtual} onChange={e => update(i, { ...s, precoAtual: e.target.value })} placeholder="opcional" />
                  </td>
                  <td className="py-1 px-2 text-right text-gray-600">{fmtBRL(custo)}</td>
                  <td className="py-1 px-2 text-right font-bold text-blue-700">{fmtBRL(ideal)}</td>
                  <td className="py-1 px-2 text-right text-gray-600">{fmtBRL(valorHoraIdeal)}</td>
                  <td className="py-1 px-2 text-right">{lh ? fmtPct(lh.pct) : '—'}</td>
                  <td className="py-1 px-2"><StatusBadge status={sit} /></td>
                  <td className="py-1 px-1">
                    <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600">×</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button onClick={add} className="mt-4 px-4 py-2 text-sm border-2 border-dashed border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 w-full">
        + Adicionar serviço
      </button>

      {servicos.length === 0 && (
        <div className="text-center py-8 text-gray-400 text-sm">Nenhum serviço ainda.</div>
      )}
    </div>
  );
}
