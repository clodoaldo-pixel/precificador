import { useState } from 'react'
import { Input, Select } from '../components/Input.jsx'
import { Card } from '../components/Card.jsx'

const UFS = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']
  .map(v => ({ value: v, label: v }))

const REGIMES = [
  { value: 'simples', label: 'Simples Nacional' },
  { value: 'lucro_presumido', label: 'Lucro Presumido' },
  { value: 'lucro_real', label: 'Lucro Real' },
  { value: 'mei', label: 'MEI' },
]

const RAMOS = [
  { key: 'comercio', label: 'Comércio', desc: 'Revenda de mercadorias — Simples Anexo I' },
  { key: 'servicos', label: 'Serviços', desc: 'Prestação de serviços — Fator R (Anexo III/V)' },
  { key: 'panificacao', label: 'Panificação', desc: 'Produção própria — Reforma Tributária' },
]

const soDigitos = v => String(v || '').replace(/\D/g, '')

function telefoneBr(t) {
  const d = soDigitos(t)
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  return t || ''
}

function cepBr(c) {
  const d = soDigitos(c)
  return d.length === 8 ? `${d.slice(0, 5)}-${d.slice(5)}` : c || ''
}

function cnpjBr(c) {
  const d = soDigitos(c)
  if (d.length !== 14) return c
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

function cnpjValido(c) {
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false
  const dv = (base) => {
    let soma = 0, peso = base.length - 7
    for (const n of base) {
      soma += Number(n) * peso--
      if (peso < 2) peso = 9
    }
    const r = soma % 11
    return r < 2 ? 0 : 11 - r
  }
  return dv(c.slice(0, 12)) === Number(c[12]) && dv(c.slice(0, 13)) === Number(c[13])
}

async function buscarJson(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
    if (res.status === 404) return { naoEncontrado: true }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return { dados: await res.json() }
  } finally {
    clearTimeout(timer)
  }
}

function formatarCnae(codigo, descricao) {
  if (!codigo && !descricao) return ''
  if (codigo && descricao) return `${codigo} - ${descricao}`
  return descricao || String(codigo)
}

function formatarCnaes(lista) {
  if (!lista?.length) return ''
  return lista.map(c => formatarCnae(c.codigo, c.descricao)).join('; ')
}

