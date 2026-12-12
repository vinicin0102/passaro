// Banco do rastreio: o Postgres do Supabase, ligado pela integração da Vercel (POSTGRES_URL).
// As tabelas são criadas sozinhas na primeira chamada; não precisa rodar SQL no Supabase.
import postgres from 'postgres';

const URL_BANCO = process.env.POSTGRES_URL || process.env.DATABASE_URL || '';

export const dbReady = () => Boolean(URL_BANCO);

let sql = null;
let pronto = null;

function conexao() {
  if (!sql) {
    // Tira os parâmetros extras da URL do Supabase (sslmode, supa...) e passa as opções aqui.
    sql = postgres(URL_BANCO.split('?')[0], { ssl: 'require', prepare: false, max: 1, idle_timeout: 20, connect_timeout: 10 });
  }
  return sql;
}

// Cria as tabelas uma vez por instância. O RLS ligado sem regras bloqueia o acesso pela API
// pública do Supabase (chave anon); o servidor entra como dono das tabelas e não é afetado.
export async function db() {
  const s = conexao();
  if (!pronto) {
    pronto = s.begin(async (t) => {
      await t`select pg_advisory_xact_lock(7426001)`;
      await t`create table if not exists rastro_visitas (
        sid text primary key,
        inicio timestamptz not null,
        ultimo timestamptz not null,
        resumo jsonb not null
      )`;
      await t`create index if not exists rastro_visitas_ultimo on rastro_visitas (ultimo desc)`;
      await t`create table if not exists rastro_eventos (
        id bigserial primary key,
        sid text not null,
        t timestamptz not null,
        evento jsonb not null
      )`;
      await t`create index if not exists rastro_eventos_sid on rastro_eventos (sid, id)`;
      await t`create index if not exists rastro_eventos_t on rastro_eventos (t)`;
      await t`alter table rastro_visitas enable row level security`;
      await t`alter table rastro_eventos enable row level security`;
    }).catch((err) => { pronto = null; throw err; });
  }
  await pronto;
  return s;
}
