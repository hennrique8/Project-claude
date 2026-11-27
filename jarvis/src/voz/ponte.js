// Cliente da ponte local (npm run boot). Não guarda nada: só envia pedidos e recebe respostas.

export const URL_PONTE = 'http://127.0.0.1:5181'

async function pedir(caminho, opcoes) {
  let resposta
  try {
    resposta = await fetch(URL_PONTE + caminho, opcoes)
  } catch {
    throw new Error('A ponte local está desligada. Rode npm run boot.')
  }
  if (!resposta.ok) {
    let erro = `Erro ${resposta.status}`
    try {
      erro = (await resposta.json()).erro || erro
    } catch {
      // Resposta sem JSON: fica com o código de status.
    }
    throw new Error(erro)
  }
  return resposta
}

const enviarJson = (corpo) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(corpo),
})

export async function conversar(texto, historico) {
  const resposta = await pedir('/api/conversar', enviarJson({ texto, historico }))
  return (await resposta.json()).resposta
}

export async function audioDoMotor(motor, texto, voz) {
  const resposta = await pedir(`/api/voz/${motor}`, enviarJson({ texto, voz }))
  return URL.createObjectURL(await resposta.blob())
}

export async function listarVozes(motor) {
  const resposta = await pedir(`/api/voz/${motor}/vozes`)
  return (await resposta.json()).vozes
}

export async function statusPonte() {
  try {
    const resposta = await pedir('/api/ponte/status')
    return await resposta.json()
  } catch (erro) {
    return { ok: false, erro: erro.message }
  }
}
