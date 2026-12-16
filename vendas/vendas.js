// Piu · página de vendas
import { getSpecies, buildChecklist } from '/shared/data.js';

// Dois planos, cada um direto no seu checkout da PerfectPay: o Completo (R$ 27,90)
// e o Só o guia (R$ 17,90), que antes pede a espécie.
// Os parâmetros da URL (utm_*, fbclid...) seguem junto, até o checkout.
const CHECKOUT_COMPLETO = 'https://go.perfectpay.com.br/PPU38CQIGR2'; // plano Completo, R$ 27,90
const CHECKOUT_GUIA = 'https://go.perfectpay.com.br/PPU38CQIGR4'; // plano Só o guia, R$ 17,90

const CHIPS = ['calopsita', 'periquito', 'agapornis', 'canario', 'papagaio', 'ringneck', 'mandarim', 'jandaia'];
const SHORT_NAME = { periquito: 'Periquito', papagaio: 'Papagaio', jandaia: 'Jandaia' };
const NOMES = { calopsita: 'Pipoca', periquito: 'Kiwi', agapornis: 'Lulu', canario: 'Amarelinho', papagaio: 'Louro', ringneck: 'Jade', mandarim: 'Pingo', jandaia: 'Sol' };
const MAX_ITENS = 6;
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SPEECH = {
  sede: 'Tô com sede! 💧',
  fome: 'Cadê minha comidinha? 🥬',
  felicidade: 'Brinca comigo? 🎵',
  saude: 'Quero um solzinho! ☀️',
  limpeza: 'Limpa minha casinha? 🫧',
};

const $ = (id) => document.getElementById(id);
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

function hoje() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------- a ave (mesmo desenho do app) ----------
function birdSVG(sp, mood) {
  const L = { ...sp.look, beakType: ['canario', 'mandarim'].includes(sp.id) ? 'cone' : 'hook' };
  const tail = L.tail === 'long'
    ? `<path d="M86 166 L56 214 Q68 220 80 212 L104 172 Z" fill="${L.wing}"/><path d="M96 168 L80 216 Q92 220 98 210 L110 172 Z" fill="${L.wing}" opacity=".85"/>`
    : `<path d="M86 170 L70 198 Q82 204 94 196 L104 172 Z" fill="${L.wing}"/>`;
  const wingPattern = L.wingPattern ? '<path d="M64 112 q8 6 18 0 M62 126 q9 6 20 0 M64 140 q9 6 20 0 M68 154 q8 6 18 0" stroke="#1F3D18" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>' : '';
  const wingAccent = L.wingAccent ? `<path d="M88 118 Q96 130 92 142 Q84 132 88 118Z" fill="${L.wingAccent}"/>` : '';
  const crest = L.crest ? `<g fill="${L.crest}"><path d="M102 62 Q92 30 108 12 Q104 40 114 60Z"/><path d="M112 60 Q112 28 134 18 Q120 42 122 62Z"/></g>` : '';
  const forehead = L.forehead ? `<path d="M90 70 Q110 48 136 64 Q114 60 92 74Z" fill="${L.forehead}"/>` : '';
  const ring = L.ring ? `<path d="M84 120 Q114 140 148 112" stroke="${L.ring}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M86 125 Q114 145 150 118" stroke="#F48FB1" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>` : '';
  const cheek = L.cheek ? `<circle cx="127" cy="104" r="10" fill="${L.cheek}" opacity=".95"/>` : '';
  const beak = L.beakType === 'cone'
    ? `<path d="M142 86 L164 96 L142 106 Z" fill="${L.beak}"/>`
    : `<path d="M140 86 Q162 86 158 110 Q152 102 140 104 Z" fill="${L.beak}"/><path d="M141 104 Q150 104 152 110 Q146 112 141 108Z" fill="${L.beak}" opacity=".75"/>`;
  const eye = mood === 'happy'
    ? '<path d="M112 89 Q120 79 128 89" stroke="#222" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
    : '<circle cx="120" cy="86" r="7" fill="#222"/><circle cx="122.5" cy="83.5" r="2.4" fill="#fff"/>';
  return `<svg viewBox="0 0 200 222" xmlns="http://www.w3.org/2000/svg">
    ${tail}
    <path d="M88 186 v16 M82 202 h12 M112 186 v16 M106 202 h12" stroke="#B98B6E" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="122" rx="58" ry="66" fill="${L.body}"/>
    <ellipse cx="108" cy="144" rx="36" ry="40" fill="${L.belly}"/>
    <circle cx="114" cy="92" r="34" fill="${L.face}"/>
    ${forehead}${ring}
    <path d="M58 100 Q38 140 66 180 Q98 172 98 128 Q92 100 58 100Z" fill="${L.wing}"/>${wingPattern}${wingAccent}
    ${crest}${cheek}${eye}${beak}
  </svg>`;
}

// ---------- demo do checklist ----------
let especie = 'calopsita';
let itens = [];
let feitos = new Set();

