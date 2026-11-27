import EnergyRing from '../components/EnergyRing.jsx'

const INDICADORES = [
  { rotulo: 'Latência', valor: '12', unidade: 'ms' },
  { rotulo: 'Tarefas abertas', valor: '7', unidade: '' },
  { rotulo: 'Alertas', valor: '1', unidade: '', alerta: true },
]

export default function Inicio() {
  return (
    <section className="pagina pagina-inicio" aria-labelledby="titulo-inicio">
      <header className="cabecalho">
        <p className="eyebrow">Visão geral</p>
        <h1 id="titulo-inicio">Bom te ver de novo</h1>
      </header>

      <div className="inicio-palco">
        <EnergyRing valor={72} />

        <ul className="indicadores">
          {INDICADORES.map((i) => (
            <li key={i.rotulo} className={i.alerta ? 'indicador alerta' : 'indicador'}>
              <span className="indicador-rotulo">{i.rotulo}</span>
              <span className="indicador-valor">
                {i.valor}
                {i.unidade && <small>{i.unidade}</small>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
