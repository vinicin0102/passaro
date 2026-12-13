import { json, isId, str, rateLimited } from './_lib/http.js';
import { dbReady, db } from './_lib/db.js';

// Recebe o que o visitante faz na página de vendas (vendas/rastreio.js) e guarda no Supabase.
//   rastro_visitas  uma linha por visita, com o resumo (até onde foi, onde está, origem...)
//   rastro_eventos  tudo o que a pessoa fez, em ordem
// Não guarda IP nem dados pessoais: só a cidade aproximada que a Vercel informa.
export const DIAS_GUARDADOS = 90;
const TIPOS = new Set(['entrou', 'secao', 'rolou', 'clique', 'video', 'aba', 'saiu', 'voltou']);

const num = (v, min, max) => (Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : min);
const bool = (v) => v === true;

function header(request, name) {
  const v = request.headers.get(name);
  if (!v) return '';
  try { return str(decodeURIComponent(v), 60); } catch { return str(v, 60); }
}

// respostas do funil /comecar/ (só escolhas de botão; o nome digitado não vem)
function limparRespostas(x) {
  if (!x || typeof x !== 'object') return {};
  const lista = (v, n, tam) => (Array.isArray(v) ? v.slice(0, n).map((s) => str(s, tam)) : []);
  return { especie: str(x.especie, 30), sexo: str(x.sexo, 12), cor: str(x.cor, 20), som: str(x.som, 20), medos: lista(x.medos, 6, 60), horas: lista(x.horas, 4, 6) };
}

function limparResumo(r, request, agora) {
  const u = r.utm || {};
  return {
    inicio: num(r.inicio, agora - 86400000, agora),
    ultimo: agora,
    pagina: str(r.pagina, 80),
    pct: num(r.pct, 0, 100),
    pctMax: num(r.pctMax, 0, 100),
    secao: str(r.secao, 30),
    secaoMax: str(r.secaoMax, 30),
    acao: str(r.acao, 120),
    secoes: Array.isArray(r.secoes) ? r.secoes.slice(0, 30).map((s) => str(s, 30)) : [],
    tempo: num(r.tempo, 0, 86400),
    cliques: num(r.cliques, 0, 5000),
    checkout: bool(r.checkout),
    funil: bool(r.funil),
    etapa: str(r.etapa, 30),
    etapaMax: str(r.etapaMax, 30),
    respostas: limparRespostas(r.respostas),
    plano: r.plano === 'guia' || r.plano === 'completo' ? r.plano : '',
    demo: bool(r.demo),
    video: { play: bool(r.video?.play), max: num(r.video?.max, 0, 100) },
    aba: r.aba === 'oculta' ? 'oculta' : 'visivel',
    saiu: bool(r.saiu),
    volta: bool(r.volta),
    dispositivo: str(r.dispositivo, 20),
    so: str(r.so, 20),
    navegador: str(r.navegador, 20),
    tela: str(r.tela, 15),
    ref: str(r.ref, 120),
    utm: { source: str(u.source, 80), medium: str(u.medium, 80), campaign: str(u.campaign, 120), content: str(u.content, 120), term: str(u.term, 80) },
    cidade: header(request, 'x-vercel-ip-city'),
    uf: header(request, 'x-vercel-ip-country-region'),
    pais: header(request, 'x-vercel-ip-country'),
  };
}

function limparEvento(e, agora) {
  if (!e || !TIPOS.has(e.tipo)) return null;
  const ev = { t: num(e.t, agora - 86400000, agora + 60000), tipo: e.tipo };
  if (e.txt) ev.txt = str(e.txt, 120);
  if (Number.isFinite(e.pct)) ev.pct = num(e.pct, 0, 100);
  return ev;
}

// POST { sid, resumo, eventos: [{ t, tipo, txt?, pct? }] }. O navegador manda como texto (sendBeacon).
export async function POST(request) {
  if (!dbReady()) return json({ error: 'Banco de dados não configurado.' }, 503);
  if (rateLimited(request, { limit: 400 })) return json({ error: 'Muitas requisições.' }, 429);

  let body;
  try { body = JSON.parse(await request.text()); } catch { return json({ error: 'JSON inválido.' }, 400); }
  if (!body || !isId(body.sid) || typeof body.resumo !== 'object') return json({ error: 'Dados inválidos.' }, 400);

  const agora = Date.now();
  const sid = body.sid;
  const resumo = limparResumo(body.resumo, request, agora);
  const eventos = (Array.isArray(body.eventos) ? body.eventos.slice(0, 80) : [])
    .map((e) => limparEvento(e, agora)).filter(Boolean);

  try {
    const sql = await db();
    await sql`insert into rastro_visitas (sid, inicio, ultimo, resumo)
      values (${sid}, to_timestamp(${String(resumo.inicio)}::bigint / 1000.0), now(), ${JSON.stringify(resumo)}::text::jsonb)
      on conflict (sid) do update set ultimo = now(), resumo = excluded.resumo`;
    if (eventos.length) {
      await sql`insert into rastro_eventos (sid, t, evento)
        select ${sid}, to_timestamp((x->>'t')::bigint / 1000.0), x
        from jsonb_array_elements(${JSON.stringify(eventos)}::text::jsonb) as x`;
    }
    // de vez em quando, apaga o que passou do prazo
    if (Math.random() < 0.01) {
      await sql`delete from rastro_eventos where t < now() - make_interval(days => ${String(DIAS_GUARDADOS)}::int)`;
      await sql`delete from rastro_visitas where ultimo < now() - make_interval(days => ${String(DIAS_GUARDADOS)}::int)`;
    }
  } catch (err) {
    console.error('Falha ao gravar rastro', err?.message);
    return json({ error: 'Falha ao gravar.' }, 500);
  }
  return json({ ok: true });
}
