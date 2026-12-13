// Piu · painel de visitas da página de vendas (dados de /api/painel)
import { SECOES, ETAPAS, TODAS, nomeLugar as nomeSecao, indiceSecao, indiceEtapa } from '/vendas/secoes.js';

const I_OFERTA = indiceEtapa('f-oferta');
const completou = (v) => v.funil && indiceEtapa(v.etapaMax) >= I_OFERTA;
// situação no funil, em palavras
function situacaoFunil(v) {
  if (!v.funil) return '';
  if (v.checkout && v.etapa === 'f-pagar') return 'foi para o pagamento';
  if (aoVivo(v) && v.etapa) return `agora em: ${nomeSecao(v.etapa).replace('Funil · ', '')}`;
  if (v.etapa) return `saiu em: ${nomeSecao(v.etapa).replace('Funil · ', '')}`;
  return 'abriu';
}

const CHAVE = 'piu:painel-senha';
const AO_VIVO_MS = 40000;   // sem sinal há mais que isso = não está mais na página
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let senha = localStorage.getItem(CHAVE) || '';
let dias = 1;
let visitas = new Map();   // sid → resumo
let agoraServidor = Date.now();
let diferenca = 0;         // relógio do servidor − relógio daqui
let aberta = null;         // sid do detalhe aberto
let origemFiltro = '';

// ---------- servidor ----------
async function pedir(params) {
  const r = await fetch(`/api/painel?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${senha}` }, cache: 'no-store' });
  const dados = await r.json().catch(() => ({}));
  if (r.status === 401) { sairDoPainel('Senha errada.'); throw new Error('401'); }
  if (!r.ok) throw Object.assign(new Error(dados.error || `Erro ${r.status}`), { status: r.status });
  if (dados.agora) { agoraServidor = dados.agora; diferenca = dados.agora - Date.now(); }
  return dados;
}
const agora = () => Date.now() + diferenca;
const aoVivo = (v) => !v.saiu && v.aba === 'visivel' && agora() - v.ultimo < AO_VIVO_MS;

let avisoAte = 0; // um aviso de sucesso fica alguns segundos antes de sumir
function aviso(txt, ms = 0) {
  if (!txt && Date.now() < avisoAte) return;
  avisoAte = ms ? Date.now() + ms : 0;
  $('aviso').textContent = txt || '';
  $('aviso').hidden = !txt;
}

async function carregarTudo() {
  const de = dias === 1 ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : agora() - dias * 86400000;
  const { sessoes } = await pedir({ de, limite: 2000 });
  visitas = new Map(sessoes.map((s) => [s.sid, s]));
  aviso('');
  desenhar();
}

async function carregarAoVivo() {
  const { sessoes } = await pedir({ de: agora() - 2 * 60000, limite: 300 });
  for (const s of sessoes) visitas.set(s.sid, s);
  aviso('');
  desenhar();
}

// ---------- formatos ----------
function duracao(seg) {
  seg = Math.round(seg || 0);
  if (seg < 60) return `${seg} s`;
  const m = Math.floor(seg / 60);
  if (m < 60) return `${m} min ${String(seg % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
function quando(ms) {
  const d = new Date(ms);
  const hoje = new Date(agora());
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === hoje.toDateString()) return `hoje ${hora}`;
  return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${hora}`;
}
function ha(ms) {
  const s = Math.max(0, Math.round((agora() - ms) / 1000));
  if (s < 60) return `há ${s} s`;
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  return quando(ms);
}
const relogio = (seg) => `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')}`;
function origem(v) {
  const u = v.utm || {};
  if (u.source) return u.source + (u.campaign ? ` · ${u.campaign}` : '');
  return v.ref || 'direto';
}
const fonte = (v) => (v.utm?.source || v.ref || 'direto');
const aparelho = (v) => `${v.dispositivo === 'celular' ? '📱' : v.dispositivo === 'tablet' ? '📱' : '💻'} ${v.so || ''}${v.navegador && v.navegador !== 'outro' ? ` · ${v.navegador}` : ''}`;
const lugar = (v) => [v.cidade, v.uf].filter(Boolean).join(' / ') || '—';
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

