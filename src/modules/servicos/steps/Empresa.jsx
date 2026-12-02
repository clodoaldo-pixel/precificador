import { Input } from '../../../components/Input.jsx';
import { Card, InfoRow } from '../../../components/Card.jsx';
import { calcSimplesServicos } from '../../../utils/simples.js';
import { fmtBRL, fmtPct } from '../../../utils/pricing.js';

export default function Empresa({ data, onChange }) {
  const rbt12 = parseFloat(data.rbt12) || 0;
  const folha12 = parseFloat(data.folha12) || 0;
  const totalFixas = [data.aluguel, data.contador, data.softwares, data.marketing, data.energiaInternet, data.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(data.taxaCartao) || 0) + (parseFloat(data.comissao) || 0) + (parseFloat(data.outrasVenda) || 0);
  const lucro = parseFloat(data.lucro) || 0;
  const simplesInfo = calcSimplesServicos(rbt12 || 1, folha12);
  const tax = data.aliqManual !== undefined ? parseFloat(data.aliqManual) : simplesInfo.aliq;

  function set(field) { return v => onChange({ ...data, [field]: v }); }
  function setPct(field) { return v => onChange({ ...data, [field]: (parseFloat(v) || 0) / 100 }); }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <Card title="A. Faturamento e folha">
          <Input label="Nome da empresa" value={data.nome} onChange={set('nome')} type="text" />
          <Input label="Faturamento últimos 12 meses (R$)" value={data.rbt12} onChange={set('rbt12')} prefix="R$" hint="RBT12 — peça ao contador." />
          <Input label="Folha últimos 12 meses (R$)" value={data.folha12} onChange={set('folha12')} prefix="R$" hint="Salários + pró-labore + encargos de 12 meses." />
        </Card>

        <Card title="B. Contas fixas do mês (sem salários da equipe)" className="mt-4">
          <Input label="Aluguel / coworking" value={data.aluguel} onChange={set('aluguel')} prefix="R$" />
          <Input label="Contador" value={data.contador} onChange={set('contador')} prefix="R$" />
          <Input label="Softwares e sistemas" value={data.softwares} onChange={set('softwares')} prefix="R$" />
          <Input label="Marketing e anúncios" value={data.marketing} onChange={set('marketing')} prefix="R$" />
          <Input label="Energia, água e internet" value={data.energiaInternet} onChange={set('energiaInternet')} prefix="R$" />
          <Input label="Outras contas fixas" value={data.outrasFixas} onChange={set('outrasFixas')} prefix="R$" />
          <InfoRow label="Total das contas fixas" value={fmtBRL(totalFixas)} highlight />
        </Card>

        <Card title="C. Gastos por venda (%)" className="mt-4">
          <Input label="Taxa cartão / boleto / Pix (%)" value={data.taxaCartao !== undefined ? data.taxaCartao * 100 : ''} onChange={v => onChange({ ...data, taxaCartao: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Comissão de vendedores / parceiros (%)" value={data.comissao !== undefined ? data.comissao * 100 : ''} onChange={v => onChange({ ...data, comissao: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Outros (%)" value={data.outrasVenda !== undefined ? data.outrasVenda * 100 : ''} onChange={v => onChange({ ...data, outrasVenda: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <InfoRow label="Total gastos por venda" value={fmtPct(totalVenda)} highlight />
        </Card>

        <Card title="D. Lucro desejado" className="mt-4">
          <Input label="Lucro por serviço (%)" value={data.lucro !== undefined ? data.lucro * 100 : ''} onChange={v => onChange({ ...data, lucro: (parseFloat(v) || 0) / 100 })} suffix="%" hint="Comum: 15% a 25% em serviços." step="0.5" />
        </Card>
      </div>

      <div>
        <Card title="E. Simples Nacional (Fator R)">
          <InfoRow label="Fator R (folha ÷ faturamento)" value={rbt12 > 0 ? fmtPct(folha12 / rbt12) : '—'} />
          <InfoRow label="Anexo usado" value={simplesInfo.anexo} />
          <InfoRow label="Faixa" value={simplesInfo.faixa} />
          <InfoRow label="Alíquota calculada" value={fmtPct(simplesInfo.aliq)} />
          <Input label="Alíquota diferente? (opcional, %)" value={data.aliqManual !== undefined ? data.aliqManual * 100 : ''} onChange={v => onChange({ ...data, aliqManual: v === '' ? undefined : (parseFloat(v) || 0) / 100 })} suffix="%" hint="Deixe vazio para usar a calculada." step="0.1" />
          <InfoRow label="Alíquota usada" value={fmtPct(tax)} highlight />
          <p className="text-xs text-gray-500 mt-2">
            {simplesInfo.fatorR >= 0.28 ? '✔ Fator R ≥ 28%: paga pelo Anexo III (imposto menor).' : '⚠ Fator R < 28%: paga pelo Anexo V (imposto maior). Aumentar a folha pode ajudar.'}
          </p>
        </Card>

        <Card title="Resumo" className="mt-4">
          <InfoRow label="Imposto (DAS)" value={fmtPct(tax)} />
          <InfoRow label="Gastos da venda" value={fmtPct(totalVenda)} />
          <InfoRow label="Lucro desejado" value={fmtPct(lucro)} />
          <InfoRow label="Sobra para equipe + contas" value={fmtPct(1 - tax - totalVenda - lucro)} highlight />
        </Card>
      </div>
    </div>
  );
}
