// =====================================================================
// BANCO | Cria as tabelas (schema.sql) e carrega os dados de demonstração.
// Uso:  npm run db:setup      (APAGA e recria tudo — só para desenvolvimento)
//       node db/setup.js --se-vazio   (produção: só cria se o banco estiver vazio)
// =====================================================================
import { readFile } from 'node:fs/promises'
import bcrypt from 'bcryptjs'
import { pool, query } from '../src/config/db.js'
import { dadosIniciais as D } from './dados-iniciais.js'
import { ParametrosRegulatorios } from '../src/model/rules/ParametrosRegulatorios.js'

async function inserir(tabela, colunas, linhas) {
  for (const l of linhas) {
    const marcadores = colunas.map((_, i) => `$${i + 1}`).join(', ')
    await query(`INSERT INTO ${tabela} (${colunas.join(', ')}) VALUES (${marcadores})`, l)
  }
  console.log(`  ${tabela}: ${linhas.length} registro(s)`)
}

async function main() {
  if (process.argv.includes('--se-vazio')) {
    const { rows } = await query("SELECT to_regclass('public.usuarios') AS t")
    if (rows[0].t) {
      console.log('Banco já preparado: mantendo os dados existentes.')
      return
    }
  }
  console.log('Criando tabelas...')
  await query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'))

  console.log('Inserindo dados de demonstração...')
  const hash = await bcrypt.hash('123456', 10) // senha de todas as contas de teste

  await inserir('municipios', ['id', 'nome', 'uf'], D.municipios.map((m) => [m.id, m.nome, m.uf]))

  await inserir('usuarios',
    ['id', 'papel', 'nome', 'email', 'senha_hash', 'municipio_id', 'sexo', 'tipo_sanguineo', 'cnpj', 'endereco', 'latitude', 'longitude', 'horario_funcionamento'],
    D.usuarios.map((u) => [u.id, u.papel, u.nome, u.email, hash, u.municipioId, u.sexo ?? null, u.tipoSanguineo ?? null,
      u.cnpj ?? null, u.endereco ?? null, u.latitude ?? null, u.longitude ?? null, u.horarioFuncionamento ?? null]))

  await inserir('campanhas',
    ['id', 'titulo', 'paciente', 'hospital', 'municipio_id', 'tipo_sanguineo', 'quantidade_bolsas', 'urgencia', 'descricao', 'data_limite', 'autor_id', 'origem', 'status', 'criada_em'],
    D.campanhas.map((c) => [c.id, c.titulo, c.paciente, c.hospital, c.municipioId, c.tipoSanguineo, c.quantidadeBolsas, c.urgencia, c.descricao, c.dataLimite, c.autorId, c.origem, c.status, c.criadaEm]))

  await inserir('registros_doacao', ['id', 'doador_id', 'data', 'hemocentro_id'],
    D.doacoes.map((r) => [r.id, r.doadorId, r.data, r.hemocentroId ?? null]))

  await inserir('notificacoes', ['id', 'destinatario_id', 'campanha_id', 'mensagem', 'status', 'criada_em'],
    D.notificacoes.map((n) => [n.id, n.destinatarioId, n.campanhaId, n.mensagem, n.status, n.criadaEm]))

  await inserir('agendamentos', ['id', 'doador_id', 'hemocentro_id', 'data', 'horario', 'status'],
    D.agendamentos.map((a) => [a.id, a.doadorId, a.hemocentroId, a.data, a.horario, a.status]))

  await inserir('artigos_faq', ['id', 'categoria', 'pergunta', 'resposta'],
    D.faq.map((f) => [f.id, f.categoria, f.pergunta, f.resposta]))

  const { versao, ...valores } = ParametrosRegulatorios
  await inserir('parametros_regulatorios', ['chave', 'valor', 'versao'],
    Object.entries(valores).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [k, String(v), versao]))

  console.log('\nBanco pronto! Contas de teste (senha 123456): lucas@vidaplus.com (Doador) · central@hemocentro.com (Gestor)')
}

main()
  .catch((e) => {
    console.error('\nErro ao preparar o banco:', e.message)
    console.error('Confira se o PostgreSQL está rodando e se DATABASE_URL no arquivo .env está correto.')
    process.exitCode = 1
  })
  .finally(() => pool.end())