// ---------- desenho ----------
function desenhar() {
  const lista = [...visitas.values()].filter((v) => !origemFiltro || fonte(v) === origemFiltro).sort((a, b) => b.ultimo - a.ultimo);
  const vivos = lista.filter(aoVivo);
  const total = lista.length;
  const nVideo = lista.filter((v) => v.video?.play).length;
  const nOferta = lista.filter((v) => indiceSecao(v.secaoMax) >= indiceSecao('oferta')).length;
  const nCompra = lista.filter((v) => v.checkout).length;
  const noFunil = lista.filter((v) => v.funil);
  const nCompleto = noFunil.filter(completou).length;
  const tempoMedio = total ? lista.reduce((s, v) => s + (v.tempo || 0), 0) / total : 0;

  $('k-agora').textContent = vivos.length;
  $('k-visitas').textContent = total;
  $('k-video').textContent = `${pct(nVideo, total)}%`;
  $('k-video-n').textContent = `${nVideo} de ${total}`;
  $('k-oferta').textContent = `${pct(nOferta, total)}%`;
  $('k-oferta-n').textContent = `${nOferta} de ${total}`;
  $('k-funil').textContent = `${pct(noFunil.length, total)}%`;
  $('k-funil-n').textContent = `${noFunil.length} de ${total}`;
  $('k-completo').textContent = `${pct(nCompleto, noFunil.length)}%`;
  $('k-completo-n').textContent = `${nCompleto} de ${noFunil.length} que abriram`;
  $('k-compra').textContent = `${pct(nCompra, total)}%`;
  $('k-compra-n').textContent = `${nCompra} de ${total}`;
  $('k-tempo').textContent = duracao(tempoMedio);
  $('atualizado').textContent = `última leitura ${new Date().toLocaleTimeString('pt-BR')}`;

  desenharMapa(vivos);
  desenharBarras($('funil'), SECOES.map((s, i) => ({ nome: s.nome, n: lista.filter((v) => indiceSecao(v.secaoMax) >= i).length })), total);
  const foram = lista.filter((v) => !aoVivo(v));
  $('saidas').classList.add('saida');
  desenharBarras($('saidas'), SECOES.map((s) => ({ nome: s.nome, n: foram.filter((v) => v.secao === s.id).length })), foram.length, 'Ninguém saiu ainda: todas as visitas do período estão com a página aberta.');
  desenharBarras($('funil-etapas'), ETAPAS.map((s, i) => ({ nome: s.nome.replace('Funil · ', ''), n: noFunil.filter((v) => indiceEtapa(v.etapaMax) >= i).length })), noFunil.length, 'Ninguém abriu o funil neste período ainda.');
  const sairamFunil = noFunil.filter((v) => !aoVivo(v) && !(v.checkout && v.etapa === 'f-pagar'));
  desenharBarras($('funil-saidas'), ETAPAS.slice(0, -1).map((s) => ({ nome: s.nome.replace('Funil · ', ''), n: sairamFunil.filter((v) => (v.etapa || 'f-inicio') === s.id).length })), sairamFunil.length, 'Ninguém saiu do funil sem pagar neste período.');
  desenharTabela(lista);
  atualizarOrigens();
}

function desenharMapa(vivos) {
  const mapa = $('mapa');
  mapa.innerHTML = TODAS.map((s) => {
    const aqui = vivos.filter((v) => v.secao === s.id);
    const chips = aqui.map((v) => `<button type="button" class="pessoa${v.checkout ? ' comprou' : ''}" data-sid="${esc(v.sid)}" title="${esc(v.acao || '')}">${esc(lugar(v) !== '—' ? lugar(v) : aparelho(v))} · ${esc(duracao(v.tempo))}</button>`).join('');
    return `<div class="faixa"><div class="nome">${esc(s.nome)}<small>${aqui.length ? `${aqui.length} ${aqui.length === 1 ? 'pessoa' : 'pessoas'}` : ''}</small></div><div class="pessoas">${chips}</div></div>`;
  }).join('') + (vivos.length ? '' : '<p class="vazio">Ninguém com a página aberta agora. Assim que alguém entrar, aparece aqui.</p>');
}

