import { useEffect, useState } from 'react'

const RAIO = 120
const CIRCUNFERENCIA = 2 * Math.PI * RAIO

function Ticks() {
  return Array.from({ length: 60 }, (_, i) => {
    const maior = i % 5 === 0
    return (
      <line
        key={i}
        x1="150"
        y1={maior ? 22 : 26}
        x2="150"
        y2="32"
        transform={`rotate(${i * 6} 150 150)`}
        className={maior ? 'tick tick-maior' : 'tick'}
      />
    )
  })
}

export default function EnergyRing({ valor = 72 }) {
  // Começa em 0 e sobe até o valor real, para o arco "carregar" ao entrar na tela.
  const [mostrado, setMostrado] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMostrado(valor))
    return () => cancelAnimationFrame(frame)
  }, [valor])

  const offset = CIRCUNFERENCIA * (1 - mostrado / 100)

  return (
    <div className="ring">
      <div className="ring-halo" aria-hidden="true" />
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <g className="ring-ticks">
          <Ticks />
        </g>
        <circle className="ring-trilha" cx="150" cy="150" r={RAIO} />
        <circle
          className="ring-arco"
          cx="150"
          cy="150"
          r={RAIO}
          strokeDasharray={CIRCUNFERENCIA}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div
        className="ring-nucleo"
        role="meter"
        aria-label="Energia do sistema"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valor}
      >
        <span className="ring-valor">
          {valor}
          <small>%</small>
        </span>
        <span className="ring-legenda">Energia do núcleo</span>
      </div>
    </div>
  )
}
