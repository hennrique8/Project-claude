import Switch from './Switch.jsx'
import { SERVIDORES_MCP, SKILLS } from '../data/acesso.js'

export default function Acesso({ acesso, onMudar }) {
  function mudarMcp(id, campo, valor) {
    onMudar((atual) => ({
      ...atual,
      mcp: { ...atual.mcp, [id]: { ...atual.mcp[id], [campo]: valor } },
    }))
  }

  function mudarSkill(id, valor) {
    onMudar((atual) => ({
      ...atual,
      skills: { ...atual.skills, [id]: { ...atual.skills[id], ativa: valor } },
    }))
  }

  return (
    <div className="grade-acesso">
      <article className="card">
        <h2 className="titulo-card">Servidores MCP</h2>
        <p className="ajuda">
          Todos começam em somente leitura. Ligue "Pode alterar" para o Jarvis criar ou editar dados nesse servidor.
        </p>
        <ul className="lista-acesso">
          {SERVIDORES_MCP.map((s) => {
            const config = acesso.mcp[s.id]
            return (
              <li key={s.id} className={config.ativo ? 'linha-acesso' : 'linha-acesso desligado'}>
                <div>
                  <strong>{s.nome}</strong>
                  <small>{s.descricao}</small>
                </div>
                <span className={config.podeAlterar ? 'pilula pilula-ganho' : 'pilula pilula-frio'}>
                  {config.podeAlterar ? 'Leitura e escrita' : 'Somente leitura'}
                </span>
                <div className="controle">
                  <Switch
                    rotulo={`${s.nome}: ativo`}
                    ligado={config.ativo}
                    onChange={(v) => mudarMcp(s.id, 'ativo', v)}
                  />
                  <span>Ativo</span>
                </div>
                <div className="controle">
                  <Switch
                    rotulo={`${s.nome}: pode alterar`}
                    ligado={config.podeAlterar}
                    onChange={(v) => mudarMcp(s.id, 'podeAlterar', v)}
                  />
                  <span>Pode alterar</span>
                </div>
              </li>
            )
          })}
        </ul>
      </article>

      <article className="card">
        <h2 className="titulo-card">Skills</h2>
        <ul className="lista-prefs">
          {SKILLS.map((s) => {
            const config = acesso.skills[s.id]
            return (
              <li key={s.id} className="pref">
                <div>
                  <span>{s.nome}</span>
                  <small>{s.descricao}</small>
                </div>
                <Switch
                  rotulo={`Skill ${s.nome}`}
                  ligado={config.ativa}
                  onChange={(v) => mudarSkill(s.id, v)}
                />
              </li>
            )
          })}
        </ul>
      </article>
    </div>
  )
}
