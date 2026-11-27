import { useState } from 'react'

const PREFERENCIAS_INICIAIS = [
  { id: 'animacoes', rotulo: 'Animações do anel', descricao: 'Rotação e brilho do núcleo na tela Início.', ligado: true },
  { id: 'alertas', rotulo: 'Alertas em tempo real', descricao: 'Avisar quando um indicador sair do normal.', ligado: true },
  { id: 'resumo', rotulo: 'Resumo diário', descricao: 'Receber um relatório por e-mail às 8h.', ligado: false },
]

export default function Configuracoes() {
  const [preferencias, setPreferencias] = useState(PREFERENCIAS_INICIAIS)
  const [nome, setNome] = useState('Operador')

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
                <span id={`${p.id}-rotulo`}>{p.rotulo}</span>
                <small>{p.descricao}</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={p.ligado}
                aria-labelledby={`${p.id}-rotulo`}
                className={p.ligado ? 'switch ligado' : 'switch'}
                onClick={() => alternar(p.id)}
              >
                <span />
              </button>
            </li>
          ))}
        </ul>
      </article>
    </section>
  )
}
