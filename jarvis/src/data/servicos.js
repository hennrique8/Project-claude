// Serviços que o Jarvis pode conectar. As chaves ficam em ~/.jarvis, nunca no navegador nem no git.

export const SERVICOS = [
  {
    id: 'meu-crm',
    nome: 'Meu CRM',
    resumo: 'Leads, negócios e reuniões que alimentam o Painel.',
    passos: [
      'Entre no seu CRM e abra as configurações da conta.',
      'Procure a seção de API, Integrações ou Chaves de acesso.',
      'Gere uma chave nova e cole aqui.',
    ],
    link: null,
    placeholder: 'Cole a chave de API do seu CRM',
  },
  {
    id: 'instagram',
    nome: 'Instagram',
    resumo: 'Seguidores da sua conta profissional.',
    passos: [
      'Crie um app em developers.facebook.com.',
      'Adicione o produto Instagram (Graph API) e vincule a sua conta profissional.',
      'Gere um token de acesso de longa duração e cole aqui.',
    ],
    link: 'https://developers.facebook.com/apps/',
    placeholder: 'Cole o token de acesso do Instagram',
  },
  {
    id: 'youtube',
    nome: 'YouTube',
    resumo: 'Inscritos do seu canal.',
    passos: [
      'Abra o Google Cloud Console e escolha ou crie um projeto.',
      'Ative a YouTube Data API v3 em APIs e serviços.',
      'Em Credenciais, crie uma chave de API e cole aqui.',
    ],
    link: 'https://console.cloud.google.com/apis/credentials',
    placeholder: 'Cole a chave de API do YouTube',
  },
  {
    id: 'elevenlabs',
    nome: 'ElevenLabs',
    resumo: 'Voz do Jarvis nas respostas faladas.',
    passos: [
      'Entre em elevenlabs.io e abra as configurações do seu perfil.',
      'Na seção API Keys, crie uma chave nova.',
      'Copie a chave e cole aqui. Ela aparece só uma vez.',
    ],
    link: 'https://elevenlabs.io/app/settings/api-keys',
    placeholder: 'Cole a chave de API da ElevenLabs',
  },
]

export const IDS_SERVICOS = SERVICOS.map((s) => s.id)
