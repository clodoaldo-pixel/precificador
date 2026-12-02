// Tabelas Simples Nacional 2024

const ANEXO_I = [ // Comércio
  { ate: 180000, nominal: 0.04, deducao: 0 },
  { ate: 360000, nominal: 0.073, deducao: 5940 },
  { ate: 720000, nominal: 0.095, deducao: 13860 },
  { ate: 1800000, nominal: 0.107, deducao: 22500 },
  { ate: 3600000, nominal: 0.143, deducao: 87300 },
  { ate: 4800000, nominal: 0.19, deducao: 378000 },
];

const ANEXO_III = [ // Serviços (Fator R >= 0.28)
  { ate: 180000, nominal: 0.06, deducao: 0 },
  { ate: 360000, nominal: 0.112, deducao: 9360 },
  { ate: 720000, nominal: 0.135, deducao: 17640 },
  { ate: 1800000, nominal: 0.16, deducao: 35640 },
  { ate: 3600000, nominal: 0.21, deducao: 125640 },
  { ate: 4800000, nominal: 0.33, deducao: 648000 },
];

const ANEXO_V = [ // Serviços (Fator R < 0.28)
  { ate: 180000, nominal: 0.155, deducao: 0 },
  { ate: 360000, nominal: 0.18, deducao: 4500 },
  { ate: 720000, nominal: 0.195, deducao: 9900 },
  { ate: 1800000, nominal: 0.205, deducao: 17100 },
  { ate: 3600000, nominal: 0.23, deducao: 62100 },
  { ate: 4800000, nominal: 0.305, deducao: 540000 },
];

function calcEfetiva(rbt12, tabela) {
  if (!rbt12 || rbt12 <= 0) return 0;
  const faixa = tabela.find(f => rbt12 <= f.ate) || tabela[tabela.length - 1];
  return (rbt12 * faixa.nominal - faixa.deducao) / rbt12;
}

function nomeFaixa(rbt12, tabela) {
  const idx = tabela.findIndex(f => rbt12 <= f.ate);
  const n = idx === -1 ? tabela.length : idx + 1;
  const faixas = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'];
  return faixas[n - 1] + ' faixa';
}

export function calcSimplesComerco(rbt12) {
  const aliq = calcEfetiva(rbt12, ANEXO_I);
  return { aliq, faixa: nomeFaixa(rbt12, ANEXO_I), anexo: 'Anexo I' };
}

export function calcSimplesServicos(rbt12, folha12) {
  const fatorR = folha12 / rbt12;
  const tabela = fatorR >= 0.28 ? ANEXO_III : ANEXO_V;
  const anexo = fatorR >= 0.28 ? 'Anexo III' : 'Anexo V';
  const aliq = calcEfetiva(rbt12, tabela);
  return { aliq, fatorR, anexo, faixa: nomeFaixa(rbt12, tabela) };
}
