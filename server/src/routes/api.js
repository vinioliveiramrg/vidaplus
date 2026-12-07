// =====================================================================
// ROTAS REST (@ADR-004) — ligam cada URL ao método do Controller.
// Cada rota corresponde a uma mensagem "Tela -> Controller" dos
// diagramas de sequência; o corpo/parâmetros viram os argumentos.
// =====================================================================
import { Router } from 'express'
import { exigirLogin, loginOpcional, exigirPapel } from '../middleware/autenticacao.js'
import { AuthController } from '../controller/AuthController.js'
import { TriagemController } from '../controller/TriagemController.js'
import { CompatibilidadeController } from '../controller/CompatibilidadeController.js'
import { CampanhaController } from '../controller/CampanhaController.js'
import { NotificacaoController } from '../controller/NotificacaoController.js'
import { HemocentroController } from '../controller/HemocentroController.js'
import { DiarioController } from '../controller/DiarioController.js'
import { AgendamentoController } from '../controller/AgendamentoController.js'
import { FaqController } from '../controller/FaqController.js'
import { ImpactoController } from '../controller/ImpactoController.js'

const r = Router()
const doador = [exigirLogin, exigirPapel('DOADOR')]
const gestor = [exigirLogin, exigirPapel('HEMOCENTRO')]

// resultados { ok:false, erros } viram HTTP 400; o resto, 200/201
const responder = (res, resultado, status = 200) =>
  res.status(resultado && resultado.ok === false ? 400 : status).json(resultado)

// ---------- UC01 — conta e perfil (SD01)
r.get('/municipios', async (_req, res) => res.json(await AuthController.listarMunicipios()))
r.post('/auth/cadastro', async (req, res) => responder(res, await AuthController.cadastrar(req.body), 201))
r.post('/auth/login', async (req, res) => {
  const { email, senha, papel } = req.body
  responder(res, await AuthController.login(email, senha, papel))
})
r.get('/auth/eu', exigirLogin, (req, res) => res.json(req.usuario))
r.put('/usuarios/eu', exigirLogin, async (req, res) => responder(res, await AuthController.atualizarPerfil(req.usuario.id, req.body)))

// ---------- UC02 — triagem (SD02): nada é salvo
r.post('/triagem', (req, res) => res.json(TriagemController.avaliar(req.body)))

// ---------- UC03 — compatibilidade (SD03)
r.get('/compatibilidade/:tipo', (req, res) => res.json(CompatibilidadeController.consultar(req.params.tipo)))

// ---------- UC04, UC05, UC10 — campanhas (SD04, SD05, SD10)
r.get('/campanhas', async (req, res) => res.json(await CampanhaController.listarFeed(req.query)))
r.get('/campanhas/minhas', exigirLogin, async (req, res) => res.json(await CampanhaController.listarDoAutor(req.usuario.id)))
r.get('/campanhas/:id', loginOpcional, async (req, res) => {
  const item = await CampanhaController.detalhar(req.params.id, req.usuario)
  if (!item) return res.status(404).json({ ok: false, erros: ['Campanha não encontrada.'] })
  res.json(item)
})
r.post('/campanhas', exigirLogin, async (req, res) => responder(res, await CampanhaController.publicar(req.body, req.usuario), 201))
r.patch('/campanhas/:id/encerrar', exigirLogin, async (req, res) => responder(res, await CampanhaController.encerrar(req.params.id, req.usuario)))

// ---------- UC08 — notificações (SD08)
r.get('/notificacoes', exigirLogin, async (req, res) => res.json(await NotificacaoController.listar(req.usuario.id)))
r.get('/notificacoes/nao-lidas', exigirLogin, async (req, res) => res.json({ total: await NotificacaoController.contarNaoLidas(req.usuario.id) }))
r.patch('/notificacoes/lidas', exigirLogin, async (req, res) => responder(res, await NotificacaoController.marcarTodasComoLidas(req.usuario.id)))
r.patch('/notificacoes/:id/lida', exigirLogin, async (req, res) => responder(res, await NotificacaoController.marcarComoLida(req.params.id, req.usuario.id)))

// ---------- UC06 — hemocentros (SD06): ?municipioId=&lat=&lng=
r.get('/hemocentros', async (req, res) => {
  const { municipioId = '', lat, lng } = req.query
  const posicao = lat && lng ? { lat: Number(lat), lng: Number(lng) } : null
  res.json(await HemocentroController.listar({ municipioId, posicao }))
})
r.get('/hemocentros/:id', async (req, res) => {
  const h = await HemocentroController.buscar(req.params.id)
  if (!h) return res.status(404).json({ ok: false, erros: ['Hemocentro não encontrado.'] })
  res.json(h)
})

// ---------- UC07 — diário (SD07)
r.get('/diario', ...doador, async (req, res) => res.json({
  historico: await DiarioController.listarHistorico(req.usuario.id),
  cronometro: await DiarioController.obterCronometro(req.usuario),
}))
r.post('/diario', ...doador, async (req, res) => responder(res, await DiarioController.registrarDoacao(req.usuario, req.body.data), 201))

// ---------- UC11 — agendamentos (SD11)
r.post('/agendamentos', ...doador, async (req, res) => {
  const { hemocentroId, data, horario } = req.body
  responder(res, await AgendamentoController.agendar(req.usuario, hemocentroId, data, horario), 201)
})
r.get('/agendamentos/meus', ...doador, async (req, res) => res.json(await AgendamentoController.listarDoDoador(req.usuario.id)))
r.get('/agendamentos/hemocentro', ...gestor, async (req, res) => res.json(await AgendamentoController.listarDoHemocentro(req.usuario.id)))
r.patch('/agendamentos/:id/cancelar', ...doador, async (req, res) => responder(res, await AgendamentoController.cancelar(req.params.id, req.usuario)))
r.patch('/agendamentos/:id/confirmar', ...gestor, async (req, res) => responder(res, await AgendamentoController.confirmarComparecimento(req.params.id, req.usuario)))

// ---------- UC09 — FAQ (SD09)
r.get('/faq', async (req, res) => res.json(await FaqController.listarPorCategoria(req.query.termo ?? '')))

// ---------- UC12 — impacto (SD12)
r.get('/impacto/indicadores', async (_req, res) => res.json(await ImpactoController.obterIndicadores()))
r.get('/impacto/regioes', async (_req, res) => res.json(await ImpactoController.doacoesPorRegiao()))
r.get('/impacto/tipos', async (_req, res) => res.json(await ImpactoController.distribuicaoTipos()))

export default r
