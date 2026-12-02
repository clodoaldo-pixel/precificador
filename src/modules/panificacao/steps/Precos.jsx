import { calcCustoUnitario } from './Ingredientes.jsx';
import { calcCustoReceita } from './Receitas.jsx';
import { calcPrecoIdeal, calcPrecoMinimo, calcLucroAtual, situacao, fmtBRL, fmtPct } from '../../../utils/pricing.js';
import { StatusBadge } from '../../../components/Card.jsx';

const ALIQ_REGIME = { simples: 0.06, lucro_presumido: 0.1565, lucro_real: 0.165 };

export default function Precos({ empresaData, ingredientesData, produtosData, receitasData }) {
  const vendasMes = parseFloat(empresaData.vendasMes) || 0;
  const totalFixas = [empresaData.aluguel, empresaData.salariosAdmin, empresaData.prolabore, empresaData.contador, empresaData.energiaGas, empresaData.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(empresaData.taxaCartao) || 0) + (parseFloat(empresaData.aplicativos) || 0) + (parseFloat(empresaData.outrasVenda) || 0);
  const lucro = parseFloat(empresaData.lucro) || 0;
  const imposto = empresaData.aliqManual !== undefined ? parseFloat(empresaData.aliqManual) : (ALIQ_REGIME[empresaData.regime || 'simples'] || 0.06);
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;

  // Custo hora de produção
  const custoEquipeProd = parseFloat(empresaData.custoEquipeProd) || 0;
  const pessoasProd = parseFloat(empresaData.pessoasProd) || 1;
  const horasProd = parseFloat(empresaData.horasProd) || 220;
  const custoHoraProd = custoEquipeProd / (pessoasProd * horasProd);

  const ingredientes = ingredientesData.ingredientes || [];
  const produtos = (produtosData.produtos || []).filter(p => p.nome);
  const receitas = receitasData.receitas || {};

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">Preço ideal calculado para cada produto.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
              <th className="py-2 px-2 text-left">Produto</th>
              <th className="py-2 px-2 text-right">Custo ingred.</th>
              <th className="py-2 px-2 text-right">Custo produção</th>
              <th className="py-2 px-2 text-right">Custo/unidade</th>
              <th className="py-2 px-2 text-right text-blue-700">Preço ideal</th>
              <th className="py-2 px-2 text-right">Mínimo</th>
              <th className="py-2 px-2 text-right">Preço hoje</th>
              <th className="py-2 px-2 text-right">Lucro hoje</th>
              <th className="py-2 px-2">Situação</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p, i) => {
              const custoIngred = calcCustoReceita(receitas[p.nome], ingredientes);
              const minutos = parseFloat(p.minutos) || 0;
              const rendimento = parseFloat(p.rendimento) || 1;
              const gasEnergia = parseFloat(p.gasEnergia) || 0;
              const custoProd = (minutos / 60) * custoHoraProd + gasEnergia;
              const custoTotal = (custoIngred + custoProd) / rendimento;
              const ideal = calcPrecoIdeal(custoTotal, imposto, totalVenda, overheadPct, lucro);
              const minimo = calcPrecoMinimo(custoTotal, imposto, totalVenda, overheadPct);
              const lh = p.precoHoje ? calcLucroAtual(parseFloat(p.precoHoje), custoTotal, imposto, totalVenda, overheadPct) : null;
              const sit = lh ? situacao(lh.pct, lucro) : '—';
              return (
                <tr key={i} className="border-b">
                  <td className="py-2 px-2 font-medium">{p.nome}</td>
                  <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custoIngred)}</td>
                  <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custoProd)}</td>
                  <td className="py-2 px-2 text-right text-gray-600">{fmtBRL(custoTotal)}</td>
                  <td className="py-2 px-2 text-right font-bold text-blue-700">{fmtBRL(ideal)}</td>
                  <td className="py-2 px-2 text-right text-gray-500">{fmtBRL(minimo)}</td>
                  <td className="py-2 px-2 text-right">{p.precoHoje ? fmtBRL(parseFloat(p.precoHoje)) : '—'}</td>
                  <td className="py-2 px-2 text-right">{lh ? fmtPct(lh.pct) : '—'}</td>
                  <td className="py-2 px-2"><StatusBadge status={sit} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {produtos.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">Cadastre produtos no Passo 3 e receitas no Passo 4.</div>}
    </div>
  );
}
