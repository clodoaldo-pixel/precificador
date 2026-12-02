import { calcSimplesComerco } from '../../../utils/simples.js';
import { calcPrecoIdeal, calcPrecoMinimo, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { Card, InfoRow, StatusBadge } from '../../../components/Card.jsx';

function calcCusto(p) {
  const nota = parseFloat(p.nota) || 0;
  const desconto = parseFloat(p.desconto) || 0;
  const unidades = parseFloat(p.unidades) || 1;
  const frete = parseFloat(p.frete) || 0;
  return (nota * (1 - desconto / 100)) / unidades + frete / unidades;
}

export default function Resultado({ empresaData, produtosData }) {
  const rbt12 = parseFloat(empresaData.rbt12) || 0;
  const vendasMes = parseFloat(empresaData.vendasMes) || (rbt12 / 12) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.salarios, empresaData.prolabore, empresaData.contador, empresaData.energia, empresaData.internet, empresaData.sistema, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.comissao) || 0) + (parseFloat(empresaData.embalagens) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : calcSimplesComerco(rbt12).aliq;
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;
  const produtos = (produtosData.produtos || []).filter(p => p.nome);

  const bons = produtos.filter(p => {
    const custo = calcCusto(p);
    if (!p.precoAtual) return false;
    const lh = calcLucroAtual(parseFloat(p.precoAtual), custo, imposto, totalVenda, overheadPct);
    return lh && lh.pct >= lucro - 0.001;
  });
  const ruins = produtos.filter(p => {
    const custo = calcCusto(p);
    if (!p.precoAtual) return false;
    const lh = calcLucroAtual(parseFloat(p.precoAtual), custo, imposto, totalVenda, overheadPct);
    return lh && lh.pct < lucro - 0.001;
  });

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-700">{produtos.length}</div>
          <div className="text-sm text-gray-500 mt-1">Produtos</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">{bons.length}</div>
          <div className="text-sm text-gray-500 mt-1">Com preço bom</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-red-500">{ruins.length}</div>
          <div className="text-sm text-gray-500 mt-1">Abaixo do lucro desejado</div>
        </Card>
      </div>

      <Card title="Raio-X dos produtos">
        {produtos.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Cadastre produtos no Passo 2.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                <th className="py-2 px-2 text-left">Produto</th>
                <th className="py-2 px-2 text-right">Custo unit.</th>
                <th className="py-2 px-2 text-right text-blue-700">Preço ideal</th>
                <th className="py-2 px-2 text-right">Mínimo</th>
                <th className="py-2 px-2 text-right">Lucro hoje</th>
                <th className="py-2 px-2">Situação</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p, i) => {
                const custo = calcCusto(p);
                const ideal = calcPrecoIdeal(custo, imposto, totalVenda, overheadPct, lucro);
                const minimo = calcPrecoMinimo(custo, imposto, totalVenda, overheadPct);
                const lh = p.precoAtual ? calcLucroAtual(parseFloat(p.precoAtual), custo, imposto, totalVenda, overheadPct) : null;
                const sit = lh ? situacao(lh.pct, lucro) : '—';
                return (
                  <tr key={i} className="border-b">
                    <td className="py-2 px-2 font-medium">{p.nome}</td>
                    <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custo)}</td>
                    <td className="py-2 px-2 text-right font-bold text-blue-700">{fmtBRL(ideal)}</td>
                    <td className="py-2 px-2 text-right text-gray-500">{fmtBRL(minimo)}</td>
                    <td className="py-2 px-2 text-right">{lh ? fmtPct(lh.pct) : '—'}</td>
                    <td className="py-2 px-2"><StatusBadge status={sit} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      <Card title="Resumo da empresa" className="mt-4">
        <InfoRow label="Empresa" value={empresaData.nome || '—'} />
        <InfoRow label="Faturamento 12 meses" value={fmtBRL(rbt12)} />
        <InfoRow label="Vendas por mês" value={fmtBRL(vendasMes)} />
        <InfoRow label="Total contas fixas / mês" value={fmtBRL(totalFixas)} />
        <InfoRow label="Alíquota Simples (DAS)" value={fmtPct(imposto)} />
        <InfoRow label="Overhead (fixas / vendas)" value={fmtPct(overheadPct)} />
        <InfoRow label="Lucro desejado" value={fmtPct(lucro)} highlight />
      </Card>
    </div>
  );
}
