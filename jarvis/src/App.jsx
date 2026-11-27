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
import { falar } from './hooks/useVoz.js'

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

  const pagina = PAGINAS.find((p) => p.id === paginaId)
  const Atual = pagina.componente

  function responder(texto) {
    falar(texto)
    return texto
  }

  function executarVoz(ouvi) {
    const acao = interpretar(ouvi, DADOS_VOZ)
    let respondi

    switch (acao.acao) {
      case 'ir': {
        const destino = PAGINAS.find((p) => p.id === acao.pagina)
        setPaginaId(acao.pagina)
        respondi = responder(`Abrindo ${destino.nome}.`)
        break
      }
      case 'buscar':
        setPaginaId('painel')
        setComando({ tipo: 'buscar', valor: acao.termo, id: Date.now() })
        respondi = responder(`Buscando skills por ${acao.termo}.`)
        break
      case 'fixar':
        setPaginaId('painel')
        setComando({ tipo: 'fixar', valor: acao.skill.nome, id: Date.now() })
        respondi = responder(`Fixei ${acao.skill.nome}.`)
        break
      case 'rodar':
        setPaginaId('painel')
        setComando({ tipo: 'rodar', valor: acao.skill.nome, id: Date.now() })
        respondi = responder(`Rodando ${acao.skill.nome}.`)
        break
      case 'naoEncontrada':
        respondi = responder(`Não encontrei a skill ${acao.termo}.`)
        break
      case 'falar':
        respondi = responder(acao.texto)
        break
      case 'vazio':
        return
      default:
        respondi = responder(
          'Não entendi. Diga, por exemplo: abrir CRM, buscar skill pdf, fixar skill docx, ou quantos seguidores eu tenho.',
        )
    }

    setUltima({ ouvi, respondi })
  }

  return (
    <div className="app">
      <Sidebar
        paginas={PAGINAS}
        ativa={paginaId}
        onSelecionar={setPaginaId}
        rodape={<Voz aoOuvir={executarVoz} ultima={ultima} />}
      />
      <main className="conteudo" key={paginaId}>
        <Atual comando={comando} />
      </main>
    </div>
  )
}
