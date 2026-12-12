import { json, isId, rateLimited } from './_lib/http.js';
import { dbReady, db } from './_lib/db.js';

// Dados do painel de visitas (painel/index.html). Protegido pela senha PAINEL_SENHA,
// enviada no cabeçalho Authorization: Bearer <senha>.
//   GET /api/painel?de=<ms>&ate=<ms>&limite=<n>   visitas com atividade no período (mais recentes primeiro)
//   GET /api/painel?sid=<sessão>                   uma visita com todos os eventos
function senhaCerta(request) {
  const senha = process.env.PAINEL_SENHA || '';
  const auth = request.headers.get('authorization') || '';
  const dada = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!senha || dada.length !== senha.length) return false;
  let dif = 0;
  for (let i = 0; i < senha.length; i++) dif |= senha.charCodeAt(i) ^ dada.charCodeAt(i);
  return dif === 0;
}

const obj = (v) => { if (typeof v !== 'string') return v || null; try { return JSON.parse(v); } catch { return null; } };

// Devolve uma resposta de erro se não puder entrar; null se estiver tudo certo
function barrar(request) {
  if (!process.env.PAINEL_SENHA) return json({ error: 'Falta configurar a senha do painel (PAINEL_SENHA) na Vercel.' }, 503);
  if (!dbReady()) return json({ error: 'Falta ligar o banco de dados (Supabase) na Vercel.' }, 503);
  if (!senhaCerta(request)) {
    if (rateLimited(request, { limit: 30 })) return json({ error: 'Muitas tentativas. Espere alguns minutos.' }, 429);
    return json({ error: 'Senha errada.' }, 401);
  }
  return null;
}

// DELETE /api/painel   apaga todas as visitas gravadas (botão "Limpar painel")
export async function DELETE(request) {
  const erro = barrar(request);
  if (erro) return erro;
  try {
    const sql = await db();
    const visitas = await sql`delete from rastro_visitas`;
    await sql`delete from rastro_eventos`;
    return json({ ok: true, apagadas: visitas.count });
  } catch (err) {
    console.error('Falha ao limpar o painel', err?.message);
    return json({ error: 'Falha ao apagar.' }, 500);
  }
}

export async function GET(request) {
  const erro = barrar(request);
  if (erro) return erro;

  const url = new URL(request.url);
  const agora = Date.now();
  const sid = url.searchParams.get('sid');

  try {
    const sql = await db();

    if (sid) {
      if (!isId(sid)) return json({ error: 'Sessão inválida.' }, 400);
      const [visita] = await sql`select resumo from rastro_visitas where sid = ${sid}`;
      if (!visita) return json({ error: 'Visita não encontrada.' }, 404);
      const eventos = await sql`select evento from rastro_eventos where sid = ${sid} order by id limit 3000`;
      return json({ agora, sid, ...obj(visita.resumo), eventos: eventos.map((e) => obj(e.evento)).filter(Boolean) });
    }

    const de = Number(url.searchParams.get('de')) || agora - 24 * 3600 * 1000;
    const ate = Number(url.searchParams.get('ate')) || agora;
    const limite = Math.max(1, Math.min(2000, Number(url.searchParams.get('limite')) || 1000));
    const linhas = await sql`select sid, resumo from rastro_visitas
      where ultimo >= to_timestamp(${String(de)}::bigint / 1000.0) and ultimo <= to_timestamp(${String(ate)}::bigint / 1000.0)
      order by ultimo desc limit ${String(limite)}::int`;
    const sessoes = linhas.map((l) => ({ sid: l.sid, ...obj(l.resumo) }));
    return json({ agora, sessoes });
  } catch (err) {
    console.error('Falha ao ler o painel', err?.message);
    return json({ error: 'Falha ao ler o banco de dados.' }, 500);
  }
}
