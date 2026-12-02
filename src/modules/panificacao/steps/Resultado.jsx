import { calcCustoUnitario } from './Ingredientes.jsx';
import { calcCustoReceita } from './Receitas.jsx';
import { calcPrecoIdeal, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { Card, InfoRow, StatusBadge } from '../../../components/Card.jsx';

const ALIQ_REGIME = { simples: 0.06, lucro_presumido: 0.1565, lucro_real: 0.165 };

export default function Resultado({ empresaData, ingredientesData, produtosData, receitasData }) {
  const vendasMes = parseFloat(empresaData.vendasMes) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.salariosAdmin, empresaData.prolabore, empresaData.contador, empresaData.energiaGas, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.aplicativos) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : (ALIQ_REGIME[empresaData.regime || 'simples'] || 0.06);
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;
  const custoEquipeProd = parseFloat(empresaData.custoEquipeProd) || 0;
  const pessoasProd = parseFloat(empresaData.pessoasProd) || 1;
  const horasProd = parseFloat(empresaData.horasProd) || 220;
  const custoHoraProd = custoEquipeProd / (pessoasProd * horasProd);

  const ingredientes = ingredientesData.ingredientes || [];
  const produtos = (produtosData.produtos || []).filter(p => p.nome);
  const receitas = receitasData.receitas || {};

  const produtosCalc = produtos.map(p => {
    const custoIngred = calcCustoReceita(receitas[p.nome], ingredientes);
    const minutos = parseFloat(p.minutos) || 0;
    const rendimento = parseFloat(p.rendimento) || 1;
    const gasEnergia = parseFloat(p.gasEnergia) || 0;
    const custoProd = (minutos / 60) * custoHoraProd + gasEnergia;
    const custoTotal = (custoIngred + custoProd) / rendimento;
    const ideal = calcPrecoIdeal(custoTotal, imposto, totalVenda, overheadPct, lucro);
    const lh = p.precoHoje ? calcLucroAtual(parseFloat(p.precoHoje), custoTotal, imposto, totalVenda, overheadPct) : null;
    const sit = lh ? situacao(lh.pct, lucro) : null;
    return { ...p, custoTotal, ideal, lh, sit };
  });

  const bons = produtosCalc.filter(p => p.sit === '✔ Preço bom').length;
  const ruins = produtosCalc.filter(p => p.sit && p.sit !== '✔ Preço bom').length;

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-700">{produtos.length}</div>
          <div className="text-sm text-gray-500 mt-1">Produtos</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">{bons}</div>
          <div className="text-sm text-gray-500 mt-1">Com preço bom</div>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-red-500">{ruins}</div>
          <div className="text-sm text-gray-500 mt-1">Abaixo do desejado</div>
        </Card>
      </div>

      <Card title="Raio-X dos produtos">
        {produtos.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Sem produtos cadastrados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                <th className="py-2 px-2 text-left">Produto</th>
                <th className="py-2 px-2 text-right">Custo/un.</th>
                <th className="py-2 px-2 text-right text-blue-700">Preço ideal</th>
                <th className="py-2 px-2 text-right">Preço hoje</th>
                <th className="py-2 px-2 text-right">Lucro hoje</th>
                <th className="py-2 px-2">Situação</th>
              </tr>
            </thead>
            <tbody>
              {produtosCalc.map((p, i) => (
                <tr key={i} className="border-b">
                  <td className="py-2 px-2 font-medium">{p.nome}</td>
                  <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(p.custoTotal)}</td>
                  <td className="py-2 px-2 text-right font-bold text-blue-700">{fmtBRL(p.ideal)}</td>
                  <td className="py-2 px-2 text-right">{p.precoHoje ? fmtBRL(parseFloat(p.precoHoje)) : '—'}</td>
                  <td className="py-2 px-2 text-right">{p.lh ? fmtPct(p.lh.pct) : '—'}</td>
                  <td className="py-2 px-2">{p.sit ? <StatusBadge status={p.sit} /> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card title="Resumo da padaria" className="mt-4">
        <InfoRow label="Empresa" value={empresaData.nome || '—'} />
        <InfoRow label="Vendas por mês" value={fmtBRL(vendasMes)} />
        <InfoRow label="Alíquota de impostos" value={fmtPct(imposto)} />
        <InfoRow label="Custo hora de produção" value={fmtBRL(custoHoraProd)} />
        <InfoRow label="Lucro desejado" value={fmtPct(lucro)} highlight />
      </Card>
    </div>
  );
}