function desenharBarras(caixa, linhas, total, vazio = "Nenhuma visita neste período ainda.") {
  if (!total) { caixa.innerHTML = `<p class="vazio">${vazio}</p>`; return; }
  const max = Math.max(1, ...linhas.map((l) => l.n));
  caixa.innerHTML = linhas.map((l) => `
    <div class="barra-linha" title="${esc(l.nome)}: ${l.n} de ${total} (${pct(l.n, total)}%)">
      <span>${esc(l.nome)}</span>
      <span class="barra-trilho"><span class="barra-cheia" style="display:block;width:${(l.n / max) * 100}%"></span></span>
      <span class="barra-valor"><b>${pct(l.n, total)}%</b> · ${l.n}</span>
    </div>`).join('');
}

function desenharTabela(lista) {
  $('sem-visitas').hidden = lista.length > 0;
  $('linhas').innerHTML = lista.slice(0, 500).map((v) => `
    <tr data-sid="${esc(v.sid)}">
      <td>${aoVivo(v) ? '<span class="tag agora">agora</span> ' : ''}${esc(quando(v.inicio))}</td>
      <td>${esc(origem(v))}</td>
      <td>${esc(aparelho(v))}</td>
      <td>${esc(lugar(v))}</td>
      <td>${esc(nomeSecao(v.secaoMax))} · ${v.pctMax || 0}%</td>
      <td>${aoVivo(v) ? '<span class="tag sim">ainda na página</span>' : esc(nomeSecao(v.secao))}</td>
      <td>${esc(duracao(v.tempo))}</td>
      <td>${v.video?.play ? `<span class="tag sim">${v.video.max || 0}%</span>` : '<span class="tag nao">não</span>'}</td>
      <td>${v.plano === 'guia' && v.checkout ? '<span class="tag sim">foi pagar: só o guia</span>' : !v.funil ? '<span class="tag nao">não abriu</span>' : v.checkout && v.etapa === 'f-pagar' ? '<span class="tag sim">foi pagar: Completo</span>' : `${completou(v) ? '<span class="tag sim">completou</span> ' : ''}${esc(situacaoFunil(v))}`}</td>
    </tr>`).join('');
}

function atualizarOrigens() {
  const sel = $('filtro-origem');
  const todas = [...new Set([...visitas.values()].map(fonte))].sort();
  const atuais = [...sel.options].slice(1).map((o) => o.value);
  if (todas.join('|') === atuais.join('|')) return;
  sel.innerHTML = '<option value="">todas</option>' + todas.map((o) => `<option value="${esc(o)}"${o === origemFiltro ? ' selected' : ''}>${esc(o)}</option>`).join('');
}

// ---------- detalhe de uma visita ----------
const ICONE = { entrou: '🚪', secao: '👀', rolou: '↓', clique: '👆', video: '▶️', aba: '💤', voltou: '↩️', saiu: '👋' };

async function abrir(sid) {
  aberta = sid;
  $('detalhe').hidden = false;
  await atualizarDetalhe(true);
  $('fechar').focus();
}

async function atualizarDetalhe(primeira = false) {
  if (!aberta) return;
  let v;
  try { v = await pedir({ sid: aberta }); } catch (e) { if (primeira) $('d-sub').textContent = e.message; return; }
  if (!aberta || v.sid !== aberta) return;
  visitas.set(v.sid, { ...visitas.get(v.sid), ...v, eventos: undefined });
  const vivo = aoVivo(v);
  $('d-titulo').textContent = `${vivo ? '🟢 ' : ''}Visita de ${lugar(v) !== '—' ? lugar(v) : aparelho(v)}`;
  $('d-sub').textContent = `${quando(v.inicio)} · ${duracao(v.tempo)} na página · ${vivo ? `agora em: ${nomeSecao(v.secao)}` : `última atividade ${ha(v.ultimo)}`}`;
  const u = v.utm || {};
  const chips = [
    aparelho(v), v.tela && `tela ${v.tela}`, `origem: ${origem(v)}`, u.medium && `meio: ${u.medium}`, u.content && `anúncio: ${u.content}`,
    u.term && `termo: ${u.term}`, v.volta ? 'já tinha visitado antes' : 'primeira visita', `rolou até ${v.pctMax || 0}%`,
    `${v.cliques || 0} toques/cliques`, v.video?.play ? `vídeo: viu ${v.video.max || 0}%` : 'não deu play no vídeo',
    v.demo ? 'testou o checklist' : null,
    v.plano && v.checkout && `foi pagar: ${v.plano === 'guia' ? 'Só o guia R$ 17,90' : 'Completo R$ 27,90'}`,
    v.funil ? `funil: ${situacaoFunil(v)}${completou(v) ? ' (completou)' : ''}` : 'não abriu o funil',
    v.respostas?.especie && `espécie: ${v.respostas.especie}`, v.respostas?.sexo && `sexo: ${v.respostas.sexo}`, v.respostas?.cor && `cor: ${v.respostas.cor}`,
    v.respostas?.medos?.length && `preocupa: ${v.respostas.medos.join('; ')}`, v.respostas?.som && `som: ${v.respostas.som}`, v.respostas?.horas?.length && `avisos: ${v.respostas.horas.join(', ')}`,
  ].filter(Boolean);
  $('d-chips').innerHTML = chips.map((c) => `<span>${esc(c)}</span>`).join('');
  desenharCaminho(v);
  $('d-eventos').innerHTML = v.eventos.map((e) => `
    <li class="${e.tipo === 'clique' && /compra|pagamento|Montar meu app/i.test(e.txt || '') ? 'compra' : ''}">
      <time>${relogio(Math.max(0, (e.t - v.inicio) / 1000))}</time>
      <span class="ic" aria-hidden="true">${ICONE[e.tipo] || '•'}</span>
      <span>${esc(e.txt || e.tipo)}</span>
    </li>`).join('') || '<li><span></span><span></span><span>Sem eventos gravados.</span></li>';
}

