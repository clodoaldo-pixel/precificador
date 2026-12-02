import { calcSimplesServicos } from '../../../utils/simples.js';
import { calcPrecoIdeal, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { Card, InfoRow, StatusBadge } from '../../../components/Card.jsx';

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

export default function Resultado({ empresaData, equipeData, servicosData }) {
  const rbt12 = parseFloat(empresaData.rbt12) || 0;
  const folha12 = parseFloat(empresaData.folha12) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.contador, empresaData.softwares, empresaData.marketing, empresaData.energiaInternet, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.comissao) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : calcSimplesServicos(rbt12 || 1, folha12).aliq;
  const custoHora = calcCustoHora(equipeData.pessoas || [], totalFixas);
  const servicos = (servicosData.servicos || []).filter(s => s.nome);

  const bons = servicos.filter(s => {
    const custo = (parseFloat(s.horas) || 0) * custoHora + (parseFloat(s.extras) || 0);
    if (!s.precoAtual) return false;
    const lh = calcLucroAtual(parseFloat(s.precoAtual), custo, imposto, totalVenda, 0);
    return lh && lh.pct >= lucro - 0.001;
  });
  const ruins = servicos.filter(s => {
    const custo = (parseFloat(s.horas) || 0) * custoHora + (parseFloat(s.extras) || 0);
    if (!s.precoAtual) return false;
    const lh = calcLucroAtual(parseFloat(s.precoAtual), custo, imposto, totalVenda, 0);
    return lh && lh.pct < lucro - 0.001;
  });

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-700">{servicos.length}</div>
          <div className="text-sm text-gray-500 mt-1">Serviços</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">{bons.length}</div>
          <div className="text-sm text-gray-500 mt-1">Com preço bom</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-red-500">{ruins.length}</div>
          <div className="text-sm text-gray-500 mt-1">Abaixo do desejado</div>
        </Card>
      </div>

      <Card title="Raio-X dos serviços">
        {servicos.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Cadastre serviços no Passo 3.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                <th className="py-2 px-2 text-left">Serviço</th>
                <th className="py-2 px-2 text-right">Horas</th>
                <th className="py-2 px-2 text-right">Custo</th>
                <th className="py-2 px-2 text-right text-blue-700">Preço ideal</th>
                <th className="py-2 px-2 text-right">Preço hoje</th>
                <th className="py-2 px-2 text-right">Lucro hoje</th>
                <th className="py-2 px-2">Situação</th>
              </tr>
            </thead>
            <tbody>
              {servicos.map((s, i) => {
                const horas = parseFloat(s.horas) || 0;
                const extras = parseFloat(s.extras) || 0;
                const custo = horas * custoHora + extras;
                const ideal = calcPrecoIdeal(custo, imposto, totalVenda, 0, lucro);
                const lh = s.precoAtual ? calcLucroAtual(parseFloat(s.precoAtual), custo, imposto, totalVenda, 0) : null;
                const sit = lh ? situacao(lh.pct, lucro) : '—';
                return (
                  <tr key={i} className="border-b">
                    <td className="py-2 px-2 font-medium">{s.nome}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{horas}h</td>
                    <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custo)}</td>
                    <td className="py-2 px-2 text-right font-bold text-blue-700">{fmtBRL(ideal)}</td>
                    <td className="py-2 px-2 text-right">{s.precoAtual ? fmtBRL(parseFloat(s.precoAtual)) : '—'}</td>
                    <td className="py-2 px-2 text-right">{lh ? fmtPct(lh.pct) : '—'}</td>
                    <td className="py-2 px-2"><StatusBadge status={sit} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Card title="Resumo" className="mt-4">
        <InfoRow label="Empresa" value={empresaData.nome || '—'} />
        <InfoRow label="Custo da hora" value={fmtBRL(custoHora)} highlight />
        <InfoRow label="Alíquota Simples" value={fmtPct(imposto)} />
        <InfoRow label="Lucro desejado" value={fmtPct(lucro)} />
      </Card>
    </div>
  );
}
