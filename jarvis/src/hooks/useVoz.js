import { useEffect, useRef, useState } from 'react'

function reconhecimentoSuportado() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function falar(texto) {
  if (!('speechSynthesis' in window)) return
  const fala = new SpeechSynthesisUtterance(texto)
  fala.lang = 'pt-BR'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(fala)
}

export function useVoz(aoOuvir) {
  const [ouvindo, setOuvindo] = useState(false)
  const [suportado] = useState(reconhecimentoSuportado)
  const reconhecedor = useRef(null)
  const aoOuvirRef = useRef(aoOuvir)

  useEffect(() => {
    aoOuvirRef.current = aoOuvir
  }, [aoOuvir])

  useEffect(() => () => reconhecedor.current?.abort(), [])

  function alternar() {
    if (ouvindo) {
      reconhecedor.current?.stop()
      return
    }
    const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition
    const r = new Reconhecimento()
    r.lang = 'pt-BR'
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (evento) => aoOuvirRef.current(evento.results[0][0].transcript)
    r.onerror = () => setOuvindo(false)
    r.onend = () => setOuvindo(false)
    reconhecedor.current = r
    setOuvindo(true)
    r.start()
  }

  return { ouvindo, suportado, alternar }
}
