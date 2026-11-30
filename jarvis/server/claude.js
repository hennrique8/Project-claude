// Conversa com o Claude Code instalado nesta máquina (claude -p), usando o login dele.
// Não usa chave de API: a variável ANTHROPIC_API_KEY é removida do processo filho.

import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pastaJarvis } from './chaves.js'

const LIMITE_MS = 120000
const BIN = () => process.env.JARVIS_CLAUDE_BIN || 'claude'

// No Windows, o npm instala o claude como claude.cmd, que o Node só executa via shell.
// Nesse caso montamos a linha de comando, com "" explícito para o argumento vazio.
const WIN = process.platform === 'win32'
const citar = (args) => args.map((a) => (a === '' ? '""' : a)).join(' ')

// Ferramentas liberadas. Sem Bash: o Jarvis não executa comandos nem apaga arquivos por shell.
const LEITURA = ['Read', 'Glob', 'Grep', 'WebSearch', 'WebFetch']
const ESCRITA = ['Edit', 'Write']
// Pasta do computador que o Jarvis pode ler e, depois de confirmado, alterar.
const PASTA_ACESSO = process.env.JARVIS_PASTA_ACESSO || 'C:\\'

const INSTRUCAO =
  'Você é o Jarvis, assistente pessoal em português do Brasil. ' +
  'Responda em no máximo três frases curtas, sem markdown, sem listas e sem emojis, ' +
  'porque a resposta será lida em voz alta. ' +
  'Se a pergunta exigir ler arquivos ou buscar na web, use as ferramentas e responda com o resultado resumido. ' +
  'Se a tarefa exigir criar, editar ou alterar algo, NÃO faça: responda começando com "PROPOSTA:" ' +
  'e descreva em uma frase o que faria.'

export function montarPrompt(texto, historico = [], confirmado = false) {
  const linhas = (Array.isArray(historico) ? historico : [])
    .filter((m) => m && typeof m.texto === 'string')
    .slice(-6)
    .map((m) => `${m.quem === 'jarvis' ? 'Jarvis' : 'Usuário'}: ${m.texto.slice(0, 800)}`)

  return [
    confirmado
      ? 'O usuário confirmou a ação abaixo. Execute-a agora e responda em uma frase o resultado.'
      : INSTRUCAO,
    '',
    ...(linhas.length ? ['Conversa até agora:', ...linhas, ''] : []),
    `Usuário: ${texto}`,
    'Jarvis:',
  ].join('\n')
}

export function montarArgs(confirmado = false) {
  const ferramentas = confirmado ? [...LEITURA, ...ESCRITA] : LEITURA
  return [
    '-p',
    '--tools', ferramentas.join(','),
    '--allowedTools', ferramentas.join(','),
    '--output-format', 'text',
    '--add-dir', PASTA_ACESSO, // por último: --add-dir aceita vários valores e engoliria as flags seguintes
  ]
}

export function statusClaude() {
  const opcoes = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  const r = WIN
    ? spawnSync(`${BIN()} --version`, { ...opcoes, shell: true })
    : spawnSync(BIN(), ['--version'], opcoes)
  if (r.error || r.status !== 0) return { ok: false, detalhe: 'Claude Code não encontrado no PATH' }
  return { ok: true, detalhe: r.stdout.trim() }
}

export function conversarComClaude(texto, historico, confirmado = false) {
  return new Promise((resolve, reject) => {
    // Pasta própria para a conversa: assim o claude não carrega o contexto de nenhum projeto.
    const cwd = join(pastaJarvis(), 'conversa')
    mkdirSync(cwd, { recursive: true, mode: 0o700 })

    const env = { ...process.env }
    delete env.ANTHROPIC_API_KEY

    const args = montarArgs(confirmado)
    const opcoes = { cwd, env, stdio: ['pipe', 'pipe', 'pipe'] }
    const filho = WIN
      ? spawn(`${BIN()} ${citar(args)}`, { ...opcoes, shell: true })
      : spawn(BIN(), args, opcoes)

    let saida = ''
    let erro = ''
    filho.stdout.on('data', (d) => (saida += d))
    filho.stderr.on('data', (d) => (erro += d))

    const timer = setTimeout(() => filho.kill(), LIMITE_MS)

    filho.on('error', (e) => {
      clearTimeout(timer)
      reject(new Error(`Não consegui iniciar o Claude Code: ${e.message}`))
    })
    filho.on('close', (codigo) => {
      clearTimeout(timer)
      if (codigo !== 0) {
        return reject(new Error(erro.trim().split('\n').pop() || `claude saiu com código ${codigo}`))
      }
      const resposta = saida.trim()
      if (!resposta) return reject(new Error('O Claude Code não devolveu resposta'))
      resolve(resposta)
    })

    filho.stdin.end(montarPrompt(texto, historico, confirmado))
  })
}
