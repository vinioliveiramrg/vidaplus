// =====================================================================
// TESTE | Percorre os 12 casos de uso pela API (servidor precisa estar rodando)
// Uso: npm run db:setup  e depois  npm run test:api
// =====================================================================
const URL = `http://localhost:${process.env.PORT || 3001}/api`
let falhas = 0

async function chamar(metodo, caminho, corpo, token) {
  const resp = await fetch(URL + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  })
  return { status: resp.status, dados: await resp.json() }
}
function confere(nome, condicao, extra = '') {
  console.log(`${condicao ? '✔' : '✘'} ${nome}${extra ? ' — ' + extra : ''}`)
  if (!condicao) falhas++
}
const amanha = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)

// UC01
let r = await chamar('POST', '/auth/login', { email: 'lucas@vidaplus.com', senha: '123456', papel: 'DOADOR' })
confere('UC01 login do doador', r.status === 200 && r.dados.token && !r.dados.usuario.senhaHash)
const tLucas = r.dados.token
r = await chamar('POST', '/auth/login', { email: 'lucas@vidaplus.com', senha: '123456', papel: 'HEMOCENTRO' })
confere('UC01 A3 tipo de acesso errado', r.status === 400)
r = await chamar('POST', '/auth/login', { email: 'lucas@vidaplus.com', senha: 'errada', papel: 'DOADOR' })
confere('UC01 senha errada', r.status === 400)
r = await chamar('POST', '/auth/cadastro', { papel: 'DOADOR', nome: 'Teste API', email: 'lucas@vidaplus.com', senha: '123', confirmarSenha: '1' })
confere('UC01 A1/A2 cadastro inválido', r.status === 400, r.dados.erros?.length + ' erros')
const email = `novo${Date.now()}@vidaplus.com`
r = await chamar('POST', '/auth/cadastro', { papel: 'DOADOR', nome: 'Novo Doador', email, senha: '123456', confirmarSenha: '123456', municipioId: 'mao', sexo: 'FEMININO', tipoSanguineo: 'O+' })
confere('UC01 cadastro válido (senha com bcrypt)', r.status === 201 && r.dados.token)
const tNovo = r.dados.token
r = await chamar('PUT', '/usuarios/eu', { municipioId: 'pin' }, tNovo)
confere('UC01 editar perfil', r.status === 200 && r.dados.usuario.municipioId === 'pin')
r = await chamar('GET', '/diario', null)
confere('RBAC: diário sem login', r.status === 401)

// UC02, UC03
r = await chamar('POST', '/triagem', { idade: 24, peso: 70, tatuagem: 'seguro' })
confere('UC02 triagem', r.dados.status === 'Inapto Temporariamente' && r.dados.impedimentos.length === 1)
r = await chamar('GET', '/compatibilidade/O-')
confere('UC03 compatibilidade O-', r.dados.doaPara.length === 8 && r.dados.recebeDe.join() === 'O-')

// UC04
r = await chamar('GET', '/campanhas')
const total = r.dados.length
confere('UC04 feed (só ATIVAS)', total > 0 && r.dados.every((i) => i.campanha.status === 'ATIVA'), `${total} campanhas`)
r = await chamar('GET', '/campanhas?compativelCom=AB%2B')
confere('UC04 filtro compatíveis (AB+ só doa p/ AB+)', r.dados.every((i) => i.campanha.tipoSanguineo === 'AB+'))
r = await chamar('GET', '/campanhas/c-4')
confere('UC10 A3 expiração automática', r.dados.campanha.status === 'EXPIRADA')

// UC05 + UC08
r = await chamar('POST', '/auth/login', { email: 'mariana@vidaplus.com', senha: '123456', papel: 'DOADOR' })
const tMariana = r.dados.token
const antes = (await chamar('GET', '/notificacoes/nao-lidas', null, tLucas)).dados.total
r = await chamar('POST', '/campanhas', { titulo: 'Teste API', paciente: 'X', hospital: 'Hospital Y', municipioId: 'mao', tipoSanguineo: 'A-', quantidadeBolsas: 2, urgencia: 'ALTA', dataLimite: amanha, descricao: 'teste' }, tMariana)
confere('UC05 publicar campanha', r.status === 201 && r.dados.campanha.origem === 'COMUNITARIA')
const idCampanha = r.dados.campanha.id
const depois = (await chamar('GET', '/notificacoes/nao-lidas', null, tLucas)).dados.total
confere('UC08 notificação para doador compatível (Lucas O-)', depois === antes + 1, `${antes} → ${depois}`)
r = await chamar('POST', '/campanhas', { titulo: '', quantidadeBolsas: 0 }, tMariana)
confere('UC05 A1 validação', r.status === 400)
const notifs = (await chamar('GET', '/notificacoes', null, tLucas)).dados
r = await chamar('PATCH', `/notificacoes/${notifs[0].id}/lida`, null, tLucas)
confere('UC08 marcar como lida', r.status === 200 && r.dados.notificacao.lida)

// UC10
r = await chamar('PATCH', `/campanhas/${idCampanha}/encerrar`, null, tLucas)
confere('UC10 A1 sem permissão', r.status === 400)
r = await chamar('PATCH', `/campanhas/${idCampanha}/encerrar`, null, tMariana)
confere('UC10 encerrar (autor)', r.status === 200 && r.dados.campanha.status === 'ENCERRADA')

// UC06
r = await chamar('GET', '/hemocentros?lat=-3.10&lng=-60.02')
confere('UC06 hemocentros por distância', r.dados[0].hemocentro.id === 'h-central' && r.dados[0].distancia < 2 && !r.dados[0].hemocentro.senhaHash)

// UC07 + UC11
r = await chamar('POST', '/diario', { data: '2099-01-01' }, tLucas)
confere('UC07 A1 data futura', r.status === 400)
r = await chamar('POST', '/agendamentos', { hemocentroId: 'h-central', data: amanha, horario: '10:00' }, tLucas)
confere('UC11 agendar', r.status === 201 && r.dados.agendamento.status === 'AGENDADO')
const idAg = r.dados.agendamento.id
r = await chamar('POST', '/auth/login', { email: 'central@hemocentro.com', senha: '123456', papel: 'HEMOCENTRO' })
const tGestor = r.dados.token
r = await chamar('GET', '/agendamentos/hemocentro', null, tGestor)
confere('UC11 gestor vê o agendamento', r.dados.some((a) => a.agendamento.id === idAg))
r = await chamar('PATCH', `/agendamentos/${idAg}/confirmar`, null, tGestor)
confere('UC11 confirmar comparecimento', r.dados.agendamento?.status === 'REALIZADO')
r = await chamar('GET', '/diario', null, tLucas)
confere('UC07 cronômetro reiniciado (60 dias)', r.dados.cronometro.diasRestantes >= 59, `${r.dados.cronometro.diasRestantes} dias`)
r = await chamar('GET', '/agendamentos/hemocentro', null, tLucas)
confere('RBAC: doador não acessa área do gestor', r.status === 403)

// UC09, UC12
r = await chamar('GET', '/faq?termo=tatuagem')
confere('UC09 busca no FAQ', Object.values(r.dados).flat().length === 1)
r = await chamar('GET', '/impacto/indicadores')
confere('UC12 indicadores', r.dados.vidas === r.dados.doacoes * 4 && r.dados.doadores > 0)

console.log(falhas ? `\n${falhas} teste(s) falharam` : '\nTodos os testes passaram.')
process.exitCode = falhas ? 1 : 0
