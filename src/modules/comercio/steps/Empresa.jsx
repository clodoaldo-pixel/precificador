import { Input } from '../../../components/Input.jsx';
import { Card, InfoRow } from '../../../components/Card.jsx';
import { calcSimplesComerco } from '../../../utils/simples.js';
import { fmtBRL, fmtPct } from '../../../utils/pricing.js';

export default function Empresa({ data, onChange }) {
  const rbt12 = data.rbt12 || 0;
  const vendasMes = data.vendasMes || (rbt12 / 12) || 0;
  const totalFixas = [data.aluguel, data.salarios, data.prolabore, data.contador, data.energia, data.internet, data.sistema, data.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(data.taxaCartao) || 0) + (parseFloat(data.comissao) || 0) + (parseFloat(data.embalagens) || 0) + (parseFloat(data.outrasVenda) || 0);
  const lucro = parseFloat(data.lucro) || 0;
  const tax = data.aliqManual ? parseFloat(data.aliqManual) : calcSimplesComerco(rbt12).aliq;
  const simplesInfo = calcSimplesComerco(rbt12);
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;
  const sobraCompra = 1 - tax - totalVenda - overheadPct - lucro;

  function set(field) { return v => onChange({ ...data, [field]: v }); }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <Card title="A. Faturamento">
          <Input label="Nome da empresa" value={data.nome} onChange={set('nome')} type="text" />
          <Input label="Vendas dos últimos 12 meses (R$)" value={data.rbt12} onChange={set('rbt12')} prefix="R$" hint="Peça ao contador o RBT12. Empresa nova: deixe vazio." />
          <Input label="Vendas por mês em média (R$)" value={data.vendasMes} onChange={set('vendasMes')} prefix="R$" hint="Vazio = usa vendas 12 meses ÷ 12." />
        </Card>

        <Card title="B. Contas fixas do mês" className="mt-4">
          <Input label="Aluguel" value={data.aluguel} onChange={set('aluguel')} prefix="R$" />
          <Input label="Salários e encargos" value={data.salarios} onChange={set('salarios')} prefix="R$" />
          <Input label="Retirada / pró-labore" value={data.prolabore} onChange={set('prolabore')} prefix="R$" />
          <Input label="Contador" value={data.contador} onChange={set('contador')} prefix="R$" />
          <Input label="Energia e água" value={data.energia} onChange={set('energia')} prefix="R$" />
          <Input label="Internet e telefone" value={data.internet} onChange={set('internet')} prefix="R$" />
          <Input label="Sistema / software" value={data.sistema} onChange={set('sistema')} prefix="R$" />
          <Input label="Outras contas fixas" value={data.outrasFixas} onChange={set('outrasFixas')} prefix="R$" />
          <InfoRow label="Total das contas fixas" value={fmtBRL(totalFixas)} highlight />
        </Card>

        <Card title="C. Gastos por venda (%)" className="mt-4">
          <Input label="Taxa da maquininha / cartão / Pix (%)" value={data.taxaCartao !== undefined ? data.taxaCartao * 100 : ''} onChange={v => onChange({ ...data, taxaCartao: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Comissão de vendedores (%)" value={data.comissao !== undefined ? data.comissao * 100 : ''} onChange={v => onChange({ ...data, comissao: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Embalagens e sacolas (%)" value={data.embalagens !== undefined ? data.embalagens * 100 : ''} onChange={v => onChange({ ...data, embalagens: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Outros (%)" value={data.outrasVenda !== undefined ? data.outrasVenda * 100 : ''} onChange={v => onChange({ ...data, outrasVenda: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <InfoRow label="Total gastos por venda" value={fmtPct(totalVenda)} highlight />
        </Card>

        <Card title="D. Lucro desejado" className="mt-4">
          <Input label="Lucro por venda (%)" value={data.lucro !== undefined ? data.lucro * 100 : ''} onChange={v => onChange({ ...data, lucro: (parseFloat(v) || 0) / 100 })} suffix="%" hint="Comum: 10% a 20% no comércio." step="0.5" />
        </Card>
      </div>

      <div>
        <Card title="E. Simples Nacional (Anexo I — Comércio)">
          <InfoRow label="Faixa" value={simplesInfo.faixa} />
          <InfoRow label="Alíquota calculada" value={fmtPct(simplesInfo.aliq)} />
          <Input label="Alíquota diferente? (opcional, %)" value={data.aliqManual !== undefined ? data.aliqManual * 100 : ''} onChange={v => onChange({ ...data, aliqManual: v === '' ? undefined : (parseFloat(v) || 0) / 100 })} suffix="%" hint="Deixe vazio para usar a calculada. Use só se o contador orientar." step="0.1" />
          <InfoRow label="Alíquota usada" value={fmtPct(tax)} highlight />
        </Card>

        <Card title="Resumo — de cada R$ 100 vendidos" className="mt-4">
          <InfoRow label="Imposto (DAS)" value={fmtPct(tax)} />
          <InfoRow label="Gastos da venda" value={fmtPct(totalVenda)} />
          <InfoRow label="Contas fixas do mês" value={fmtPct(overheadPct)} />
          <InfoRow label="Seu lucro" value={fmtPct(lucro)} />
          <InfoRow
            label="Sobra para pagar a mercadoria"
            value={fmtPct(sobraCompra)}
            highlight
          />
          {sobraCompra <= 0 && (
            <p className="text-xs text-red-600 mt-2">⚠ Contas + impostos + lucro ultrapassam 100%. Revise os valores.</p>
          )}
          {sobraCompra > 0 && (
            <p className="text-xs text-blue-600 mt-2">✔ Tudo certo! Vá para o Passo 2 e cadastre seus produtos.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
