// Fórmula base: preço = custo / (1 - imposto - gastoVenda - overhead - lucro)
export function calcPrecoIdeal(custo, imposto, gastoVenda, overhead, lucro) {
  const denominador = 1 - imposto - gastoVenda - overhead - lucro;
  if (denominador <= 0) return null;
  return custo / denominador;
}

export function calcPrecoMinimo(custo, imposto, gastoVenda, overhead) {
  const denominador = 1 - imposto - gastoVenda - overhead;
  if (denominador <= 0) return null;
  return custo / denominador;
}

export function calcLucroAtual(precoAtual, custo, imposto, gastoVenda, overhead) {
  if (!precoAtual || precoAtual <= 0) return null;
  const sobra = precoAtual - custo - precoAtual * (imposto + gastoVenda + overhead);
  return { valor: sobra, pct: sobra / precoAtual };
}

export function situacao(lucroAtual, lucroDesejado) {
  if (lucroAtual === null) return '';
  if (lucroAtual >= lucroDesejado - 0.001) return '✔ Preço bom';
  if (lucroAtual >= 0) return '⚠ Lucro abaixo do desejado';
  return '✖ Prejuízo';
}

export function fmtBRL(v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}

export function fmtPct(v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return (v * 100).toFixed(2) + '%';
}
