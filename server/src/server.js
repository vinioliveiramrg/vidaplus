// =====================================================================
// SERVIDOR | Ponto de entrada da API do VidaPlus
//   npm run dev   -> http://localhost:3001/api
// Também serve o frontend compilado (pasta ../dist) quando existir.
// =====================================================================
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import api from './routes/api.js'
import { query } from './config/db.js'
import { carregarParametros } from './model/rules/ParametrosRegulatorios.js'
import { NotificacaoController } from './controller/NotificacaoController.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/saude', async (_req, res) => {
  const { rows } = await query('SELECT now() AS agora')
  res.json({ ok: true, banco: 'PostgreSQL conectado', agora: rows[0].agora })
})
app.use('/api', api)

// produção: serve o React compilado (npm run build na raiz do projeto)
const dist = fileURLToPath(new URL('../../dist', import.meta.url))
if (existsSync(dist)) {
  app.use(express.static(dist))
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile('index.html', { root: dist }))
}

// erros inesperados viram HTTP 500 em JSON
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ ok: false, erros: ['Erro interno no servidor.'] })
})

const PORTA = Number(process.env.PORT) || 3001

async function iniciar() {
  try {
    const n = await carregarParametros(query) // @ADR-010
    console.log(`Parâmetros regulatórios carregados do banco: ${n}`)
  } catch (e) {
    console.error('\nNão foi possível conectar ao PostgreSQL:', e.message)
    console.error('Confira se ele está rodando, se o .env está correto e se você rodou "npm run db:setup".\n')
    process.exit(1)
  }
  // pré-condição do SD08: o NotificacaoController assina o 'CampanhaCriadaEvent' uma única vez
  NotificacaoController.iniciar() // @ADR-009: ouvinte do EventBus
  app.listen(PORTA, () => console.log(`API do VidaPlus em http://localhost:${PORTA}/api`))
}

iniciar()
