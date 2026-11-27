import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Inicio from './pages/Inicio.jsx'
import Painel from './pages/Painel.jsx'
import CRM from './pages/CRM.jsx'
import Configuracoes from './pages/Configuracoes.jsx'

const PAGINAS = [
  { id: 'inicio', nome: 'Início', componente: Inicio },
  { id: 'painel', nome: 'Painel', componente: Painel },
  { id: 'crm', nome: 'CRM', componente: CRM },
  { id: 'configuracoes', nome: 'Configurações', componente: Configuracoes },
]

export default function App() {
  const [paginaId, setPaginaId] = useState('inicio')
  const pagina = PAGINAS.find((p) => p.id === paginaId)
  const Atual = pagina.componente

  return (
    <div className="app">
      <Sidebar paginas={PAGINAS} ativa={paginaId} onSelecionar={setPaginaId} />
      <main className="conteudo" key={paginaId}>
        <Atual />
      </main>
    </div>
  )
}