// gráfico em degraus: em que parte da página a pessoa estava ao longo do tempo
function desenharCaminho(v) {
  const caixa = $('d-caminho');
  const pts = [];
  for (const e of v.eventos) {
    if (e.tipo !== 'secao') continue;
    const s = TODAS.find((x) => x.nome === e.txt);
    if (s) pts.push({ x: Math.max(0, (e.t - v.inicio) / 1000), y: TODAS.indexOf(s), nome: s.nome });
  }
  if (!pts.length) { caixa.innerHTML = '<p class="vazio">Ainda sem movimento.</p>'; return; }
  const fimX = Math.max(pts[pts.length - 1].x + 1, ((aoVivo(v) ? agora() : v.ultimo) - v.inicio) / 1000);
  const LIN = v.funil ? TODAS : SECOES;
  const W = 460, ROW = 22, ESQ = 150, TOPO = 8, H = TOPO + ROW * LIN.length + 22;
  const X = (s) => ESQ + (s / fimX) * (W - ESQ - 10);
  const Y = (i) => TOPO + i * ROW + ROW / 2;
  let d = `M${X(pts[0].x)},${Y(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) d += ` H${X(pts[i].x)} V${Y(pts[i].y)}`;
  d += ` H${X(fimX)}`;
  const linhas = LIN.map((s, i) => `<line class="grade" x1="${ESQ}" x2="${W - 10}" y1="${Y(i)}" y2="${Y(i)}"/><text class="rot-eixo" x="${ESQ - 8}" y="${Y(i) + 4}" text-anchor="end">${esc(s.nome)}</text>`).join('');
  const pontos = pts.map((p) => `<circle class="ponto" cx="${X(p.x)}" cy="${Y(p.y)}" r="4"/>`).join('');
  caixa.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Caminho da visita pelas partes da página">
    ${linhas}<path class="traco" d="${d}"/>${pontos}
    <text class="rot-eixo" x="${ESQ}" y="${H - 4}">0:00</text><text class="rot-eixo" x="${W - 10}" y="${H - 4}" text-anchor="end">${relogio(fimX)}</text>
    <g class="hover" visibility="hidden"><line class="mira" y1="${TOPO}" y2="${H - 22}"/><text class="dica-svg" y="${TOPO + 2}"></text></g>
    <rect x="${ESQ}" y="0" width="${W - ESQ}" height="${H}" fill="transparent"/></svg>`;
  const svg = caixa.querySelector('svg');
  const hover = svg.querySelector('.hover');
  svg.addEventListener('pointermove', (ev) => {
    const r = svg.getBoundingClientRect();
    const sx = ((ev.clientX - r.left) / r.width) * W;
    if (sx < ESQ) { hover.setAttribute('visibility', 'hidden'); return; }
    const t = ((sx - ESQ) / (W - ESQ - 10)) * fimX;
    const p = [...pts].reverse().find((q) => q.x <= t) || pts[0];
    hover.setAttribute('visibility', 'visible');
    hover.querySelector('line').setAttribute('x1', sx); hover.querySelector('line').setAttribute('x2', sx);
    const tx = hover.querySelector('text');
    tx.textContent = `${relogio(t)} · ${p.nome}`;
    tx.setAttribute('x', Math.min(sx + 6, W - 150));
    tx.setAttribute('y', Math.max(TOPO + 10, Y(p.y) - 8));
  });
  svg.addEventListener('pointerleave', () => hover.setAttribute('visibility', 'hidden'));
}

