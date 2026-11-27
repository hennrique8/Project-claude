import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Voz from './components/Voz.jsx'
import Inicio from './pages/Inicio.jsx'
import Painel from './pages/Painel.jsx'
import CRM from './pages/CRM.jsx'
import Configuracoes from './pages/Configuracoes.jsx'
import { NEGOCIOS, LEADS_NOVOS, REUNIOES, ETAPAS } from './data/crm.js'
import { REDES } from './data/redes.js'
import SKILLS from './data/skills-locais.json'
import { interpretar } from './voz/interpretar.js'
import { falarComFallback } from './voz/falar.js'
import { conversar } from './voz/ponte.js'
import { useConfigVoz } from './hooks/useConfigVoz.js'

const PAGINAS = [
  { id: 'inicio', nome: 'Início', componente: Inicio },
  { id: 'painel', nome: 'Painel', componente: Painel },
  { id: 'crm', nome: 'CRM', componente: CRM },
  { id: 'configuracoes', nome: 'Configurações', componente: Configuracoes },
]

const DADOS_VOZ = { skills: SKILLS, redes: REDES, leads: LEADS_NOVOS, reunioes: REUNIOES, negocios: NEGOCIOS, etapas: ETAPAS }

export default function App() {
  const [paginaId, setPaginaId] = useState('inicio')
  const [comando, setComando] = useState(null)
  const [ultima, setUltima] = useState(null)
  const [historico, setHistorico] = useState([])
  const [estado, setEstado] = useState('parado')
  const [configVoz, setConfigVoz] = useConfigVoz()

  const pagina = PAGINAS.find((p) => p.id === paginaId)
  const Atual = pagina.componente

  // Comandos fixos: navegação, skills e números. Retornam o texto a ser falado.
  function executarComandoLocal(acao) {
    switch (acao.acao) {
      case 'ir': {
        const destino = PAGINAS.find((p) => p.id === acao.pagina)
        setPaginaId(acao.pagina)
        return `Abrindo ${destino.nome}.`
      }
      case 'buscar':
        setPaginaId('painel')
        setComando({ tipo: 'buscar', valor: acao.termo, id: Date.now() })
        return `Buscando skills por ${acao.termo}.`
      case 'fixar':
        setPaginaId('painel')
        setComando({ tipo: 'fixar', valor: acao.skill.nome, id: Date.now() })
        return `Fixei ${acao.skill.nome}.`
      case 'rodar':
        setPaginaId('painel')
        setComando({ tipo: 'rodar', valor: acao.skill.nome, id: Date.now() })
        return `Rodando ${acao.skill.nome}.`
      case 'naoEncontrada':
        return `Não encontrei a skill ${acao.termo}.`
      case 'falar':
        return acao.texto
      default:
        return 'Não entendi.'
    }
  }

  async function executarVoz(ouvi) {
    const acao = interpretar(ouvi, DADOS_VOZ)
    if (acao.acao === 'vazio') return

    let respondi
    if (acao.acao === 'naoEntendi') {
      // Pedido livre: vai para o Claude Code pela ponte local, com o histórico recente.
      setEstado('pensando')
      try {
        respondi = await conversar(ouvi, historico)
      } catch (erro) {
        respondi = `Não consegui responder agora. ${erro.message}`
      }
      setHistorico((h) => [...h, { quem: 'usuario', texto: ouvi }, { quem: 'jarvis', texto: respondi }].slice(-8))
    } else {
      respondi = executarComandoLocal(acao)
    }

    setUltima({ ouvi, respondi })
    setEstado('falando')
    const aviso = await falarComFallback(respondi, configVoz)
    setUltima((u) => (u ? { ...u, aviso: aviso ? `Motor de voz falhou: ${aviso}` : null } : u))
    setEstado('parado')
  }

  return (
    <div className="app">
      <Sidebar
        paginas={PAGINAS}
        ativa={paginaId}
        onSelecionar={setPaginaId}
        rodape={<Voz aoOuvir={executarVoz} ultima={ultima} estado={estado} />}
      />
      <main className="conteudo" key={paginaId}>
        <Atual comando={comando} configVoz={configVoz} setConfigVoz={setConfigVoz} />
      </main>
    </div>
  )
}
