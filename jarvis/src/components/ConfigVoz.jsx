import { useEffect, useState } from 'react'
import { MOTORES, falarComFallback, vozesDoNavegador } from '../voz/falar.js'
import { listarVozes, statusPonte } from '../voz/ponte.js'

const FRASE_TESTE = 'Olá, eu sou o Jarvis. Esta é a minha voz.'

export default function ConfigVoz({ config, aoMudar }) {
  const [vozesNavegador, setVozesNavegador] = useState([])
  const [vozesElevenlabs, setVozesElevenlabs] = useState([])
  const [vozesKokoro, setVozesKokoro] = useState([])
  const [status, setStatus] = useState(null)
  const [erro, setErro] = useState(null)
  const [testando, setTestando] = useState(false)
  const [avisoTeste, setAvisoTeste] = useState(null)

  useEffect(() => {
    const atualizar = () => setVozesNavegador(vozesDoNavegador())
    atualizar()
    window.speechSynthesis?.addEventListener?.('voiceschanged', atualizar)
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', atualizar)
  }, [])

  useEffect(() => {
    let cancelado = false
    statusPonte().then((s) => {
      if (!cancelado) setStatus(s)
    })
    listarVozes('kokoro')
      .then((v) => !cancelado && setVozesKokoro(v))
      .catch(() => {})
    return () => {
      cancelado = true
    }
  }, [])

  async function carregarElevenlabs() {
    setErro(null)
    try {
      const vozes = await listarVozes('elevenlabs')
      setVozesElevenlabs(vozes)
      if (!config.vozElevenlabs && vozes[0]) aoMudar({ vozElevenlabs: vozes[0].id })
    } catch (e) {
      setErro(e.message)
    }
  }

  async function ouvirTeste() {
    setTestando(true)
    setAvisoTeste(null)
    const aviso = await falarComFallback(FRASE_TESTE, config)
    setAvisoTeste(aviso)
    setTestando(false)
  }

  const kokoroOk = status?.kokoro?.ok
  const elevenOk = status?.elevenlabs?.conectado

  return (
    <div className="grade-voz">
      <article className="card">
        <h2 className="titulo-card">Motor de voz</h2>
        <div className="motores" role="radiogroup" aria-label="Motor de voz">
          {MOTORES.map((m) => {
            const selecionado = config.motor === m.id
            return (
              <label key={m.id} className={selecionado ? 'motor selecionado' : 'motor'}>
                <input
                  type="radio"
                  name="motor-voz"
                  value={m.id}
                  checked={selecionado}
                  onChange={() => aoMudar({ motor: m.id })}
                />
                <span>
                  <strong>{m.nome}</strong>
                  <small>{m.descricao}</small>
                </span>
              </label>
            )
          })}
        </div>
      </article>

      <article className="card">
        <h2 className="titulo-card">Voz</h2>

        {config.motor === 'navegador' && (
          <label className="campo">
            <span>Voz do navegador</span>
            <select value={config.vozNavegador} onChange={(e) => aoMudar({ vozNavegador: e.target.value })}>
              <option value="">Padrão em português</option>
              {vozesNavegador.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            {vozesNavegador.length === 0 && <small className="ajuda">Nenhuma voz em português encontrada neste sistema.</small>}
          </label>
        )}

        {config.motor === 'elevenlabs' && (
          <div className="campo">
            <button type="button" className="btn-pequeno" onClick={carregarElevenlabs}>
              {vozesElevenlabs.length ? 'Atualizar vozes' : 'Carregar minhas vozes'}
            </button>
            {vozesElevenlabs.length > 0 && (
              <label className="campo">
                <span>Voz da ElevenLabs</span>
                <select value={config.vozElevenlabs} onChange={(e) => aoMudar({ vozElevenlabs: e.target.value })}>
                  {vozesElevenlabs.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nome}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}

        {config.motor === 'kokoro' && (
          <label className="campo">
            <span>Voz do Kokoro</span>
            <select value={config.vozKokoro} onChange={(e) => aoMudar({ vozKokoro: e.target.value })}>
              {vozesKokoro.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nome}
                </option>
              ))}
            </select>
            <small className="ajuda">
              Na primeira fala o modelo é carregado, então pode demorar alguns segundos.
            </small>
          </label>
        )}

        {erro && <p className="aviso-erro" role="alert">{erro}</p>}

        <div className="teste-voz">
          <button type="button" className="btn-principal" onClick={ouvirTeste} disabled={testando}>
            {testando ? 'Tocando...' : 'Ouvir teste'}
          </button>
          {avisoTeste && (
            <p className="aviso-erro" role="alert">
              Não consegui usar esse motor: {avisoTeste}. Falei com a voz do navegador.
            </p>
          )}
        </div>
      </article>

      <article className="card">
        <h2 className="titulo-card">Situação</h2>
        <ul className="lista-situacao">
          <li>
            <span>Ponte local e Claude Code</span>
            <span className={status?.ok && status?.claude?.ok ? 'pilula pilula-quente' : 'pilula pilula-frio'}>
              {!status ? 'Verificando...' : status.ok && status.claude?.ok ? 'Pronta' : 'Indisponível'}
            </span>
          </li>
          <li>
            <span>ElevenLabs</span>
            <span className={elevenOk ? 'pilula pilula-quente' : 'pilula pilula-frio'}>
              {elevenOk ? 'Conectada' : 'Sem chave'}
            </span>
          </li>
          <li>
            <span>Kokoro</span>
            <span className={kokoroOk ? 'pilula pilula-quente' : 'pilula pilula-frio'}>
              {kokoroOk ? 'Instalado' : 'Não instalado'}
            </span>
          </li>
        </ul>
        {status && !kokoroOk && config.motor === 'kokoro' && (
          <p className="ajuda">{status.kokoro?.detalhe}</p>
        )}
      </article>
    </div>
  )
}

