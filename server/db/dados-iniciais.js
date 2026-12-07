// =====================================================================
// BANCO | Dados de demonstração (usados por db/setup.js)
// Dados de demonstração carregados na primeira execução.
// Logins de teste (senha de todos: 123456):
//   Doador  -> lucas@vidaplus.com (O-, Manaus)   mariana@vidaplus.com (A-, Manaus)
//   Gestor  -> central@hemocentro.com (Hemocentro Central de Manaus)
// =====================================================================

import { dataISO } from '../src/model/datas.js'

const dia = (deslocamento) => {
  const d = new Date()
  d.setDate(d.getDate() + deslocamento)
  return dataISO(d)
}

// ---------- dados extras de demonstração (outras capitais) ----------
const HEMOCENTROS_BR = [
  ['h-sp', 'Hemocentro de São Paulo', 'sp', 'Av. Dr. Enéas de Carvalho Aguiar, 155 - Cerqueira César', -23.5573, -46.6696, 'Seg a Sex, 07h às 18h · Sáb 07h às 13h'],
  ['h-rj', 'Hemocentro do Rio de Janeiro', 'rj', 'Rua Frei Caneca, 8 - Centro', -22.9083, -43.1889, 'Seg a Sex, 07h às 18h · Sáb 07h às 14h'],
  ['h-bh', 'Hemocentro de Belo Horizonte', 'bh', 'Alameda Ezequiel Dias, 321 - Santa Efigênia', -19.9245, -43.9283, 'Seg a Sex, 07h às 17h'],
  ['h-ssa', 'Hemocentro da Bahia', 'ssa', 'Av. Vasco da Gama, s/n - Rio Vermelho', -12.9934, -38.4896, 'Seg a Sex, 07h às 17h'],
  ['h-rec', 'Hemocentro de Pernambuco', 'rec', 'Rua Joaquim Nabuco, 171 - Graças', -8.0476, -34.8990, 'Seg a Sex, 07h às 18h'],
  ['h-bsb', 'Hemocentro de Brasília', 'bsb', 'SMHN Quadra 3, Conjunto A - Asa Norte', -15.7801, -47.8925, 'Seg a Sáb, 07h às 18h'],
  ['h-cwb', 'Hemocentro do Paraná', 'cwb', 'Travessa João Prosdócimo, 145 - Alto da XV', -25.4284, -49.2524, 'Seg a Sex, 07h30 às 15h'],
].map(([id, nome, municipioId, endereco, latitude, longitude, horarioFuncionamento], i) => ({
  id, papel: 'HEMOCENTRO', nome, email: `${id.slice(2)}@hemocentro.com`, senha: '123456', municipioId,
  cnpj: `${String(55 + i).repeat(2)}.${String(555 + i)}.555/0001-${String(10 + i)}`, endereco, latitude, longitude, horarioFuncionamento,
}))

const NOMES = ['Ana Lima', 'Bruno Rocha', 'Carla Dias', 'Diego Martins', 'Elisa Gomes', 'Felipe Nunes', 'Gabriela Reis', 'Henrique Melo',
  'Isabela Pinto', 'João Batista', 'Karen Duarte', 'Leonardo Faria', 'Marina Cruz', 'Nicolas Prado', 'Olívia Ramos', 'Paulo Vieira',
  'Queila Barros', 'Rafael Lopes', 'Sabrina Teles', 'Tiago Moura', 'Úrsula Neves', 'Vitor Campos', 'Wesley Souza', 'Yasmin Araújo']
// distribuição aproximada dos tipos sanguíneos no Brasil
const TIPOS_DIST = ['O+', 'O+', 'O+', 'A+', 'A+', 'A+', 'B+', 'O-', 'AB+', 'A-', 'B-', 'O+']
const CIDADES_DOADORES = ['mao', 'sp', 'rj', 'bh', 'ssa', 'rec', 'bsb', 'cwb', 'sp', 'mao', 'rj', 'sp']
const DOADORES_GERADOS = NOMES.map((nome, i) => ({
  id: `u-g${String(i + 1).padStart(2, '0')}`, papel: 'DOADOR', nome,
  email: `doador${String(i + 1).padStart(2, '0')}@vidaplus.com`, senha: '123456',
  municipioId: CIDADES_DOADORES[i % CIDADES_DOADORES.length],
  sexo: i % 2 ? 'FEMININO' : 'MASCULINO', tipoSanguineo: TIPOS_DIST[i % TIPOS_DIST.length],
}))

