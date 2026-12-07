// =====================================================================
// CONFIG | Conexão com o PostgreSQL (@ADR-003) — pool do driver "pg"
// =====================================================================
import pg from 'pg'
import 'dotenv/config'

// DATE (1082) volta como texto 'AAAA-MM-DD' e NUMERIC (1700) como número
pg.types.setTypeParser(1082, (v) => v)
pg.types.setTypeParser(1700, (v) => Number(v))

// Em bancos na nuvem (Neon, Supabase...) a conexão exige SSL: defina DATABASE_SSL=true
const ssl = process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl })

export const query = (sql, params = []) => pool.query(sql, params)
