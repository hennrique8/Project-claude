import { useState } from 'react'
import Switch from '../components/Switch.jsx'
import Acesso from '../components/Acesso.jsx'
import Conexoes from '../components/Conexoes.jsx'
import ConfigVoz from '../components/ConfigVoz.jsx'
import { useAcesso } from '../hooks/useAcesso.js'

const ABAS = [
  { id: 'geral', nome: 'Geral' },
  { id: 'acesso', nome: 'Acesso' },
  { id: 'conexoes', nome: 'Conexões' },
  { id: 'voz', nome: 'Voz' },
]

const PREFERENCIAS_INICIAIS = [
  { id: 'animacoes', rotulo: 'Animações do anel', descricao: 'Rotação e brilho do núcleo na tela Início.', ligado: true },
  { id: 'alertas', rotulo: 'Alertas em tempo real', descricao: 'Avisar quando um indicador sair do normal.', ligado: true },
  { id: 'resumo', rotulo: 'Resumo diário', descricao: 'Receber um relatório por e-mail às 8h.', ligado: false },
]

export default function Configuracoes({ configVoz, setConfigVoz }) {
  const [aba, setAba] = useState('geral')
  const [preferencias, setPreferencias] = useState(PREFERENCIAS_INICIAIS)
  const [nome, setNome] = useState('Operador')
  const [acesso, setAcesso] = useAcesso()

  function alternar(id) {
    setPreferencias((atual) =>
      atual.map((p) => (p.id === id ? { ...p, ligado: !p.ligado } : p)),
    )
  }

  return (
    <section className="pagina" aria-labelledby="titulo-config">
      <header className="cabecalho">
        <p className="eyebrow">Preferências</p>
        <h1 id="titulo-config">Configurações</h1>
      </header>

      <div className="abas" role="tablist" aria-label="Seções de configuração">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            id={`aba-${a.id}`}
            aria-selected={aba === a.id}
            aria-controls={`painel-${a.id}`}
            className="aba"
            onClick={() => setAba(a.id)}
          >
            {a.nome}
          </button>
        ))}
      </div>

      {aba === 'geral' && (
        <div role="tabpanel" id="painel-geral" aria-labelledby="aba-geral" className="pagina">
          <article className="card">
            <h2 className="titulo-card">Perfil</h2>
            <label className="campo">
              <span>Nome de exibição</span>
              <input value={nome} onChange={(e) => setNome(e.target.value)} />
            </label>
          </article>

          <article className="card">
            <h2 className="titulo-card">Comportamento</h2>
            <ul className="lista-prefs">
              {preferencias.map((p) => (
                <li key={p.id} className="pref">
                  <div>
                    <span>{p.rotulo}</span>
                    <small>{p.descricao}</small>
                  </div>
                  <Switch rotulo={p.rotulo} ligado={p.ligado} onChange={() => alternar(p.id)} />
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}

      {aba === 'acesso' && (
        <div role="tabpanel" id="painel-acesso" aria-labelledby="aba-acesso">
          <Acesso acesso={acesso} onMudar={setAcesso} />
        </div>
      )}

      {aba === 'voz' && (
        <div role="tabpanel" id="painel-voz" aria-labelledby="aba-voz">
          <ConfigVoz config={configVoz} aoMudar={(parcial) => setConfigVoz((atual) => ({ ...atual, ...parcial }))} />
        </div>
      )}

      {aba === 'conexoes' && (
        <div role="tabpanel" id="painel-conexoes" aria-labelledby="aba-conexoes">
          <Conexoes />
        </div>
      )}
    </section>
  )
}
