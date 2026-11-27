// Servidores MCP e skills que o Jarvis pode usar.
// Cada servidor começa ativo e só com leitura. "podeAlterar" libera criar ou editar dados.
// Cada skill começa ativa.

export const SERVIDORES_MCP = [
  { id: 'gmail', nome: 'Gmail', descricao: 'E-mails, rascunhos e marcadores' },
  { id: 'google-calendar', nome: 'Google Calendar', descricao: 'Agenda, eventos e disponibilidade' },
  { id: 'google-drive', nome: 'Google Drive', descricao: 'Arquivos e permissões de compartilhamento' },
  { id: 'github', nome: 'GitHub', descricao: 'Repositórios, issues e pull requests' },
  { id: 'figma', nome: 'Figma', descricao: 'Arquivos de design e componentes' },
  { id: 'firecrawl', nome: 'Firecrawl', descricao: 'Busca na web e leitura de páginas' },
  { id: 'fireflies', nome: 'Fireflies', descricao: 'Transcrições e resumos de reuniões' },
  { id: 'atlassian', nome: 'Atlassian', descricao: 'Jira e Confluence' },
  { id: 'miro', nome: 'Miro', descricao: 'Quadros e comentários' },
  { id: 'claude-artifacts', nome: 'Claude Artifacts', descricao: 'Páginas publicadas e arquivos' },
]

export const SKILLS = [
  { id: 'brainstorming', nome: 'Brainstorming', descricao: 'Explorar ideias antes de construir' },
  { id: 'writing-plans', nome: 'Escrita de planos', descricao: 'Transformar requisitos em passos de execução' },
  { id: 'test-driven-development', nome: 'Desenvolvimento guiado por testes', descricao: 'Escrever o teste antes do código' },
  { id: 'systematic-debugging', nome: 'Depuração sistemática', descricao: 'Investigar causa antes de corrigir' },
  { id: 'frontend-design', nome: 'Design de frontend', descricao: 'Interfaces com identidade visual própria' },
  { id: 'code-review', nome: 'Revisão de código', descricao: 'Checar mudanças contra bugs e regras do projeto' },
  { id: 'simplify', nome: 'Simplificar código', descricao: 'Reduzir duplicação e complexidade' },
  { id: 'docx', nome: 'Documentos Word', descricao: 'Criar e editar arquivos .docx' },
  { id: 'pdf', nome: 'PDF', descricao: 'Ler, preencher e gerar PDFs' },
  { id: 'xlsx', nome: 'Planilhas', descricao: 'Criar e editar arquivos .xlsx' },
  { id: 'pptx', nome: 'Apresentações', descricao: 'Criar e editar arquivos .pptx' },
]

export const ACESSO_PADRAO = {
  mcp: Object.fromEntries(
    SERVIDORES_MCP.map((s) => [s.id, { ativo: true, podeAlterar: false }]),
  ),
  skills: Object.fromEntries(SKILLS.map((s) => [s.id, { ativa: true }])),
}
