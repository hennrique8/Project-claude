// Lê as skills do Claude Code instaladas nesta máquina e grava src/data/skills-locais.json.
// Uso: npm run skills                      (lê ~/.claude/skills e ~/.claude/plugins)
//      npm run skills -- /outra/pasta ...  (lê pastas indicadas)

import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, relative } from 'node:path'
import { RAIZ } from './config.mjs'

const SAIDA = join(RAIZ, 'src', 'data', 'skills-locais.json')
const argumentos = process.argv.slice(2)
const raizes = argumentos.length
  ? argumentos
  : [join(homedir(), '.claude', 'skills'), join(homedir(), '.claude', 'plugins')]

function* acharSkills(pasta) {
  let entradas
  try {
    entradas = readdirSync(pasta, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entradas) {
    if (e.isSymbolicLink() || e.name === 'node_modules' || e.name.startsWith('.')) continue
    const caminho = join(pasta, e.name)
    if (e.isDirectory()) yield* acharSkills(caminho)
    else if (e.name === 'SKILL.md') yield caminho
  }
}

function lerFrontmatter(texto) {
  const bloco = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!bloco) return {}
  const linhas = bloco[1].split(/\r?\n/)
  const dados = {}
  for (let i = 0; i < linhas.length; i++) {
    const m = linhas[i].match(/^([a-zA-Z_-]+):\s*(.*)$/)
    if (!m) continue
    let valor = m[2].trim()
    if (valor === '' || valor === '|' || valor === '>') {
      const continuacao = []
      while (i + 1 < linhas.length && /^\s+/.test(linhas[i + 1])) continuacao.push(linhas[++i].trim())
      valor = continuacao.join(' ')
    }
    dados[m[1]] = valor.replace(/^["']|["']$/g, '')
  }
  return dados
}

const porNome = new Map()
for (const raiz of raizes) {
  for (const arquivo of acharSkills(raiz)) {
    const f = lerFrontmatter(readFileSync(arquivo, 'utf8'))
    if (!f.name || porNome.has(f.name)) continue
    const origem = relative(raiz, arquivo).split(/[\\/]/).slice(0, -1)
    porNome.set(f.name, {
      nome: f.name,
      descricao: (f.description || '').slice(0, 240),
      origem: `${basename(raiz)}${origem.length ? '/' + origem[0] : ''}`,
    })
  }
}

const lista = [...porNome.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
writeFileSync(SAIDA, JSON.stringify(lista, null, 2) + '\n')
console.log(`${lista.length} skills gravadas em ${SAIDA}`)
console.log(`Pastas lidas: ${raizes.join(', ')}`)