function renderChips() {
  const box = $('especies');
  box.innerHTML = '';
  for (const id of CHIPS) {
    const sp = getSpecies(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'especie';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(id === especie));
    b.tabIndex = id === especie ? 0 : -1;
    b.textContent = SHORT_NAME[id] || sp.name;
    b.dataset.id = id;
    b.addEventListener('click', () => escolher(id, b));
    box.appendChild(b);
  }
  // setas do teclado no grupo de rádio
  box.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = CHIPS.indexOf(especie);
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + CHIPS.length) % CHIPS.length;
    const alvo = box.querySelector(`[data-id="${CHIPS[n]}"]`);
    escolher(CHIPS[n], alvo);
    alvo.focus();
    e.preventDefault();
  });
}

function escolher(id, botao) {
  if (id === especie) return;
  especie = id;
  for (const b of $('especies').children) {
    const on = b.dataset.id === id;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  }
  if (botao && !reduz) botao.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  montar();
}

function montar() {
  const sp = getSpecies(especie);
  const todos = buildChecklist(especie, hoje());
  itens = todos.slice(0, MAX_ITENS);
  feitos = new Set();
  const resto = todos.length - itens.length;

  $('dia').textContent = `${NOMES[especie]} · ${DIAS[new Date().getDay()]}`;
  $('nota').textContent = resto > 0
    ? `Checklist real de hoje para ${sp.name.toLowerCase()}. No app tem mais ${resto} ${resto === 1 ? 'cuidado' : 'cuidados'}, e amanhã a lista muda.`
    : `Checklist real de hoje para ${sp.name.toLowerCase()}. Amanhã a lista muda.`;

  const ul = $('itens');
  ul.innerHTML = '';
  for (const it of itens) {
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `<button type="button" aria-pressed="false"><span class="caixa" aria-hidden="true"><svg viewBox="0 0 30 30"><path d="M5 16 L12 23 L27 5"/></svg></span><span class="txt"><span></span></span></button>`;
    li.querySelector('.txt > span').textContent = it.label;
    li.querySelector('button').addEventListener('click', () => marcar(it, li));
    ul.appendChild(li);
  }
  atualizar();
}

function marcar(it, li) {
  const on = !feitos.has(it.id);
  if (on) feitos.add(it.id); else feitos.delete(it.id);
  li.classList.toggle('feito', on);
  li.querySelector('button').setAttribute('aria-pressed', String(on));
  if (on && navigator.vibrate) navigator.vibrate(12);
  atualizar(on);
}

function atualizar(acabouDeMarcar = false) {
  const sp = getSpecies(especie);
  const total = itens.length;
  const n = feitos.size;
  const pendentes = itens.filter((i) => !feitos.has(i.id));
  const feliz = n === total || n / total >= 0.5;

  $('conta').textContent = `${n} de ${total}`;
  $('ave').innerHTML = birdSVG(sp, feliz ? 'happy' : 'ok');

  let fala;
  if (n === total) fala = 'Te amo! Piu piu! 💚';
  else {
    const ordem = ['sede', 'fome', 'felicidade', 'saude', 'limpeza'];
    const cat = ordem.find((c) => pendentes.some((i) => i.category === c));
    fala = SPEECH[cat] || 'Piu?';
  }
  $('balao').textContent = fala;

  if (acabouDeMarcar && !reduz) {
    const ave = $('ave');
    ave.classList.remove('pula');
    void ave.offsetWidth;
    ave.classList.add('pula');
  }
}

// ---------- checkout ----------
function ligarCheckout() {
  document.querySelectorAll('[data-completo]').forEach((a) => {
    a.href = comUtm(CHECKOUT_COMPLETO).toString();
    // Meta Pixel: o InitiateCheckout é disparado pela própria PerfectPay ao abrir o checkout
    a.addEventListener('click', () => { if (window.fbq) fbq('trackCustom', 'ClicouPagar', { plano: 'completo', value: 27.90, currency: 'BRL' }); });
  });
}