function formatarMoeda(valor) {
  if (!valor && valor !== 0) return ''
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function situacaoTexto(codigo) {
  const map = { 1: 'NULA', 2: 'ATIVA', 3: 'SUSPENSA', 4: 'INAPTA', 8: 'BAIXADA' }
  return map[codigo] || String(codigo || '')
}

async function consultarCnpj(cnpj) {
  const c = soDigitos(cnpj)
  if (!cnpjValido(c)) throw new Error('CNPJ inválido')

  const fontes = [
    {
      url: `https://brasilapi.com.br/api/cnpj/v1/${c}`,
      mapear: d => ({
        razaoSocial: d.razao_social,
        nomeFantasia: d.nome_fantasia,
        telefone: telefoneBr(d.ddd_telefone_1),
        email: (d.email || '').toLowerCase(),
        cep: cepBr(d.cep),
        rua: [d.descricao_tipo_de_logradouro, d.logradouro].filter(Boolean).join(' '),
        numero: d.numero,
        complemento: d.complemento,
        bairro: d.bairro,
        cidade: d.municipio,
        uf: d.uf,
        atividadePrincipal: formatarCnae(d.cnae_fiscal, d.cnae_fiscal_descricao),
        atividadesSecundarias: formatarCnaes(d.cnaes_secundarios),
        naturezaJuridica: d.natureza_juridica,
        capitalSocial: formatarMoeda(d.capital_social),
        porte: d.porte,
        dataAbertura: d.data_inicio_atividade,
        situacao: d.descricao_situacao_cadastral || situacaoTexto(d.situacao_cadastral),
        matrizFilial: d.descricao_identificador_matriz_filial,
        simplesNacional: d.opcao_pelo_simples ? 'Sim' : 'Não',
        mei: d.opcao_pelo_mei ? 'Sim' : 'Não',
      })
    },
    {
      url: `https://publica.cnpj.ws/cnpj/${c}`,
      mapear: d => {
        const e = d.estabelecimento || {}
        const ativPrincipal = e.atividade_principal || {}
        const ativSec = (e.atividades_secundarias || []).map(a => ({ codigo: a.id, descricao: a.descricao }))
        return {
          razaoSocial: d.razao_social,
          nomeFantasia: e.nome_fantasia,
          telefone: telefoneBr(`${e.ddd1 || ''}${e.telefone1 || ''}`),
          email: (e.email || '').toLowerCase(),
          cep: cepBr(e.cep),
          rua: [e.tipo_logradouro, e.logradouro].filter(Boolean).join(' '),
          numero: e.numero,
          complemento: e.complemento,
          bairro: e.bairro,
          cidade: e.cidade?.nome,
          uf: e.estado?.sigla,
          atividadePrincipal: formatarCnae(ativPrincipal.id, ativPrincipal.descricao),
          atividadesSecundarias: formatarCnaes(ativSec),
          naturezaJuridica: d.natureza_juridica?.descricao,
          capitalSocial: formatarMoeda(d.capital_social),
          porte: d.porte?.descricao,
          dataAbertura: e.data_inicio_atividade,
          situacao: e.situacao_cadastral,
          matrizFilial: e.tipo === 1 ? 'MATRIZ' : 'FILIAL',
          simplesNacional: d.simples?.simples === 'Sim' ? 'Sim' : 'Não',
          mei: d.simples?.mei === 'Sim' ? 'Sim' : 'Não',
        }
      }
    }
  ]

  for (const f of fontes) {
    try {
      const r = await buscarJson(f.url)
      if (r.naoEncontrado) continue
      const dados = f.mapear(r.dados)
      return Object.fromEntries(Object.entries(dados).filter(([, v]) => v))
    } catch { /* try next */ }
  }
  throw new Error('Não foi possível consultar CNPJ. Verifique a internet.')
}

async function consultarCep(cep) {
  const c = soDigitos(cep)
  if (c.length !== 8) throw new Error('CEP deve ter 8 números')

  const fontes = [
    {
      url: `https://brasilapi.com.br/api/cep/v2/${c}`,
      mapear: d => ({ rua: d.street, bairro: d.neighborhood, cidade: d.city, uf: d.state })
    },
    {
      url: `https://viacep.com.br/ws/${c}/json/`,
      mapear: d => d.erro ? null : ({ rua: d.logradouro, bairro: d.bairro, cidade: d.localidade, uf: d.uf, complemento: d.complemento })
    }
  ]

  for (const f of fontes) {
    try {
      const r = await buscarJson(f.url)
      if (r.naoEncontrado) continue
      const dados = f.mapear(r.dados)
      if (!dados) continue
      return Object.fromEntries(Object.entries(dados).filter(([, v]) => v))
    } catch { /* try next */ }
  }
  throw new Error('CEP não encontrado. Verifique o número.')
}

export default function CadastroEmpresa({ data, onChange }) {
  const [status, setStatus] = useState('')

  function set(field) { return v => onChange({ ...data, [field]: v }) }

  function toggleRamo(key) {
    const ramos = data.ramos || []
    const next = ramos.includes(key) ? ramos.filter(r => r !== key) : [...ramos, key]
    onChange({ ...data, ramos: next })
  }

  async function onCnpjBlur() {
    const digits = soDigitos(data.cnpj)
    if (digits.length !== 14) return
    if (data.atividadePrincipal) return
    setStatus('Consultando CNPJ...')
    try {
      const r = await consultarCnpj(digits)
      onChange({ ...data, cnpj: cnpjBr(digits), ...r })
      setStatus('Dados preenchidos automaticamente!')
      setTimeout(() => setStatus(''), 3000)
    } catch (err) {
      setStatus(err.message)
      setTimeout(() => setStatus(''), 4000)
    }
  }

  async function onCepBlur() {
    const digits = soDigitos(data.cep)
    if (digits.length !== 8) return
    if (data.rua) return
    setStatus('Consultando CEP...')
    try {
      const r = await consultarCep(digits)
      onChange({ ...data, cep: cepBr(digits), ...r })
      setStatus('Endereço preenchido!')
      setTimeout(() => setStatus(''), 3000)
    } catch (err) {
      setStatus(err.message)
      setTimeout(() => setStatus(''), 4000)
    }
  }

  const ramos = data.ramos || []

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {status && (
        <div className="md:col-span-2">
          <div className="px-4 py-2.5 rounded-lg text-sm font-medium text-center"
            style={{
              background: status.includes('!') ? 'var(--azul-claro)' : 'var(--laranja-claro)',
              color: status.includes('!') ? 'var(--azul-escuro)' : 'var(--laranja)',
              border: `1px solid ${status.includes('!') ? 'var(--azul-escuro)' : 'var(--laranja-borda)'}`,
            }}>
            {status}
          </div>
        </div>
      )}

      <div>
        <Card title="Identificação">
          <Input label="CNPJ" value={data.cnpj} onChange={set('cnpj')} onBlur={onCnpjBlur} type="text" placeholder="00.000.000/0000-00" hint="Ao sair do campo, busca dados automaticamente" />
          <Input label="Razão Social" value={data.razaoSocial} onChange={set('razaoSocial')} type="text" />
          <Input label="Nome Fantasia" value={data.nomeFantasia} onChange={set('nomeFantasia')} type="text" />
          <Select label="Regime Tributário" value={data.regime || 'simples'} onChange={set('regime')} options={REGIMES} />
        </Card>

        <Card title="Dados Cadastrais (Receita Federal)" className="mt-4">
          <Input label="Atividade Principal (CNAE)" value={data.atividadePrincipal} onChange={set('atividadePrincipal')} type="text" readOnly />
          {data.atividadesSecundarias && (
            <Input label="Atividades Secundárias" value={data.atividadesSecundarias} onChange={set('atividadesSecundarias')} type="text" readOnly />
          )}
          <div className="grid grid-cols-2 gap-3">
            <Input label="Natureza Jurídica" value={data.naturezaJuridica} onChange={set('naturezaJuridica')} type="text" readOnly />
            <Input label="Capital Social" value={data.capitalSocial} onChange={set('capitalSocial')} type="text" readOnly />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Porte" value={data.porte} onChange={set('porte')} type="text" readOnly />
            <Input label="Situação" value={data.situacao} onChange={set('situacao')} type="text" readOnly />
            <Input label="Matriz/Filial" value={data.matrizFilial} onChange={set('matrizFilial')} type="text" readOnly />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Abertura" value={data.dataAbertura} onChange={set('dataAbertura')} type="text" readOnly />
            <Input label="Simples Nacional" value={data.simplesNacional} onChange={set('simplesNacional')} type="text" readOnly />
            <Input label="MEI" value={data.mei} onChange={set('mei')} type="text" readOnly />
          </div>
        </Card>

        <Card title="Endereço" className="mt-4">
          <Input label="CEP" value={data.cep} onChange={set('cep')} onBlur={onCepBlur} type="text" placeholder="00000-000" hint="Ao sair do campo, busca endereço automaticamente" />
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Input label="Rua / Avenida" value={data.rua} onChange={set('rua')} type="text" />
            </div>
            <Input label="Número" value={data.numero} onChange={set('numero')} type="text" />
          </div>
          <Input label="Complemento" value={data.complemento} onChange={set('complemento')} type="text" />
          <Input label="Bairro" value={data.bairro} onChange={set('bairro')} type="text" />
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Input label="Cidade" value={data.cidade} onChange={set('cidade')} type="text" />
            </div>
            <Select label="UF" value={data.uf || 'SP'} onChange={set('uf')} options={UFS} />
          </div>
        </Card>
      </div>

      <div>
        <Card title="Contato">
          <Input label="Telefone" value={data.telefone} onChange={set('telefone')} type="text" placeholder="(00) 00000-0000" />
          <Input label="E-mail" value={data.email} onChange={set('email')} type="text" placeholder="empresa@email.com" />
        </Card>

        <Card title="Contador" className="mt-4">
          <Input label="Nome do contador" value={data.contadorNome} onChange={set('contadorNome')} type="text" />
          <Input label="Telefone / WhatsApp" value={data.contadorTel} onChange={set('contadorTel')} type="text" placeholder="(00) 00000-0000" />
          <Input label="E-mail do contador" value={data.contadorEmail} onChange={set('contadorEmail')} type="text" />
        </Card>

        <Card title="Ramos de Atuação" className="mt-4">
          <p className="text-xs mb-3" style={{ color: 'var(--texto-suave)' }}>
            Marque os ramos em que a empresa atua. As abas de precificação aparecerão conforme seleção.
          </p>
          <div className="space-y-2">
            {RAMOS.map(r => (
              <label
                key={r.key}
                className="flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors"
                style={{
                  background: ramos.includes(r.key) ? 'var(--azul-claro)' : 'var(--superficie)',
                  border: `1.5px solid ${ramos.includes(r.key) ? 'var(--azul-escuro)' : 'var(--borda)'}`,
                }}
              >
                <input
                  type="checkbox"
                  checked={ramos.includes(r.key)}
                  onChange={() => toggleRamo(r.key)}
                  className="mt-0.5 w-4 h-4 accent-blue-600"
                />
                <div>
                  <div className="text-sm font-medium" style={{ color: 'var(--texto)' }}>{r.label}</div>
                  <div className="text-xs" style={{ color: 'var(--texto-suave)' }}>{r.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
