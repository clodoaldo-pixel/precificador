import { Card, InfoRow } from '../../../components/Card.jsx';
import { fmtBRL } from '../../../utils/pricing.js';

const TIPOS = ['Sócio (pró-labore)', 'Funcionário CLT', 'Estagiário', 'Autônomo (RPA)'];
const ENCARGOS_III = { 'Sócio (pró-labore)': 0.11, 'Funcionário CLT': 0.40, 'Estagiário': 0, 'Autônomo (RPA)': 0 };

function calcPessoa(p) {
  const salario = parseFloat(p.salario) || 0;
  const horas = parseFloat(p.horas) || 160;
  const pctVendido = parseFloat(p.pctVendido) || 0;
  const encargo = parseFloat(p.encargos) >= 0 ? parseFloat(p.encargos) : (ENCARGOS_III[p.tipo] || 0);
  const custoMes = salario * (1 + encargo);
  const horasVendidas = horas * pctVendido;
  const custoHora = horasVendidas > 0 ? custoMes / horasVendidas : null;
  return { custoMes, horasVendidas, custoHora };
}

export default function Equipe({ data, onChange, empresaData }) {
  const totalFixas = [empresaData.aluguel, empresaData.contador, empresaData.softwares, empresaData.marketing, empresaData.energiaInternet, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const pessoas = data.pessoas || [];

  const totalCusto = pessoas.reduce((s, p) => s + calcPessoa(p).custoMes, 0);
  const totalHorasVendidas = pessoas.reduce((s, p) => s + calcPessoa(p).horasVendidas, 0);
  const custoHoraEquipe = totalHorasVendidas > 0 ? (totalCusto + totalFixas) / totalHorasVendidas : 0;

  function add() {
    onChange({ ...data, pessoas: [...pessoas, { nome: '', tipo: 'Funcionário CLT', salario: '', horas: 160, pctVendido: 1, encargos: '' }] });
  }
  function update(idx, p) {
    const list = [...pessoas]; list[idx] = p;
    onChange({ ...data, pessoas: list });
  }
  function remove(idx) {
    onChange({ ...data, pessoas: pessoas.filter((_, i) => i !== idx) });
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Uma pessoa por linha. Quem não atende cliente entra com 0% de tempo vendido.</p>

      <div className="overflow-x-auto mb-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 bg-yellow-50 text-left">Nome / função</th>
              <th className="py-2 px-2 bg-yellow-50">Tipo</th>
              <th className="py-2 px-2 bg-yellow-50">Salário (R$)</th>
              <th className="py-2 px-2 bg-yellow-50">Horas/mês</th>
              <th className="py-2 px-2 bg-yellow-50">% vendido</th>
              <th className="py-2 px-2">Custo/mês</th>
              <th className="py-2 px-2">Horas vendidas</th>
              <th className="py-2 px-2">Custo/hora</th>
              <th className="py-2 px-1"></th>
            </tr>
          </thead>
          <tbody>
            {pessoas.map((p, i) => {
              const c = calcPessoa(p);
              return (
                <tr key={i} className="border-b">
                  <td className="py-1 px-2">
                    <input className="w-36 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={p.nome} onChange={e => update(i, { ...p, nome: e.target.value })} placeholder="Nome" />
                  </td>
                  <td className="py-1 px-2">
                    <select className="border-0 bg-yellow-50 rounded px-2 py-1 text-sm" value={p.tipo} onChange={e => update(i, { ...p, tipo: e.target.value })}>
                      {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-20 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.salario} onChange={e => update(i, { ...p, salario: e.target.value })} placeholder="0" />
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-16 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.horas} onChange={e => update(i, { ...p, horas: e.target.value })} />
                  </td>
                  <td className="py-1 px-2">
                    <input className="w-16 border-0 bg-yellow-50 rounded px-2 py-1 text-sm" type="number" value={p.pctVendido !== undefined ? p.pctVendido * 100 : ''} onChange={e => update(i, { ...p, pctVendido: (parseFloat(e.target.value) || 0) / 100 })} placeholder="100" />
                  </td>
                  <td className="py-1 px-2 text-right text-gray-600">{fmtBRL(c.custoMes)}</td>
                  <td className="py-1 px-2 text-right text-gray-600">{c.horasVendidas.toFixed(0)}h</td>
                  <td className="py-1 px-2 text-right font-semibold text-blue-700">{c.custoHora ? fmtBRL(c.custoHora) : '—'}</td>
                  <td className="py-1 px-1">
                    <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600">×</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button onClick={add} className="text-sm text-blue-600 hover:underline mb-6">+ Adicionar pessoa</button>

      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Resumo da equipe">
          <InfoRow label="Custo equipe / mês" value={fmtBRL(totalCusto)} />
          <InfoRow label="Contas fixas / mês" value={fmtBRL(totalFixas)} />
          <InfoRow label="Total horas vendidas / mês" value={totalHorasVendidas.toFixed(0) + 'h'} />
          <InfoRow label="CUSTO DA HORA DE TRABALHO" value={fmtBRL(custoHoraEquipe)} highlight />
        </Card>
        <Card>
          <p className="text-sm text-gray-600">O custo da hora inclui equipe + contas fixas, dividido pelas horas que você realmente cobra do cliente.</p>
          <p className="text-sm text-gray-500 mt-2">Use esse número para precificar no Passo 3.</p>
        </Card>
      </div>
    </div>
  );
}