function fechar() { aberta = null; $('detalhe').hidden = true; }

// ---------- entrar / sair ----------
function sairDoPainel(msg = '') {
  senha = '';
  localStorage.removeItem(CHAVE);
  $('app').hidden = true;
  $('entrar').hidden = false;
  $('erro-senha').textContent = msg;
  pararTimers();
}

let timers = [];
function pararTimers() { timers.forEach(clearInterval); timers = []; }

async function iniciar() {
  $('entrar').hidden = true;
  $('app').hidden = false;
  try { await carregarTudo(); } catch (e) {
    if (e.message === '401') return;
    aviso(e.status === 503 ? e.message : `Não deu para ler as visitas: ${e.message}`);
  }
  pararTimers();
  const seguro = (fn) => () => fn().catch((e) => { if (e.message !== '401') aviso(`Sem conexão com o servidor (${e.message}). Tentando de novo…`); });
  timers.push(setInterval(seguro(carregarAoVivo), 3000));
  timers.push(setInterval(seguro(carregarTudo), 30000));
  timers.push(setInterval(() => { if (aberta && aoVivo(visitas.get(aberta) || {})) atualizarDetalhe(); }, 3000));
}

$('form-senha').addEventListener('submit', (e) => {
  e.preventDefault();
  senha = $('senha').value;
  localStorage.setItem(CHAVE, senha);
  $('erro-senha').textContent = '';
  iniciar();
});
$('sair').addEventListener('click', () => sairDoPainel());

// ---------- limpar painel ----------
$('limpar').addEventListener('click', () => {
  $('c-texto').textContent = 'Isso apaga todas as visitas gravadas, de todos os períodos (não só as que estão na tela), e não dá para desfazer. Quem estiver com a página aberta agora volta a aparecer no próximo movimento.';
  $('c-erro').textContent = '';
  $('c-apagar').disabled = false;
  $('confirma').showModal();
});
$('c-apagar').addEventListener('click', async () => {
  $('c-apagar').disabled = true;
  $('c-erro').textContent = '';
  try {
    const r = await fetch('/api/painel', { method: 'DELETE', headers: { Authorization: `Bearer ${senha}` } });
    const dados = await r.json().catch(() => ({}));
    if (r.status === 401) { $('confirma').close(); sairDoPainel('Senha errada.'); return; }
    if (!r.ok) throw new Error(dados.error || `Erro ${r.status}`);
    $('confirma').close();
    fechar();
    visitas = new Map();
    desenhar();
    aviso(`Painel limpo: ${dados.apagadas ?? 0} ${dados.apagadas === 1 ? 'visita apagada' : 'visitas apagadas'}.`, 10000);
  } catch (e) {
    $('c-erro').textContent = `Não deu para apagar: ${e.message}`;
    $('c-apagar').disabled = false;
  }
});
document.querySelectorAll('[data-dias]').forEach((b) => b.addEventListener('click', () => {
  dias = Number(b.dataset.dias);
  document.querySelectorAll('[data-dias]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  carregarTudo().catch(() => {});
}));
$('filtro-origem').addEventListener('change', (e) => { origemFiltro = e.target.value; desenhar(); });
document.addEventListener('click', (e) => {
  const alvo = e.target instanceof Element ? e.target.closest('[data-sid]') : null;
  if (alvo && !alvo.closest('#detalhe')) abrir(alvo.dataset.sid);
});
$('fechar').addEventListener('click', fechar);
$('detalhe').addEventListener('click', (e) => { if (e.target === $('detalhe')) fechar(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberta) fechar(); });

if (senha) iniciar(); else { $('entrar').hidden = false; }
