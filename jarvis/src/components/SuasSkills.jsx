import { useEffect, useState } from 'react'
import SKILLS from '../data/skills-locais.json'
import { normalizar } from '../voz/interpretar.js'

const CHAVE_FIXADAS = 'jarvis.skills.fixadas'

function carregarFixadas() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_FIXADAS) ?? '[]')
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

export default function SuasSkills({ comando }) {
  const [busca, setBusca] = useState('')
  const [fixadas, setFixadas] = useState(carregarFixadas)
  const [rodando, setRodando] = useState(null)
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_FIXADAS, JSON.stringify(fixadas))
    } catch {
      // Sem localStorage: as fixadas valem só nesta sessão.
    }
  }, [fixadas])

  async function rodar(nome) {
    setRodando(nome)
    setResultado(null)
    try {
      const resposta = await fetch('/api/rodar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome }),
      })
      const dados = await resposta.json()
      setResultado({ nome, ...dados })
    } catch {
      setResultado({ nome, ok: false, erro: 'Não consegui falar com o servidor local. Rode npm run boot.' })
    } finally {
      setRodando(null)
    }
  }

  function alternarFixada(nome) {
    setFixadas((atual) => (atual.includes(nome) ? atual.filter((n) => n !== nome) : [...atual, nome]))
  }

  // Comandos de voz chegam por aqui.
  useEffect(() => {
    if (!comando) return
    if (comando.tipo === 'buscar') setBusca(comando.valor)
    if (comando.tipo === 'fixar') {
      setFixadas((atual) => (atual.includes(comando.valor) ? atual : [...atual, comando.valor]))
    }
    if (comando.tipo === 'rodar') rodar(comando.valor)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comando?.id])

  const termo = normalizar(busca)
  const filtradas = SKILLS.filter(
    (s) => !termo || normalizar(s.nome).includes(termo) || normalizar(s.descricao).includes(termo),
  )
  const listaFixadas = filtradas.filter((s) => fixadas.includes(s.nome))
  const listaDemais = filtradas.filter((s) => !fixadas.includes(s.nome))

  function renderItem(skill) {
    const fixada = fixadas.includes(skill.nome)
    const esteRodando = rodando === skill.nome
    return (
      <li key={skill.nome} className="skill-item">
        <div className="skill-texto">
          <code>{skill.nome}</code>
          {skill.descricao && <small>{skill.descricao}</small>}
        </div>
        <div className="skill-acoes">
          <button
            type="button"
            className="btn-pequeno"
            aria-pressed={fixada}
            onClick={() => alternarFixada(skill.nome)}
          >
            {fixada ? 'Fixada' : 'Fixar'}
          </button>
          <button
            type="button"
            className="btn-pequeno"
            disabled={rodando !== null}
            onClick={() => rodar(skill.nome)}
          >
            {esteRodando ? 'Rodando...' : 'Rodar'}
          </button>
        </div>
      </li>
    )
  }

  return (
    <article className="card">
      <div className="cabecalho-card">
        <h2 className="titulo-card">Suas skills</h2>
        <span className="mono secundario">
          {SKILLS.length} nesta máquina
        </span>
      </div>

      {SKILLS.length === 0 ? (
        <p className="ajuda">Nenhuma skill encontrada. Rode npm run skills no seu computador para ler a pasta ~/.claude.</p>
      ) : (
        <>
          <label className="busca">
            <span className="sr-only">Buscar skill</span>
            <input
              type="search"
              placeholder="Buscar por nome ou descrição"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>

          <div className="skill-lista">
            {listaFixadas.length > 0 && (
              <>
                <h3 className="subtitulo">Fixadas</h3>
                <ul className="lista-skills">
                  {listaFixadas.map((s) => (
                    renderItem(s)
                  ))}
                </ul>
              </>
            )}
            <h3 className="subtitulo">{listaFixadas.length ? 'Todas' : 'Resultados'} ({listaDemais.length})</h3>
            <ul className="lista-skills">
              {listaDemais.map((s) => (
                renderItem(s)
              ))}
            </ul>
            {filtradas.length === 0 && <p className="ajuda">Nenhuma skill combina com "{busca}".</p>}
          </div>

          {resultado && (
            <section className="resultado-skill" aria-live="polite">
              <div className="cabecalho-card">
                <strong>
                  /{resultado.nome} · {resultado.ok ? 'concluída' : 'com erro'}
                </strong>
                <button type="button" className="btn-pequeno" onClick={() => setResultado(null)}>
                  Fechar
                </button>
              </div>
              <pre>{resultado.ok ? resultado.saida || 'Sem saída.' : resultado.erro || resultado.saida}</pre>
            </section>
          )}
        </>
      )}
    </article>
  )
}
