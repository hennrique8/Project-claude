import { useEffect, useState } from 'react'
import { SERVICOS } from '../data/servicos.js'

export default function Conexoes() {
  const [status, setStatus] = useState(null)
  const [erroGeral, setErroGeral] = useState(null)

  useEffect(() => {
    let cancelado = false
    fetch('/api/conexoes')
      .then((r) => r.json())
      .then((dados) => {
        if (!cancelado && dados.ok) setStatus(dados)
      })
      .catch(() => {
        if (!cancelado) setErroGeral('Servidor local indisponível. Rode npm run boot no computador do Jarvis.')
      })
    return () => {
      cancelado = true
    }
  }, [])

  return (
    <div className="grade-conexoes">
      <p className="ajuda">
        As chaves ficam em {status?.pasta ?? '~/.jarvis'}/chaves.json, no computador que roda o Jarvis.
        Não são guardadas no navegador nem no git. A tela só mostra se cada serviço está conectado.
      </p>
      {erroGeral && <p className="aviso-erro" role="alert">{erroGeral}</p>}

      {SERVICOS.map((servico) => (
        <CardConexao
          key={servico.id}
          servico={servico}
          carregado={status !== null}
          conectado={status?.servicos.find((s) => s.id === servico.id)?.conectado ?? false}
          aoAtualizar={setStatus}
        />
      ))}
    </div>
  )
}

function CardConexao({ servico, carregado, conectado, aoAtualizar }) {
  const [chave, setChave] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState(null)

  async function enviar(acao) {
    setOcupado(true)
    setErro(null)
    try {
      const resposta = await fetch('/api/conexoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ servico: servico.id, acao, chave: acao === 'salvar' ? chave : undefined }),
      })
      const dados = await resposta.json()
      if (!dados.ok) throw new Error(dados.erro)
      aoAtualizar(dados)
      setChave('')
    } catch (e) {
      setErro(e.message)
    } finally {
      setOcupado(false)
    }
  }

  function salvar(evento) {
    evento.preventDefault()
    if (chave.trim()) enviar('salvar')
  }

  const rotulo = !carregado ? 'Verificando...' : conectado ? 'Conectado' : 'Não conectado'
  const classe = conectado ? 'pilula pilula-quente' : 'pilula pilula-frio'

  return (
    <article className="card conexao">
      <header className="cabecalho-card">
        <h2 className="titulo-card">{servico.nome}</h2>
        <span className={classe}>{rotulo}</span>
      </header>

      <p className="secundario">{servico.resumo}</p>

      <ol className="passos">
        {servico.passos.map((passo) => (
          <li key={passo}>{passo}</li>
        ))}
      </ol>

      {servico.link && (
        <a href={servico.link} target="_blank" rel="noopener noreferrer" className="link-externo">
          Abrir o site
        </a>
      )}

      <form className="form-chave" onSubmit={salvar} autoComplete="off">
        <label className="campo">
          <span>{conectado ? 'Trocar chave' : 'Chave'}</span>
          <input
            type="password"
            name={`chave-${servico.id}`}
            autoComplete="new-password"
            spellCheck={false}
            placeholder={servico.placeholder}
            value={chave}
            onChange={(e) => setChave(e.target.value)}
            disabled={!carregado || ocupado}
          />
        </label>
        <div className="acoes-conexao">
          <button type="submit" className="btn-pequeno" disabled={!carregado || ocupado || !chave.trim()}>
            {ocupado ? 'Salvando...' : 'Salvar chave'}
          </button>
          {conectado && (
            <button type="button" className="btn-pequeno" disabled={ocupado} onClick={() => enviar('remover')}>
              Remover
            </button>
          )}
        </div>
      </form>

      {erro && <p className="aviso-erro" role="alert">{erro}</p>}
    </article>
  )
}