// leva os parâmetros da visita (utm_*, fbclid...) até o checkout
function comUtm(link) {
  const u = new URL(link);
  new URLSearchParams(location.search).forEach((v, k) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
  return u;
}

// ---------- plano Só o guia: escolher a espécie antes de pagar ----------
function linkGuia(especie) {
  if (!CHECKOUT_GUIA) return '#oferta'; // sem link ainda: o botão fica parado
  const u = comUtm(CHECKOUT_GUIA);
  u.searchParams.set('especie', especie);
  return u.toString();
}

function ligarEscolha() {
  const caixa = $('escolha');
  const pagar = $('escolha-pagar');
  const opcoes = [...caixa.querySelectorAll('[data-esp]')];
  let escolhida = '';
  document.querySelectorAll('[data-guia]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    caixa.showModal();
  }));
  opcoes.forEach((b) => b.addEventListener('click', () => {
    escolhida = b.dataset.esp;
    opcoes.forEach((o) => o.setAttribute('aria-checked', String(o === b)));
    pagar.href = linkGuia(escolhida);
    pagar.dataset.especie = escolhida;
    pagar.setAttribute('aria-disabled', 'false');
    pagar.textContent = `Quero o guia ${b.dataset.de}`;
  }));
  pagar.addEventListener('click', (e) => {
    if (!escolhida || !CHECKOUT_GUIA) { e.preventDefault(); if (!escolhida) opcoes[0].focus(); return; }
    if (window.fbq) fbq('trackCustom', 'ClicouPagar', { plano: 'guia', especie: escolhida, value: 17.90, currency: 'BRL' });
  });
  caixa.querySelector('.zoom-fechar').addEventListener('click', () => caixa.close());
  caixa.addEventListener('click', (e) => { if (e.target === caixa) caixa.close(); }); // tocou fora
}

// ---------- esteiras infinitas com as artes do guia ----------
function ligarEsteiras() {
  document.querySelectorAll('.esteira').forEach((esteira) => {
    const trilho = esteira.querySelector('.trilho');
    // duplica as artes para a volta não ter emenda (a animação anda metade do trilho)
    [...trilho.children].forEach((el) => {
      const copia = el.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.tabIndex = -1;
      trilho.appendChild(copia);
    });
    // no celular, segurar o dedo pausa a esteira
    let solta;
    esteira.addEventListener('pointerdown', () => { clearTimeout(solta); esteira.classList.add('pausa'); });
    const soltar = () => { clearTimeout(solta); solta = setTimeout(() => esteira.classList.remove('pausa'), 1200); };
    esteira.addEventListener('pointerup', soltar);
    esteira.addEventListener('pointercancel', soltar);
    esteira.addEventListener('pointerleave', soltar);
  });

  const zoom = $('zoom');
  const img = zoom.querySelector('img');
  document.querySelectorAll('.arte').forEach((b) => b.addEventListener('click', () => {
    img.src = `/vendas/img/guia/g/${b.dataset.g}.webp`;
    img.alt = b.querySelector('img').alt;
    zoom.showModal();
  }));
  zoom.addEventListener('click', () => zoom.close()); // qualquer toque fecha
}

// ---------- VSL: começa sozinha e muda, sem controles; o toque liga o som e volta ao início ----------
function ligarVsl() {
  const box = document.querySelector('.vsl'); if (!box) return;
  const video = box.querySelector('video');
  const tocar = () => { const p = video.play(); if (p) p.catch(() => {}); };
  // só toca quando aparece na tela (economiza dados de quem não rola até ele)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) tocar(); else if (video.muted) video.pause(); }), { threshold: 0.4 }).observe(box);
  } else tocar();
  box.addEventListener('click', () => {
    if (video.muted) {
      video.muted = false; video.loop = false; video.currentTime = 0; tocar();
      box.classList.add('com-som');
      video.dispatchEvent(new Event('vsl-som'));
    } else if (video.paused) tocar(); else video.pause();
  });
}

// ---------- sinais de interesse para o pixel ----------
function ligarSinais() {
  if (!window.fbq) return;
  // assistiu o vídeo da página (ele começa sozinho e mudo; conta quando a pessoa toca para ouvir)
  const video = document.querySelector('.vsl video');
  if (video) video.addEventListener('vsl-som', () => fbq('trackCustom', 'AssistiuVideo'), { once: true });
  // leu até a oferta
  const oferta = $('oferta');
  if (oferta && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { fbq('trackCustom', 'ViuOferta'); io.disconnect(); }
    });
    io.observe(oferta);
  }
  // testou o checklist de demonstração
  const demo = $('demo');
  if (demo) demo.addEventListener('click', () => fbq('trackCustom', 'TestouDemo'), { once: true });
}

// ---------- barra fixa ----------
function ligarBarra() {
  const barra = $('barra');
  const hero = document.querySelector('.hero');
  // some quando a oferta ou o botão final estão na tela
  const zonas = [$('oferta'), document.querySelector('.fim')];
  const visiveis = new Set();
  let passouHero = false;
  const aplicar = () => {
    const on = passouHero && visiveis.size === 0;
    barra.classList.toggle('on', on);
    barra.setAttribute('aria-hidden', String(!on));
    barra.tabIndex = on ? 0 : -1;
  };
  new IntersectionObserver(([e]) => { passouHero = !e.isIntersecting && e.boundingClientRect.top < 0; aplicar(); }).observe(hero);
  const io = new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target); }
    aplicar();
  }, { rootMargin: '0px 0px -25% 0px' });
  zonas.forEach((z) => io.observe(z));
}

if ($('demo')) { renderChips(); montar(); } // o checklist de teste saiu da página
ligarCheckout();
ligarEscolha();
ligarEsteiras();
ligarVsl();
ligarSinais();
ligarBarra();
