// Interpreta frases em português e devolve uma ação para o app.
// Cobre um conjunto fixo de comandos. Pedidos livres precisam de um backend com Claude, que ainda não existe.

const ALIAS_PAGINAS = [
  ['configuracoes', 'configuracoes'],
  ['configuracao', 'configuracoes'],
  ['inicio', 'inicio'],
  ['tela inicial', 'inicio'],
  ['painel', 'painel'],
  ['crm', 'crm'],
]

export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function acharSkill(skills, termo) {
  const alvo = normalizar(termo)
  if (!alvo) return null
  const comNormalizado = skills.map((s) => ({ s, n: normalizar(s.nome) }))
  return (
    comNormalizado.find((x) => x.n === alvo)?.s ||
    comNormalizado.find((x) => x.n.startsWith(alvo))?.s ||
    comNormalizado.find((x) => x.n.includes(alvo))?.s ||
    comNormalizado.find((x) => alvo.split(' ').every((p) => x.n.includes(p)))?.s ||
    null
  )
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`

export function interpretar(textoOriginal, dados) {
  const t = normalizar(textoOriginal)
  if (!t) return { acao: 'vazio' }

  if (/^(ajuda|o que voce faz|o que posso)/.test(t)) {
    return {
      acao: 'falar',
      texto:
        'Posso abrir telas, buscar, fixar ou rodar skills, e dizer seus seguidores, leads, negócios e reuniões.',
    }
  }

  const soNomeDeTela = ALIAS_PAGINAS.find(([chave]) => t === chave)
  if (soNomeDeTela) return { acao: 'ir', pagina: soNomeDeTela[1] }

  const ir = t.match(/^(?:abrir|abre|ir para|vai para|mostrar|mostra|mostre|va para)\s+(.+)$/)
  if (ir) {
    const alvo = ALIAS_PAGINAS.find(([chave]) => ir[1].includes(chave))
    if (alvo) return { acao: 'ir', pagina: alvo[1] }
  }

  const buscar = t.match(/^(?:buscar|procurar|encontrar)(?: skills?)?\s+(.+)$/)
  if (buscar) return { acao: 'buscar', termo: buscar[1] }

  const fixar = t.match(/^fixar(?: skill)?\s+(.+)$/)
  if (fixar) {
    const skill = acharSkill(dados.skills, fixar[1])
    return skill ? { acao: 'fixar', skill } : { acao: 'naoEncontrada', termo: fixar[1] }
  }

  const rodar = t.match(/^(?:rodar|executar|roda|executa)(?: skill)?\s+(.+)$/)
  if (rodar) {
    const skill = acharSkill(dados.skills, rodar[1])
    return skill ? { acao: 'rodar', skill } : { acao: 'naoEncontrada', termo: rodar[1] }
  }

  if (/seguidor|inscrit/.test(t)) {
    const total = dados.redes.reduce((soma, r) => soma + r.total, 0)
    const partes = dados.redes.map((r) => `${r.nome}, ${r.total.toLocaleString('pt-BR')} ${r.tipo}`)
    return {
      acao: 'falar',
      texto: `Você soma ${total.toLocaleString('pt-BR')} seguidores e inscritos. ${partes.join('. ')}.`,
    }
  }

  if (/\blead/.test(t)) {
    return { acao: 'falar', texto: `Você tem ${plural(dados.leads.length, 'lead novo', 'leads novos')} nos últimos 7 dias.` }
  }

  if (/reuni/.test(t)) {
    return {
      acao: 'falar',
      texto: `Você tem ${plural(dados.reunioes.length, 'reunião marcada', 'reuniões marcadas')}.`,
    }
  }

  if (/negocio|funil|etapa/.test(t)) {
    const etapa = dados.etapas.find((e) => t.includes(normalizar(e)))
    if (etapa) {
      const dessaEtapa = dados.negocios.filter((n) => n.etapa === etapa)
      const valor = dessaEtapa.reduce((soma, n) => soma + n.valor, 0)
      return {
        acao: 'falar',
        texto: `Em ${etapa} há ${plural(dessaEtapa.length, 'negócio', 'negócios')}, somando ${valor.toLocaleString('pt-BR')} reais.`,
      }
    }
    const resumo = dados.etapas
      .map((e) => `${e}, ${dados.negocios.filter((n) => n.etapa === e).length}`)
      .join('. ')
    return { acao: 'falar', texto: `Negócios por etapa: ${resumo}.` }
  }

  return { acao: 'naoEntendi' }
}
