import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { RAIZ, URL_APP, lerPid, processoVivo, respondeHttp } from './config.mjs'

const WIN = process.platform === 'win32'

function versaoDe(cmd) {
  try {
    return execFileSync(cmd, ['--version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: WIN,
    }).trim()
  } catch {
    return null
  }
}

function rodar(cmd, args) {
  return spawnSync(cmd, args, { cwd: RAIZ, encoding: 'utf8', shell: WIN, stdio: 'pipe' })
}

const CHECAGENS = [
  {
    nome: 'Node.js LTS (20 ou superior)',
    teste: () => {
      const major = Number(process.versions.node.split('.')[0])
      return major >= 20
        ? { ok: true, detalhe: `v${process.versions.node}` }
        : { ok: false, detalhe: `v${process.versions.node} instalada. Instale a LTS em nodejs.org` }
    },
  },
  {
    nome: 'npm',
    teste: () => {
      const v = versaoDe('npm')
      return v ? { ok: true, detalhe: `v${v}` } : { ok: false, detalhe: 'npm não encontrado no PATH' }
    },
  },
  {
    nome: 'Git',
    teste: () => {
      const v = versaoDe('git')
      return v ? { ok: true, detalhe: v } : { ok: false, detalhe: 'git não encontrado. Instale em git-scm.com' }
    },
  },
  {
    nome: 'Google Chrome',
    teste: () => {
      for (const cmd of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
        const v = versaoDe(cmd)
        if (v) return { ok: true, detalhe: v }
      }
      const caminhos = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        '/opt/pw-browsers/chromium',
      ]
      const achado = caminhos.find(existsSync)
      return achado
        ? { ok: true, detalhe: achado }
        : { ok: false, detalhe: 'Chrome não encontrado. Instale em google.com/chrome' }
    },
  },
  {
    nome: 'Dependências instaladas',
    teste: () => {
      const faltando = ['react', 'vite'].filter((p) => !existsSync(join(RAIZ, 'node_modules', p)))
      return faltando.length
        ? { ok: false, detalhe: `faltando: ${faltando.join(', ')}. Rode: npm install` }
        : { ok: true, detalhe: 'react e vite presentes' }
    },
  },
  {
    nome: 'Arquivos essenciais',
    teste: () => {
      const lista = ['index.html', 'vite.config.js', 'src/main.jsx', 'src/App.jsx', 'src/data/acesso.js']
      const faltando = lista.filter((f) => !existsSync(join(RAIZ, f)))
      return faltando.length
        ? { ok: false, detalhe: `faltando: ${faltando.join(', ')}` }
        : { ok: true, detalhe: `${lista.length} arquivos presentes` }
    },
  },
  {
    nome: 'Configuração de acesso',
    teste: async () => {
      const { SERVIDORES_MCP, SKILLS, ACESSO_PADRAO } = await import(
        new URL('../src/data/acesso.js', import.meta.url)
      )
      const problemas = []
      const ids = [...SERVIDORES_MCP, ...SKILLS].map((x) => x.id)
      if (new Set(ids).size !== ids.length) problemas.push('ids duplicados')

      for (const s of SERVIDORES_MCP) {
        const c = ACESSO_PADRAO.mcp[s.id]
        if (!c || typeof c.ativo !== 'boolean' || typeof c.podeAlterar !== 'boolean') {
          problemas.push(`MCP ${s.id} sem padrão válido`)
        } else if (c.podeAlterar) {
          problemas.push(`MCP ${s.id} começa com escrita liberada`)
        }
      }
      for (const s of SKILLS) {
        const c = ACESSO_PADRAO.skills[s.id]
        if (!c || typeof c.ativa !== 'boolean') problemas.push(`skill ${s.id} sem padrão válido`)
      }

      return problemas.length
        ? { ok: false, detalhe: problemas.join('; ') }
        : { ok: true, detalhe: `${SERVIDORES_MCP.length} servidores MCP (somente leitura), ${SKILLS.length} skills` }
    },
  },
  {
    nome: 'Skills locais (src/data/skills-locais.json)',
    teste: () => {
      const caminho = join(RAIZ, 'src', 'data', 'skills-locais.json')
      if (!existsSync(caminho)) return { ok: false, detalhe: 'arquivo não existe. Rode: npm run skills' }
      try {
        const lista = JSON.parse(readFileSync(caminho, 'utf8'))
        if (!Array.isArray(lista) || lista.length === 0) {
          return { ok: false, detalhe: 'lista vazia. Rode: npm run skills' }
        }
        const semNome = lista.filter((s) => !s.nome).length
        if (semNome) return { ok: false, detalhe: `${semNome} entradas sem nome` }
        return { ok: true, detalhe: `${lista.length} skills` }
      } catch (erro) {
        return { ok: false, detalhe: `JSON inválido: ${erro.message}` }
      }
    },
  },
  {
    nome: 'Chaves em ~/.jarvis com permissão restrita',
    teste: async () => {
      const { auditarPermissoes } = await import(new URL('../server/chaves.js', import.meta.url))
      return auditarPermissoes()
    },
  },
  {
    nome: 'Nenhuma chave versionada no git',
    teste: () => {
      const r = spawnSync('git', ['ls-files'], { cwd: RAIZ, encoding: 'utf8' })
      if (r.status !== 0) return { ok: true, detalhe: 'não é um repositório git, nada a conferir' }
      const suspeitos = r.stdout
        .split('\n')
        .filter((f) => /(^|\/)chaves\.json(\.tmp)?$|(^|\/)\.jarvis\/|(^|\/)\.env(\.|$)|\.key$/.test(f))
      return suspeitos.length
        ? { ok: false, detalhe: `arquivos de chave no git: ${suspeitos.join(', ')}. Rode: git rm --cached <arquivo>` }
        : { ok: true, detalhe: 'nenhum arquivo de chave rastreado' }
    },
  },
  {
    nome: 'Claude Code (ponte de conversa)',
    teste: () => {
      const v = versaoDe('claude')
      return v ? { ok: true, detalhe: v } : { ok: false, detalhe: 'claude não encontrado. Instale o Claude Code e rode claude uma vez para entrar' }
    },
  },
  {
    nome: 'Lint (npm run lint)',
    teste: () => {
      const r = rodar('npm', ['run', 'lint'])
      return r.status === 0
        ? { ok: true, detalhe: 'sem erros' }
        : { ok: false, detalhe: (r.stdout + r.stderr).trim().split('\n').slice(-3).join(' | ') }
    },
  },
  {
    nome: 'Build de produção (npm run build)',
    teste: () => {
      const r = rodar('npm', ['run', 'build'])
      return r.status === 0
        ? { ok: true, detalhe: 'build concluído' }
        : { ok: false, detalhe: (r.stdout + r.stderr).trim().split('\n').slice(-3).join(' | ') }
    },
  },
]

async function main() {
  let falhas = 0

  for (const c of CHECAGENS) {
    let r
    try {
      r = await c.teste()
    } catch (erro) {
      r = { ok: false, detalhe: erro.message }
    }
    console.log(`${r.ok ? '[OK]   ' : '[FALHA]'} ${c.nome}: ${r.detalhe}`)
    if (!r.ok) falhas++
  }

  const pid = lerPid()
  const rodando = processoVivo(pid) && (await respondeHttp())
  console.log(
    rodando
      ? `[INFO]  Servidor: no ar em ${URL_APP} (pid ${pid})`
      : '[INFO]  Servidor: parado. Use npm run boot para subir',
  )

  console.log(falhas ? `\n${falhas} falha(s). Corrija e rode de novo.` : '\nTudo certo.')
  process.exit(falhas ? 1 : 0)
}

main()
