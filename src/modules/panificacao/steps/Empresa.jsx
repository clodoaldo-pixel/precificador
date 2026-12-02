import { Input, Select } from '../../../components/Input.jsx';
import { Card, InfoRow } from '../../../components/Card.jsx';
import { fmtBRL, fmtPct } from '../../../utils/pricing.js';

const REGIMES = [
  { value: 'simples', label: 'Simples Nacional' },
  { value: 'lucro_presumido', label: 'Lucro Presumido' },
  { value: 'lucro_real', label: 'Lucro Real' },
];

// Alíquotas estimadas — o contador ajusta na aba do contador
const ALIQ_REGIME = {
  simples: 0.06,         // varia — só estimativa
  lucro_presumido: 0.1565, // PIS+COFINS+IRPJ+CSLL estimado
  lucro_real: 0.165,
};

export default function Empresa({ data, onChange }) {
  const vendasMes = parseFloat(data.vendasMes) || 0;
  const totalFixas = [data.aluguel, data.salariosAdmin, data.prolabore, data.contador, data.energiaGas, data.outrasFixas]
    .reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const totalVenda = (parseFloat(data.taxaCartao) || 0) + (parseFloat(data.aplicativos) || 0) + (parseFloat(data.outrasVenda) || 0);
  const lucro = parseFloat(data.lucro) || 0;
  const aliq = data.aliqManual !== undefined ? parseFloat(data.aliqManual) : (ALIQ_REGIME[data.regime || 'simples'] || 0.06);
  const overheadPct = vendasMes > 0 ? totalFixas / vendasMes : 0;
  const sobraIngredientes = 1 - aliq - totalVenda - overheadPct - lucro;

  function set(field) { return v => onChange({ ...data, [field]: v }); }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <Card title="A. Dados da padaria">
          <Input label="Nome da empresa" value={data.nome} onChange={set('nome')} type="text" />
          <Select label="Regime de impostos" value={data.regime || 'simples'} onChange={set('regime')} options={REGIMES} hint="Não sabe? Pergunte ao contador." />
          <Input label="Vendas por mês em média (R$)" value={data.vendasMes} onChange={set('vendasMes')} prefix="R$" />
        </Card>

        <Card title="B. Contas fixas do mês (sem equipe de produção)" className="mt-4">
          <Input label="Aluguel" value={data.aluguel} onChange={set('aluguel')} prefix="R$" />
          <Input label="Salários balcão e administração" value={data.salariosAdmin} onChange={set('salariosAdmin')} prefix="R$" />
          <Input label="Retirada / pró-labore" value={data.prolabore} onChange={set('prolabore')} prefix="R$" />
          <Input label="Contador" value={data.contador} onChange={set('contador')} prefix="R$" />
          <Input label="Energia, água e gás (fixo)" value={data.energiaGas} onChange={set('energiaGas')} prefix="R$" />
          <Input label="Outras contas fixas" value={data.outrasFixas} onChange={set('outrasFixas')} prefix="R$" />
          <InfoRow label="Total das contas fixas" value={fmtBRL(totalFixas)} highlight />
        </Card>

        <Card title="C. Equipe de produção" className="mt-4">
          <Input label="Gasto/mês com equipe de produção (R$)" value={data.custoEquipeProd} onChange={set('custoEquipeProd')} prefix="R$" hint="Padeiros, confeiteiros, auxiliares — salários + encargos." />
          <Input label="Pessoas na produção" value={data.pessoasProd} onChange={set('pessoasProd')} />
          <Input label="Horas/mês de cada pessoa (vazio = 220)" value={data.horasProd} onChange={set('horasProd')} suffix="h" />
          <InfoRow
            label="Custo da hora de produção"
            value={fmtBRL(
              (() => {
                const custo = parseFloat(data.custoEquipeProd) || 0;
                const pessoas = parseFloat(data.pessoasProd) || 1;
                const horas = parseFloat(data.horasProd) || 220;
                return custo / (pessoas * horas);
              })()
            )}
            highlight
          />
        </Card>
      </div>

      <div>
        <Card title="D. Gastos por venda (%)">
          <Input label="Taxa maquininha / cartão / Pix (%)" value={data.taxaCartao !== undefined ? data.taxaCartao * 100 : ''} onChange={v => onChange({ ...data, taxaCartao: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Aplicativos de entrega / comissão (%)" value={data.aplicativos !== undefined ? data.aplicativos * 100 : ''} onChange={v => onChange({ ...data, aplicativos: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <Input label="Outros (%)" value={data.outrasVenda !== undefined ? data.outrasVenda * 100 : ''} onChange={v => onChange({ ...data, outrasVenda: (parseFloat(v) || 0) / 100 })} suffix="%" step="0.1" />
          <InfoRow label="Total gastos por venda" value={fmtPct(totalVenda)} highlight />
        </Card>

        <Card title="E. Seu lucro" className="mt-4">
          <Input label="Lucro por venda (%)" value={data.lucro !== undefined ? data.lucro * 100 : ''} onChange={v => onChange({ ...data, lucro: (parseFloat(v) || 0) / 100 })} suffix="%" hint="Comum: 8% a 15% em padaria." step="0.5" />
        </Card>

        <Card title="F. Imposto" className="mt-4">
          <InfoRow label="Alíquota estimada do regime" value={fmtPct(ALIQ_REGIME[data.regime || 'simples'])} />
          <Input label="Alíquota diferente? (opcional, %)" value={data.aliqManual !== undefined ? data.aliqManual * 100 : ''} onChange={v => onChange({ ...data, aliqManual: v === '' ? undefined : (parseFloat(v) || 0) / 100 })} suffix="%" hint="O contador ajusta aqui." step="0.1" />
          <InfoRow label="Alíquota usada" value={fmtPct(aliq)} highlight />
        </Card>

        <Card title="Resumo" className="mt-4">
          <InfoRow label="Impostos" value={fmtPct(aliq)} />
          <InfoRow label="Gastos da venda" value={fmtPct(totalVenda)} />
          <InfoRow label="Contas fixas" value={fmtPct(overheadPct)} />
          <InfoRow label="Seu lucro" value={fmtPct(lucro)} />
          <InfoRow label="Sobra para ingredientes e produção" value={fmtPct(sobraIngredientes)} highlight />
          {sobraIngredientes <= 0 && <p className="text-xs text-red-600 mt-1">⚠ Revise os valores.</p>}
        </Card>
      </div>
    </div>
  );
}
