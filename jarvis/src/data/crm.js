// Dados de exemplo do CRM. Trocar por uma fonte real quando houver integração.

export const ETAPAS = ['Contato inicial', 'Qualificação', 'Proposta', 'Negociação', 'Fechado']

export const NEGOCIOS = [
  { nome: 'Helena Duarte', empresa: 'Atlas Logística', etapa: 'Proposta', valor: 48000, status: 'quente' },
  { nome: 'Bruno Carvalho', empresa: 'Norte Saúde', etapa: 'Negociação', valor: 126000, status: 'quente' },
  { nome: 'Camila Ferraz', empresa: 'Veloz Motors', etapa: 'Qualificação', valor: 22500, status: 'morno' },
  { nome: 'Rafael Lima', empresa: 'Build & Co', etapa: 'Contato inicial', valor: 9800, status: 'frio' },
  { nome: 'Juliana Prado', empresa: 'Aurora Educação', etapa: 'Fechado', valor: 73000, status: 'ganho' },
  { nome: 'Marcos Teles', empresa: 'Pina Foods', etapa: 'Negociação', valor: 64000, status: 'morno' },
  { nome: 'Ana Beatriz', empresa: 'Lumen Arquitetura', etapa: 'Proposta', valor: 31000, status: 'quente' },
  { nome: 'Diego Nunes', empresa: 'Krios Energia', etapa: 'Qualificação', valor: 88000, status: 'morno' },
  { nome: 'Paula Mendes', empresa: 'Vértice Consultoria', etapa: 'Contato inicial', valor: 14500, status: 'frio' },
  { nome: 'Renan Souza', empresa: 'Tarso Logística', etapa: 'Fechado', valor: 52000, status: 'ganho' },
]

// Leads que entraram nos últimos 7 dias.
export const LEADS_NOVOS = [
  { nome: 'Sofia Ribeiro', origem: 'Indicação' },
  { nome: 'Lucas Andrade', origem: 'Site' },
  { nome: 'Beatriz Coelho', origem: 'Site' },
  { nome: 'Gustavo Pires', origem: 'Outbound' },
  { nome: 'Mariana Lopes', origem: 'Indicação' },
  { nome: 'Thiago Matos', origem: 'Parcerias' },
  { nome: 'Carolina Dias', origem: 'Site' },
  { nome: 'Felipe Araújo', origem: 'Outbound' },
  { nome: 'Isabela Freitas', origem: 'Indicação' },
]

export const REUNIOES = [
  { nome: 'Helena Duarte', empresa: 'Atlas Logística', quando: 'Hoje, 14:00' },
  { nome: 'Diego Nunes', empresa: 'Krios Energia', quando: 'Hoje, 16:30' },
  { nome: 'Sofia Ribeiro', empresa: 'Sofia Ribeiro Consultoria', quando: 'Amanhã, 09:00' },
  { nome: 'Lucas Andrade', empresa: 'Andrade & Filhos', quando: 'Amanhã, 11:00' },
  { nome: 'Paula Mendes', empresa: 'Vértice Consultoria', quando: 'Sexta, 10:30' },
]
