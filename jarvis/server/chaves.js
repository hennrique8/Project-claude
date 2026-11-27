// Guarda as chaves de serviço em ~/.jarvis/chaves.json, fora do projeto e do navegador.
// Só o status (conectado ou não) sai daqui. A chave nunca volta para a tela.

import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { IDS_SERVICOS } from '../src/data/servicos.js'

export function pastaJarvis() {
  return process.env.JARVIS_HOME || join(homedir(), '.jarvis')
}

function arquivoChaves() {
  return join(pastaJarvis(), 'chaves.json')
}

function lerChaves() {
  try {
    return JSON.parse(readFileSync(arquivoChaves(), 'utf8'))
  } catch {
    return {}
  }
}

function gravarChaves(dados) {
  const pasta = pastaJarvis()
  mkdirSync(pasta, { recursive: true, mode: 0o700 })
  try {
    chmodSync(pasta, 0o700)
  } catch {
    // Windows ignora permissões POSIX.
  }
  const temporario = `${arquivoChaves()}.tmp`
  writeFileSync(temporario, JSON.stringify(dados, null, 2), { mode: 0o600 })
  renameSync(temporario, arquivoChaves())
}

export function statusConexoes() {
  const dados = lerChaves()
  return {
    pasta: pastaJarvis(),
    servicos: IDS_SERVICOS.map((id) => ({
      id,
      conectado: typeof dados[id] === 'string' && dados[id].length > 0,
    })),
  }
}

export function salvarChave(servico, chave) {
  if (!IDS_SERVICOS.includes(servico)) throw new Error('Serviço desconhecido')
  const limpa = String(chave ?? '').trim()
  if (limpa.length < 8 || limpa.length > 500 || /\s/.test(limpa)) {
    throw new Error('A chave deve ter entre 8 e 500 caracteres, sem espaços')
  }
  const dados = lerChaves()
  dados[servico] = limpa
  gravarChaves(dados)
}

export function removerChave(servico) {
  if (!IDS_SERVICOS.includes(servico)) throw new Error('Serviço desconhecido')
  const dados = lerChaves()
  delete dados[servico]
  gravarChaves(dados)
}

// Usado pelo doctor: confere se a pasta e o arquivo têm permissão restrita.
export function auditarPermissoes() {
  if (process.platform === 'win32') return { ok: true, detalhe: 'Windows: permissões POSIX não se aplicam' }
  if (!existsSync(pastaJarvis())) return { ok: true, detalhe: 'nenhuma chave salva ainda' }
  const problemas = []
  const modoPasta = statSync(pastaJarvis()).mode & 0o777
  if (modoPasta !== 0o700) problemas.push(`pasta ${modoPasta.toString(8)} (esperado 700)`)
  if (existsSync(arquivoChaves())) {
    const modoArquivo = statSync(arquivoChaves()).mode & 0o777
    if (modoArquivo !== 0o600) problemas.push(`chaves.json ${modoArquivo.toString(8)} (esperado 600)`)
  }
  return problemas.length
    ? { ok: false, detalhe: `${problemas.join('; ')}. Rode: chmod 700 ~/.jarvis && chmod 600 ~/.jarvis/chaves.json` }
    : { ok: true, detalhe: 'pasta 700 e arquivo 600' }
}

// Lê a chave de um serviço. Só para uso do servidor, nunca enviada à tela.
export function lerChave(servico) {
  if (!IDS_SERVICOS.includes(servico)) return null
  const dados = lerChaves()
  return typeof dados[servico] === 'string' && dados[servico].length > 0 ? dados[servico] : null
}
