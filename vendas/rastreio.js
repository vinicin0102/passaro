// Piu · rastreio da página de vendas
// Manda para /api/rastro o que o visitante faz: até onde rolou, em que parte está, cliques,
// vídeo, troca de aba e saída. O painel (/painel/) mostra isso ao vivo e guarda o histórico.
// Não coleta nada digitado nem dado pessoal.
// Também roda no funil /comecar/, continuando a mesma visita: o funil avisa cada etapa por `rastro`.
import { SECOES, ETAPAS, nomeLugar, indiceEtapa } from '/vendas/secoes.js';

const NO_FUNIL = location.pathname.startsWith('/comecar');

const ENDPOINT = '/api/rastro';
const A_CADA = 5000;      // manda o que acumulou a cada 5 s
const PULSO = 15000;      // e um "ainda estou aqui" a cada 15 s com a aba aberta
const MARCOS = [25, 50, 75, 90, 100];

const agora = () => Date.now();
const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : `${agora().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

function guardado(storage, chave, criar) {
  try {
    let v = storage.getItem(chave);
    const existia = Boolean(v);
    if (!v) { v = criar(); storage.setItem(chave, v); }
    return [v, existia];
  } catch { return [criar(), false]; }
}

const [sid] = guardado(sessionStorage, 'piu:sid', novoId);
const [inicioGuardado] = guardado(sessionStorage, 'piu:inicio', () => String(Date.now()));
const [, voltou] = guardado(localStorage, 'piu:vid', novoId);
let desligado = false;

// ---------- quem é (sem dado pessoal) ----------
const ua = navigator.userAgent;
const dispositivo = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'celular' : 'computador';
const so = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac OS/i.test(ua) ? 'Mac' : /Linux/i.test(ua) ? 'Linux' : 'outro';
const navegador = /Instagram/i.test(ua) ? 'Instagram' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'Facebook' : /SamsungBrowser/i.test(ua) ? 'Samsung' : /Edg\//i.test(ua) ? 'Edge'
  : /Firefox|FxiOS/i.test(ua) ? 'Firefox' : /Chrome|CriOS/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'outro';
const q = new URLSearchParams(location.search);
const utm = {
  source: q.get('utm_source') || (q.has('fbclid') ? 'facebook' : ''),
  medium: q.get('utm_medium') || '',
  campaign: q.get('utm_campaign') || '',
  content: q.get('utm_content') || '',
  term: q.get('utm_term') || '',
};
let ref = '';
try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* sem referência */ }

// ---------- estado da visita ----------
const resumo = {
  inicio: Number(inicioGuardado) || agora(), pagina: location.pathname, pct: 0, pctMax: 0, secao: '', secaoMax: '', secoes: [],
  tempo: 0, cliques: 0, checkout: false, demo: false, video: { play: false, max: 0 },
  funil: NO_FUNIL, etapa: '', etapaMax: '', respostas: {}, plano: '',
  aba: document.visibilityState === 'hidden' ? 'oculta' : 'visivel', saiu: false, volta: voltou,
  dispositivo, so, navegador, tela: `${screen.width}x${screen.height}`, ref, utm,
};
// se a página foi recarregada na mesma aba, continua a visita de onde estava
let recarregou = false;
let veioDe = '';
try {
  const antes = JSON.parse(sessionStorage.getItem('piu:resumo') || 'null');
  if (antes) {
    recarregou = true;
    veioDe = antes.pagina || '';
    for (const k of ['pct', 'pctMax', 'secaoMax', 'secoes', 'tempo', 'cliques', 'checkout', 'demo', 'video', 'etapaMax', 'respostas', 'plano']) if (antes[k] !== undefined) resumo[k] = antes[k];
    resumo.funil = resumo.funil || Boolean(antes.funil);
    if (NO_FUNIL) resumo.secao = antes.secao || '';
  }
} catch { /* sem sessionStorage */ }
let indoProFunil = false;
let indoPagarGuia = false;
let fila = [];
let mudou = true;
let ultimoEnvio = 0;
let visivelDesde = resumo.aba === 'visivel' ? agora() : 0;
const marcosFeitos = new Set(MARCOS.filter((m) => resumo.pctMax >= m));

function evento(tipo, txt, pct) {
  const e = { t: agora(), tipo };
  if (txt) { e.txt = txt; if (tipo !== 'rolou') resumo.acao = txt; }
  if (Number.isFinite(pct)) e.pct = Math.round(pct);
  fila.push(e);
  if (fila.length > 200) fila = fila.slice(-200);
  mudou = true;
}

function tempoAtivo() {
  return Math.round(resumo.tempo + (visivelDesde ? (agora() - visivelDesde) / 1000 : 0));
}

function enviar(saindo = false) {
  if (desligado) return;
  const atual = { ...resumo, tempo: tempoAtivo() };
  try { sessionStorage.setItem('piu:resumo', JSON.stringify(atual)); } catch { /* cheio ou bloqueado */ }
  const corpo = JSON.stringify({ sid, resumo: atual, eventos: fila });
  fila = [];
  mudou = false;
  ultimoEnvio = agora();
  if (saindo && navigator.sendBeacon) {
    if (navigator.sendBeacon(ENDPOINT, new Blob([corpo], { type: 'text/plain' }))) return;
  }
  fetch(ENDPOINT, { method: 'POST', body: corpo, keepalive: true, headers: { 'Content-Type': 'text/plain' } })
    .then((r) => { if (r.status === 503 || r.status === 404) desligado = true; })
    .catch(() => { /* sem rede: tenta no próximo envio */ });
}

// ---------- rolagem e parte da página ----------
const partes = SECOES.map((s) => ({ ...s, el: document.querySelector(s.sel) })).filter((s) => s.el);
const nomeDe = (id) => nomeLugar(id);

function medir() {
  if (NO_FUNIL) return;
  const doc = document.documentElement;
  const alto = Math.max(doc.scrollHeight, document.body.scrollHeight);
  const pct = alto > 0 ? Math.min(100, ((scrollY + innerHeight) / alto) * 100) : 100;
  resumo.pct = Math.round(pct);
  if (resumo.pct > resumo.pctMax) resumo.pctMax = resumo.pct;
  for (const m of MARCOS) if (pct >= m - 0.5 && !marcosFeitos.has(m)) { marcosFeitos.add(m); evento('rolou', `Rolou até ${m}%`, m); }

  // a parte que está no meio da tela (no fim da página, a última que aparece)
  const meio = innerHeight * 0.5;
  let atual = partes.find((p) => { const r = p.el.getBoundingClientRect(); return r.top <= meio && r.bottom > meio; });
  if (scrollY + innerHeight >= alto - 4) atual = [...partes].reverse().find((p) => p.el.getBoundingClientRect().top < innerHeight) || atual;
  if (atual && atual.id !== resumo.secao) {
    resumo.secao = atual.id;
    if (!resumo.secoes.includes(atual.id)) resumo.secoes.push(atual.id);
    const i = partes.indexOf(atual);
    if (i > partes.findIndex((p) => p.id === resumo.secaoMax)) resumo.secaoMax = atual.id;
    evento('secao', atual.nome, resumo.pct);
  }
  mudou = true;
}

let agendado = false;
addEventListener('scroll', () => {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(() => { agendado = false; medir(); });
}, { passive: true });
addEventListener('resize', medir, { passive: true });

// ---------- cliques ----------
const texto = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70);

document.addEventListener('click', (e) => {
  resumo.cliques++;
  mudou = true;
  const alvo = e.target instanceof Element ? e.target : null;
  if (!alvo) return;
  const onde = nomeDe(resumo.secao);

  if (NO_FUNIL) return; // no funil, cada escolha é registrada pelo próprio funil
  const funil = alvo.closest('[data-funil]');
  if (funil) {
    indoProFunil = true;
    evento('clique', funil.id === 'barra' ? 'Montar meu app · barra fixa' : `Montar meu app · ${onde}`);
    enviar(true); // vai sair da página: manda já
    return;
  }
  if (alvo.closest('[data-completo]')) {
    indoPagarGuia = true; // está indo para o checkout (vale para os dois planos)
    resumo.checkout = true;
    resumo.plano = 'completo';
    evento('clique', `Completo R$ 27,90: foi para o pagamento · ${onde}`);
    enviar(true);
    return;
  }
  if (alvo.closest('[data-guia]')) { evento('clique', 'Só o guia: abriu a escolha da espécie'); return; }
  const opcaoGuia = alvo.closest('#escolha [data-esp]');
  if (opcaoGuia) { evento('clique', `Só o guia: escolheu ${opcaoGuia.dataset.esp}`); return; }
  const pagarGuia = alvo.closest('[data-guia-pagar]');
  if (pagarGuia) {
    if (!pagarGuia.getAttribute('href')?.startsWith('http')) { evento('clique', 'Só o guia: tocou em pagar sem escolher a espécie'); return; }
    indoPagarGuia = true;
    resumo.checkout = true;
    resumo.plano = 'guia';
    resumo.respostas = { ...resumo.respostas, especie: pagarGuia.dataset.especie || '' };
    evento('clique', `Só o guia (${pagarGuia.dataset.especie}) R$ 17,90: foi para o pagamento`);
    enviar(true);
    return;
  }
  const arte = alvo.closest('.arte');
  if (arte) { evento('clique', `Ampliou a arte: ${arte.querySelector('img')?.alt.replace('Guia visual: ', '') || arte.dataset.g}`); return; }
  const especie = alvo.closest('.especie');
  if (especie) { resumo.demo = true; evento('clique', `Checklist: escolheu ${texto(especie)}`); return; }
  const item = alvo.closest('#itens button');
  if (item) {
    resumo.demo = true;
    const marcado = item.getAttribute('aria-pressed') !== 'true'; // o clique ainda vai trocar o estado
    evento('clique', `Checklist: ${marcado ? 'marcou' : 'desmarcou'} "${texto(item)}"`);
    return;
  }
  const pergunta = alvo.closest('summary');
  if (pergunta) {
    const aberta = !pergunta.parentElement?.open; // o clique ainda vai abrir
    if (aberta) evento('clique', `Abriu pergunta: ${texto(pergunta)}`);
    return;
  }
  if (alvo.closest('#demo')) { resumo.demo = true; evento('clique', 'Tocou na ave do checklist'); return; }
  const link = alvo.closest('a, button');
  if (link && !alvo.closest('video')) evento('clique', `Clicou: ${texto(link) || link.getAttribute('aria-label') || 'botão'}`);
}, { capture: true });

// ---------- vídeo ----------
const video = document.querySelector('video');
if (video) {
  const pctVideo = () => (video.duration ? (video.currentTime / video.duration) * 100 : 0);
  const marcosVideo = new Set();
  video.addEventListener('play', () => { resumo.video.play = true; evento('video', `Deu play no vídeo (${Math.round(pctVideo())}%)`, pctVideo()); });
  video.addEventListener('pause', () => { if (!video.ended) evento('video', `Pausou o vídeo em ${Math.round(pctVideo())}%`, pctVideo()); });
  video.addEventListener('ended', () => { resumo.video.max = 100; evento('video', 'Assistiu o vídeo até o fim', 100); });
  video.addEventListener('timeupdate', () => {
    const p = pctVideo();
    if (p > resumo.video.max) { resumo.video.max = Math.round(p); mudou = true; }
    for (const m of [25, 50, 75]) if (p >= m && !marcosVideo.has(m)) { marcosVideo.add(m); evento('video', `Vídeo em ${m}%`, m); }
  });
}

// ---------- aba e saída ----------
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    if (indoProFunil || indoPagarGuia || resumo.saiu || resumo.etapa === 'f-pagar') return; // está trocando de página, não de aba
    if (visivelDesde) { resumo.tempo += (agora() - visivelDesde) / 1000; visivelDesde = 0; }
    resumo.aba = 'oculta';
    evento('aba', 'Saiu da aba (trocou de app ou de aba)');
    enviar(true);
  } else {
    visivelDesde = agora();
    resumo.aba = 'visivel';
    resumo.saiu = false;
    evento('voltou', 'Voltou para a página');
    enviar();
  }
});
addEventListener('pagehide', () => {
  if (indoProFunil) { evento('saiu', 'Foi para o funil Montar meu app'); enviar(true); return; }
  if (indoPagarGuia || resumo.etapa === 'f-pagar') { resumo.saiu = true; evento('saiu', 'Saiu para o pagamento (PerfectPay)'); enviar(true); return; }
  resumo.saiu = true;
  evento('saiu', NO_FUNIL ? `Saiu do funil em: ${nomeDe(resumo.etapa).replace('Funil · ', '')}` : `Saiu da página em: ${nomeDe(resumo.secao)}`, NO_FUNIL ? undefined : resumo.pct);
  enviar(true);
});

// ---------- funil /comecar/ ----------
// O funil chama rastro.etapa('f-especie'), rastro.resposta('especie', 'Periquito'), rastro.pagamento().
export const rastro = {
  etapa(id) {
    if (!ETAPAS.some((e) => e.id === id) || resumo.etapa === id) return;
    resumo.funil = true;
    resumo.etapa = id;
    resumo.secao = id;
    if (indiceEtapa(id) > indiceEtapa(resumo.etapaMax)) resumo.etapaMax = id;
    if (!resumo.secoes.includes(id)) resumo.secoes.push(id);
    evento('secao', nomeDe(id));
    enviar();
  },
  resposta(campo, valor, txt) {
    resumo.respostas = { ...resumo.respostas, [campo]: valor };
    if (txt) evento('clique', txt);
  },
  pagamento() {
    resumo.checkout = true;
    resumo.plano = 'completo';
    rastro.etapa('f-pagar');
    evento('clique', 'Clicou em Liberar o Completo por R$ 27,90 (foi para o pagamento)');
    enviar(true);
  },
};

// ---------- começo ----------
const origem = utm.source ? `${utm.source}${utm.campaign ? ` · ${utm.campaign}` : ''}` : ref || 'acesso direto';
const comecoTxt = NO_FUNIL
  ? (veioDe.startsWith('/comecar') ? 'Recarregou o funil' : recarregou ? 'Abriu o funil Montar meu app' : `Entrou direto no funil (${origem})`)
  : (veioDe.startsWith('/comecar') ? 'Voltou do funil para a página' : recarregou ? 'Recarregou a página' : `Entrou na página (${origem})`);
evento('entrou', comecoTxt);
medir();
enviar();

setInterval(() => {
  if (document.visibilityState === 'hidden') return;
  if (fila.length || (mudou && agora() - ultimoEnvio >= A_CADA) || agora() - ultimoEnvio >= PULSO) enviar();
}, A_CADA);