const HEMO_POR_CIDADE = { mao: 'h-central', sp: 'h-sp', rj: 'h-rj', bh: 'h-bh', ssa: 'h-ssa', rec: 'h-rec', bsb: 'h-bsb', cwb: 'h-cwb' }
const DOACOES_GERADAS = []
DOADORES_GERADOS.forEach((d, i) => {
  const quantas = 1 + ((i * 7) % 4) // 1 a 4 doações por doador
  for (let k = 0; k < quantas; k++) {
    DOACOES_GERADAS.push({ id: `d-g${i}-${k}`, doadorId: d.id, data: dia(-(20 + k * 100 + ((i * 13) % 50))), hemocentroId: HEMO_POR_CIDADE[d.municipioId] })
  }
})

export const dadosIniciais = {
  municipios: [
    { id: 'mao', nome: 'Manaus', uf: 'AM' },
    { id: 'pin', nome: 'Parintins', uf: 'AM' },
    { id: 'ita', nome: 'Itacoatiara', uf: 'AM' },
    { id: 'mpu', nome: 'Manacapuru', uf: 'AM' },
    { id: 'sp', nome: 'São Paulo', uf: 'SP' },
    { id: 'rj', nome: 'Rio de Janeiro', uf: 'RJ' },
    { id: 'bh', nome: 'Belo Horizonte', uf: 'MG' },
    { id: 'ssa', nome: 'Salvador', uf: 'BA' },
    { id: 'rec', nome: 'Recife', uf: 'PE' },
    { id: 'bsb', nome: 'Brasília', uf: 'DF' },
    { id: 'cwb', nome: 'Curitiba', uf: 'PR' },
  ],

  usuarios: [
    { id: 'u-lucas', papel: 'DOADOR', nome: 'Lucas Andrade', email: 'lucas@vidaplus.com', senha: '123456', municipioId: 'mao', sexo: 'MASCULINO', tipoSanguineo: 'O-' },
    { id: 'u-mariana', papel: 'DOADOR', nome: 'Mariana Souza', email: 'mariana@vidaplus.com', senha: '123456', municipioId: 'mao', sexo: 'FEMININO', tipoSanguineo: 'A-' },
    { id: 'u-pedro', papel: 'DOADOR', nome: 'Pedro Lima', email: 'pedro@vidaplus.com', senha: '123456', municipioId: 'mao', sexo: 'MASCULINO', tipoSanguineo: 'A+' },
    { id: 'u-ana', papel: 'DOADOR', nome: 'Ana Castro', email: 'ana@vidaplus.com', senha: '123456', municipioId: 'pin', sexo: 'FEMININO', tipoSanguineo: 'B+' },
    { id: 'h-central', papel: 'HEMOCENTRO', nome: 'Hemocentro Central de Manaus', email: 'central@hemocentro.com', senha: '123456', municipioId: 'mao', cnpj: '11.111.111/0001-11', endereco: 'Av. Constantino Nery, 4397 - Chapada', latitude: -3.0956, longitude: -60.0243, horarioFuncionamento: 'Seg a Sáb, 07h às 18h' },
    { id: 'h-leste', papel: 'HEMOCENTRO', nome: 'Posto de Coleta Zona Leste', email: 'zonaleste@hemocentro.com', senha: '123456', municipioId: 'mao', cnpj: '22.222.222/0001-22', endereco: 'Av. Autaz Mirim, 1200 - Tancredo Neves', latitude: -3.0490, longitude: -59.9500, horarioFuncionamento: 'Seg a Sex, 08h às 17h' },
    { id: 'h-norte', papel: 'HEMOCENTRO', nome: 'Posto de Coleta Zona Norte', email: 'zonanorte@hemocentro.com', senha: '123456', municipioId: 'mao', cnpj: '33.333.333/0001-33', endereco: 'Av. Noel Nutels, 650 - Cidade Nova', latitude: -3.0300, longitude: -59.9900, horarioFuncionamento: 'Seg a Sex, 07h às 13h' },
    { id: 'h-parintins', papel: 'HEMOCENTRO', nome: 'Hemonúcleo de Parintins', email: 'parintins@hemocentro.com', senha: '123456', municipioId: 'pin', cnpj: '44.444.444/0001-44', endereco: 'Rua Gomes de Castro, 100 - Centro', latitude: -2.6280, longitude: -56.7360, horarioFuncionamento: 'Seg a Sex, 07h às 12h' },
    ...HEMOCENTROS_BR,
    ...DOADORES_GERADOS,
  ],

  campanhas: [
    { id: 'c-1', titulo: 'Estoque crítico de O-', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro Central de Manaus', municipioId: 'mao', tipoSanguineo: 'O-', quantidadeBolsas: 30, urgencia: 'CRITICA', descricao: 'Nosso estoque de O- está abaixo de 2 dias. Doe hoje!', dataLimite: dia(10), autorId: 'h-central', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-1) + 'T09:00:00.000Z' },
    { id: 'c-2', titulo: 'Sangue A- para o Sr. José', paciente: 'José Ferreira', hospital: 'Hospital 28 de Agosto', municipioId: 'mao', tipoSanguineo: 'A-', quantidadeBolsas: 4, urgencia: 'ALTA', descricao: 'Meu pai vai passar por cirurgia e precisa de 4 bolsas de A-. Qualquer ajuda é bem-vinda.', dataLimite: dia(5), autorId: 'u-pedro', origem: 'COMUNITARIA', status: 'ATIVA', criadaEm: dia(-2) + 'T14:30:00.000Z' },
    { id: 'c-3', titulo: 'Doação para a Maria Clara', paciente: 'Maria Clara Reis', hospital: 'Hospital Regional de Parintins', municipioId: 'pin', tipoSanguineo: 'B+', quantidadeBolsas: 2, urgencia: 'NORMAL', descricao: 'Tratamento contínuo, precisamos de doadores B+ ou compatíveis.', dataLimite: dia(20), autorId: 'u-ana', origem: 'COMUNITARIA', status: 'ATIVA', criadaEm: dia(-3) + 'T10:00:00.000Z' },
    { id: 'c-5', titulo: 'Campanha urgente por O- no hospital central', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro de São Paulo', municipioId: 'sp', tipoSanguineo: 'O-', quantidadeBolsas: 40, urgencia: 'CRITICA', descricao: 'Estoque de O- em nível crítico na capital paulista.', dataLimite: dia(7), autorId: 'h-sp', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-1) + 'T11:00:00.000Z' },
    { id: 'c-6', titulo: 'Doação de A+ para paciente oncológico', paciente: 'Renata Alves', hospital: 'Hospital do Câncer do Rio', municipioId: 'rj', tipoSanguineo: 'A+', quantidadeBolsas: 6, urgencia: 'ALTA', descricao: 'Paciente em quimioterapia precisa de transfusões semanais.', dataLimite: dia(12), autorId: 'u-g03', origem: 'COMUNITARIA', status: 'ATIVA', criadaEm: dia(-2) + 'T16:00:00.000Z' },
    { id: 'c-7', titulo: 'Mutirão de doação em escola pública', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro de Belo Horizonte', municipioId: 'bh', tipoSanguineo: 'O+', quantidadeBolsas: 50, urgencia: 'NORMAL', descricao: 'Coleta itinerante na escola estadual do bairro. Traga um documento com foto.', dataLimite: dia(15), autorId: 'h-bh', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-4) + 'T09:00:00.000Z' },
    { id: 'c-8', titulo: 'Campanha comunitária por B- para Joaquim Silva', paciente: 'Joaquim Silva', hospital: 'Hospital Geral do Estado', municipioId: 'ssa', tipoSanguineo: 'B-', quantidadeBolsas: 3, urgencia: 'ALTA', descricao: 'Meu avô vai operar o coração e precisa de doadores B- ou O-.', dataLimite: dia(6), autorId: 'u-g05', origem: 'COMUNITARIA', status: 'ATIVA', criadaEm: dia(-1) + 'T19:00:00.000Z' },
    { id: 'c-9', titulo: 'Reposição de estoque AB+', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro de Pernambuco', municipioId: 'rec', tipoSanguineo: 'AB+', quantidadeBolsas: 15, urgencia: 'NORMAL', descricao: 'Ajude a manter o estoque de AB+ abastecido.', dataLimite: dia(18), autorId: 'h-rec', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-5) + 'T08:30:00.000Z' },
    { id: 'c-10', titulo: 'Doação voluntária no Hemocentro de Brasília', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro de Brasília', municipioId: 'bsb', tipoSanguineo: 'A-', quantidadeBolsas: 20, urgencia: 'ALTA', descricao: 'Estoque de A- abaixo do ideal para o fim de ano.', dataLimite: dia(9), autorId: 'h-bsb', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-3) + 'T13:00:00.000Z' },
    { id: 'c-11', titulo: 'Sangue O+ para cirurgia do Pedro', paciente: 'Pedro Henrique Costa', hospital: 'Hospital Pequeno Príncipe', municipioId: 'cwb', tipoSanguineo: 'O+', quantidadeBolsas: 4, urgencia: 'CRITICA', descricao: 'Cirurgia marcada para esta semana. Qualquer doação O+ ou O- ajuda.', dataLimite: dia(4), autorId: 'u-g07', origem: 'COMUNITARIA', status: 'ATIVA', criadaEm: dia(-1) + 'T07:30:00.000Z' },
    { id: 'c-12', titulo: 'Campanha do Dia Mundial do Doador', paciente: 'Campanha institucional de estoque', hospital: 'Hemocentro de São Paulo', municipioId: 'sp', tipoSanguineo: 'B+', quantidadeBolsas: 30, urgencia: 'NORMAL', descricao: 'Campanha encerrada com sucesso: meta de bolsas atingida.', dataLimite: dia(3), autorId: 'h-sp', origem: 'INSTITUCIONAL', status: 'ENCERRADA', criadaEm: dia(-30) + 'T08:00:00.000Z' },
    { id: 'c-4', titulo: 'Reposição de AB+ (antiga)', paciente: 'Campanha institucional de estoque', hospital: 'Posto de Coleta Zona Leste', municipioId: 'mao', tipoSanguineo: 'AB+', quantidadeBolsas: 10, urgencia: 'NORMAL', descricao: 'Campanha com data limite vencida — vira EXPIRADA automaticamente.', dataLimite: dia(-2), autorId: 'h-leste', origem: 'INSTITUCIONAL', status: 'ATIVA', criadaEm: dia(-15) + 'T08:00:00.000Z' },
  ],

  doacoes: [
    { id: 'd-1', doadorId: 'u-lucas', data: dia(-40), hemocentroId: 'h-central' },
    { id: 'd-2', doadorId: 'u-mariana', data: dia(-120), hemocentroId: 'h-central' },
    ...DOACOES_GERADAS,
  ],

  notificacoes: [
    { id: 'n-1', destinatarioId: 'u-lucas', campanhaId: 'c-2', mensagem: 'Nova campanha compatível em Manaus: A- (Hospital 28 de Agosto).', status: 'NAO_LIDA', criadaEm: dia(-2) + 'T14:31:00.000Z' },
  ],

  agendamentos: [],

  faq: [
    { id: 'f-1', categoria: 'Preparo Pré-Doação', pergunta: 'Preciso estar em jejum?', resposta: 'Não. Faça uma refeição leve e evite alimentos gordurosos nas 3 horas anteriores.' },
    { id: 'f-2', categoria: 'Preparo Pré-Doação', pergunta: 'Quais documentos levar?', resposta: 'Um documento oficial com foto (RG, CNH, carteira de trabalho ou passaporte).' },
    { id: 'f-3', categoria: 'Preparo Pré-Doação', pergunta: 'Quantas horas de sono preciso?', resposta: 'Pelo menos 6 horas de sono nas últimas 24 horas.' },
    { id: 'f-4', categoria: 'Cuidados Pós-Doação', pergunta: 'O que fazer logo após doar?', resposta: 'Beba bastante líquido, mantenha o curativo por 4 horas e evite esforço físico no dia.' },
    { id: 'f-5', categoria: 'Cuidados Pós-Doação', pergunta: 'Posso dirigir depois de doar?', resposta: 'Sim, após o lanche oferecido e se estiver se sentindo bem. Motoristas profissionais devem aguardar mais.' },
    { id: 'f-6', categoria: 'Cuidados Pós-Doação', pergunta: 'Quando posso doar de novo?', resposta: 'Homens após 60 dias (até 4 vezes ao ano) e mulheres após 90 dias (até 3 vezes ao ano).' },
    { id: 'f-7', categoria: 'Mitos e Verdades', pergunta: 'Quem tem tatuagem nunca pode doar?', resposta: 'Mito. Em local regularizado, aguarde 7 dias; sem comprovação sanitária, 4 meses.' },
    { id: 'f-8', categoria: 'Mitos e Verdades', pergunta: 'Doar sangue engrossa ou afina o sangue?', resposta: 'Mito. O organismo repõe o volume doado em poucas horas e as células em poucas semanas.' },
    { id: 'f-9', categoria: 'Mitos e Verdades', pergunta: 'Uma doação pode salvar até 4 vidas?', resposta: 'Verdade. O sangue é separado em componentes que atendem pacientes diferentes.' },
  ],
}
