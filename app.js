import {
  SPECIES, getSpecies, buildChecklist, CATEGORIES, LESSONS, RECIPES, DANGERS, EXTRAS, notificationFor,
} from './shared/data.js';

// ===========================================================================
// Estado
// ===========================================================================
const STORE_KEY = 'piu.v1';
const ACCESSORIES = [
  { id: 'laco', name: 'Lacinho', em: '🎀', cost: 30 },
  { id: 'chapeu', name: 'Chapéu', em: '🥳', cost: 60 },
  { id: 'oculos', name: 'Óculos', em: '🕶️', cost: 90 },
  { id: 'coroa', name: 'Coroa', em: '👑', cost: 150 },
];

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function defaultState() {
  return {
    userId: uuid(),
    bird: null, // { species, name, color, since }
    days: {}, // 'YYYY-MM-DD': { done: { itemId: ts }, bonus: bool }
    weights: [], // { date, g }
    seeds: 0,
    owned: [],
    equipped: null,
    chat: [], // { role: 'user'|'assistant', content }
    notif: { enabled: false, push: false, lastSlot: '' },
  };
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') {
      const base = defaultState();
      return { ...base, ...raw, notif: { ...base.notif, ...(raw.notif || {}) } };
    }
  } catch { /* estado corrompido: começa de novo */ }
  return defaultState();
}

let state = load();
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));
save();

// ===========================================================================
// Utilidades
// ===========================================================================
const $app = document.getElementById('app');
const $tabbar = document.getElementById('tabbar');

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shiftDate(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + delta));
}

function dateLabel(d = new Date()) {
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

function openSheet(html) {
  document.getElementById('sheet-body').innerHTML = html;
  document.getElementById('sheet').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  document.getElementById('sheet').hidden = true;
  document.getElementById('sheet-body').innerHTML = '';
  document.body.style.overflow = '';
}
document.getElementById('sheet').addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) closeSheet();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

// Markdown bem simples para respostas da IA (o texto é escapado antes)
function md(text) {
  const blocks = esc(text).trim().split(/\n{2,}/);
  const inline = (s) => s
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?]|$)/g, '$1<em>$2</em>')
    .replace(/^#{1,4}\s*(.+)$/gm, '<strong>$1</strong>');
  return blocks.map((b) => {
    const lines = b.split('\n');
    if (lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) {
      return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}</li>`).join('')}</ul>`;
    }
    return `<p>${inline(lines.join('<br>'))}</p>`;
  }).join('');
}

// ===========================================================================
// A ave (SVG)
// ===========================================================================
const HEX = /^#[0-9a-f]{6}$/i;

function birdLook(bird) {
  const sp = getSpecies(bird?.species);
  const look = { ...sp.look };
  if (bird?.color && HEX.test(bird.color) && bird.color.toLowerCase() !== sp.look.body.toLowerCase()) {
    look.body = bird.color;
    if (sp.look.face === sp.look.body) look.face = bird.color;
  }
  look.beakType = ['canario', 'mandarim'].includes(sp.id) ? 'cone' : 'hook';
  return look;
}

function accessorySVG(id) {
  switch (id) {
    case 'laco':
      return '<g><path d="M92 62 L78 50 L80 72 Z" fill="#F06292"/><path d="M92 62 L104 48 L106 70 Z" fill="#F06292"/><circle cx="92" cy="62" r="6" fill="#D81B60"/></g>';
    case 'chapeu':
      return '<g><path d="M96 64 L130 58 L110 16 Z" fill="#7E57C2"/><path d="M101 54 L124 50 M105 42 L119 39 M108 30 L115 28" stroke="#FFD54F" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="15" r="7" fill="#FFD54F"/></g>';
    case 'oculos':
      return '<g fill="rgba(255,255,255,.25)" stroke="#2A2833" stroke-width="4"><circle cx="121" cy="86" r="12"/><path d="M109 84 L92 80" fill="none"/></g>';
    case 'coroa':
      return '<g><path d="M94 62 L92 36 L104 48 L113 30 L121 47 L133 36 L131 60 Z" fill="#F7C948" stroke="#C99B1E" stroke-width="3" stroke-linejoin="round"/><circle cx="113" cy="50" r="4" fill="#EF6A5A"/></g>';
    default:
      return '';
  }
}

function birdSVG(bird, { mood = 'ok', accessory = null } = {}) {
  const L = birdLook(bird);
  const tail = L.tail === 'long'
    ? `<path d="M86 166 L56 214 Q68 220 80 212 L104 172 Z" fill="${L.wing}"/><path d="M96 168 L80 216 Q92 220 98 210 L110 172 Z" fill="${L.wing}" opacity=".85"/>`
    : `<path d="M86 170 L70 198 Q82 204 94 196 L104 172 Z" fill="${L.wing}"/>`;
  const wingPattern = L.wingPattern
    ? `<path d="M64 112 q8 6 18 0 M62 126 q9 6 20 0 M64 140 q9 6 20 0 M68 154 q8 6 18 0" stroke="#1F3D18" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`
    : '';
  const wingAccent = L.wingAccent ? `<path d="M88 118 Q96 130 92 142 Q84 132 88 118Z" fill="${L.wingAccent}"/>` : '';
  const crest = L.crest
    ? `<g fill="${L.crest}"><path d="M102 62 Q92 30 108 12 Q104 40 114 60Z"/><path d="M112 60 Q112 28 134 18 Q120 42 122 62Z"/></g>`
    : '';
  const forehead = L.forehead ? `<path d="M90 70 Q110 48 136 64 Q114 60 92 74Z" fill="${L.forehead}"/>` : '';
  const ring = L.ring ? `<path d="M84 120 Q114 140 148 112" stroke="${L.ring}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M86 125 Q114 145 150 118" stroke="#F48FB1" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>` : '';
  const cheek = L.cheek ? `<circle cx="127" cy="104" r="10" fill="${L.cheek}" opacity=".95"/>` : '';
  const beak = L.beakType === 'cone'
    ? `<path d="M142 86 L164 96 L142 106 Z" fill="${L.beak}"/>`
    : `<path d="M140 86 Q162 86 158 110 Q152 102 140 104 Z" fill="${L.beak}"/><path d="M141 104 Q150 104 152 110 Q146 112 141 108Z" fill="${L.beak}" opacity=".75"/>`;
  let eye;
  if (mood === 'great' || mood === 'happy') {
    eye = '<path d="M112 89 Q120 79 128 89" stroke="#222" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
  } else if (mood === 'sad') {
    eye = `<circle cx="120" cy="88" r="6.5" fill="#222"/><circle cx="122" cy="86" r="2" fill="#fff"/><path d="M111 86 Q120 77 130 84 L130 80 L111 80 Z" fill="${L.face}"/><path d="M111 84 L130 82" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>`;
  } else if (mood === 'sleep') {
    eye = '<path d="M112 86 Q120 93 128 86" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>';
  } else {
    eye = '<g class="bird-eye-open"><circle cx="120" cy="86" r="7" fill="#222"/><circle cx="122.5" cy="83.5" r="2.4" fill="#fff"/></g>';
  }
  const fluff = mood === 'sad' ? ' transform="translate(100 130) scale(1.06) translate(-100 -130)"' : '';
  return `<svg viewBox="0 0 200 222" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <g class="bird-body">
      ${tail}
      <path d="M88 186 v16 M82 202 h12 M112 186 v16 M106 202 h12" stroke="#B98B6E" stroke-width="5" stroke-linecap="round"/>
      <g${fluff}>
        <ellipse cx="100" cy="122" rx="58" ry="66" fill="${L.body}"/>
        <ellipse cx="108" cy="144" rx="36" ry="40" fill="${L.belly}"/>
        <circle cx="114" cy="92" r="34" fill="${L.face}"/>
        ${forehead}${ring}
        <g class="bird-wing"><path d="M58 100 Q38 140 66 180 Q98 172 98 128 Q92 100 58 100Z" fill="${L.wing}"/>${wingPattern}${wingAccent}</g>
      </g>
      ${crest}${cheek}${eye}${beak}
      ${accessory ? accessorySVG(accessory) : ''}
    </g>
  </svg>`;
}

// ===========================================================================
// Checklist e estatísticas
// ===========================================================================
function getDay(key) {
  if (!state.days[key]) state.days[key] = { done: {}, bonus: false };
  return state.days[key];
}

function todayInfo(key = dateKey()) {
  const items = buildChecklist(state.bird.species, key);
  const day = state.days[key] || { done: {} };
  const doneItems = items.filter((i) => day.done[i.id]);
  const pending = items.filter((i) => !day.done[i.id]);
  return { key, items, day, doneCount: doneItems.length, total: items.length, pending };
}

function computeStats(info) {
  const out = {};
  for (const cat of Object.keys(CATEGORIES)) {
    const inCat = info.items.filter((i) => i.category === cat);
    const done = inCat.filter((i) => info.day.done[i.id]).length;
    out[cat] = inCat.length ? Math.round(12 + (88 * done) / inCat.length) : 100;
  }
  return out;
}

function isComplete(key) {
  if (!state.bird) return false;
  const items = buildChecklist(state.bird.species, key);
  const day = state.days[key];
  return !!day && items.every((i) => day.done[i.id]);
}

function streak() {
  let key = dateKey();
  if (!isComplete(key)) key = shiftDate(key, -1);
  let n = 0;
  while (isComplete(key) && n < 3650) { n++; key = shiftDate(key, -1); }
  return n;
}

function moodFor(info) {
  const h = new Date().getHours();
  const pct = info.total ? info.doneCount / info.total : 0;
  if ((h >= 21 || h < 6) && pct >= 0.7) return 'sleep';
  if (pct >= 1) return 'great';
  if (pct >= 0.6) return 'happy';
  if (pct >= 0.3 || h < 12) return 'ok';
  return 'sad';
}

const SPEECH = {
  sede: 'Tô com sede! Troca minha água? 💧',
  fome: 'Cadê minha comidinha? 🥬',
  felicidade: 'Brinca comigo? 🎵',
  limpeza: 'Minha casinha tá precisando de um trato…',
  saude: 'Quero um solzinho! ☀️',
};

function speechFor(info, mood) {
  if (mood === 'sleep') return 'Zzz… boa noite! 🌙';
  if (info.doneCount === info.total) return `Te amo! Piu piu! 💚`;
  const order = ['sede', 'fome', 'felicidade', 'saude', 'limpeza'];
  const cat = order.find((c) => info.pending.some((i) => i.category === c));
  return SPEECH[cat] || 'Piu?';
}

function toggleItem(id, forceOn = false) {
  const key = dateKey();
  const day = getDay(key);
  if (day.done[id] && !forceOn) {
    delete day.done[id];
    state.seeds = Math.max(0, state.seeds - 5);
  } else if (!day.done[id]) {
    day.done[id] = Date.now();
    state.seeds += 5;
  }
  const info = todayInfo(key);
  let celebrate = false;
  if (info.doneCount === info.total && !day.bonus) {
    day.bonus = true;
    state.seeds += 20;
    celebrate = true;
  }
  save();
  syncServer();
  renderHome();
  if (celebrate) {
    toast(`Checklist completo! +20 sementes 🌾 ${state.bird.name} está radiante!`);
    hopBird(8);
  }
}

// ===========================================================================
// Telas
// ===========================================================================
let currentTab = 'home';
let onbStep = 'species';
const onbDraft = { species: null, name: '', color: '' };

function setTab(tab) {
  if (!['home', 'vet', 'learn', 'guia', 'profile'].includes(tab)) tab = 'home';
  currentTab = tab;
  for (const b of $tabbar.querySelectorAll('.tab')) b.classList.toggle('is-active', b.dataset.tab === tab);
  if (location.hash !== `#${tab}`) history.replaceState(null, '', `#${tab}`);
  render();
  window.scrollTo({ top: 0 });
}
$tabbar.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (b) setTab(b.dataset.tab);
});
window.addEventListener('hashchange', () => {
  const t = location.hash.slice(1);
  if (state.bird && t && t !== currentTab) setTab(t);
});

function render() {
  if (!state.bird) {
    $tabbar.hidden = true;
    $app.classList.add('no-tabs');
    return renderOnboarding();
  }
  $tabbar.hidden = false;
  $app.classList.remove('no-tabs');
  ({ home: renderHome, vet: renderVet, learn: renderLearn, guia: renderGuia, profile: renderProfile })[currentTab]();
}

// ---------------------------------------------------------------------------
// Onboarding
// ---------------------------------------------------------------------------
function renderOnboarding() {
  if (onbStep === 'species') {
    $app.innerHTML = `
      <div class="onb-hero">
        <div class="onb-logo">${birdSVG({ species: 'calopsita' }, { mood: 'happy' })}</div>
        <h1>Qual é a sua ave?</h1>
        <p>Ela vai virar seu bichinho aqui no app. Cuidando dela na vida real, ela fica feliz aqui também.</p>
      </div>
      <div class="species-grid" role="listbox" aria-label="Espécies">
        ${SPECIES.map((s) => `
          <button class="species-card ${onbDraft.species === s.id ? 'is-selected' : ''}" data-species="${s.id}" role="option" aria-selected="${onbDraft.species === s.id}">
            ${birdSVG({ species: s.id }, { mood: 'ok' })}
            <strong>${esc(s.name)}</strong>
            <small>${esc(s.sci || 'Escolha a cor depois')}</small>
          </button>`).join('')}
      </div>
      <div class="onb-footer"><button class="btn block" id="onb-next" ${onbDraft.species ? '' : 'disabled'}>Continuar</button></div>`;
    $app.querySelector('.species-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-species]');
      if (!card) return;
      onbDraft.species = card.dataset.species;
      onbDraft.color = getSpecies(onbDraft.species).look.body;
      renderOnboarding();
    });
    document.getElementById('onb-next').addEventListener('click', () => { onbStep = 'name'; renderOnboarding(); window.scrollTo({ top: 0 }); });
    return;
  }

  if (onbStep === 'name') {
    const sp = getSpecies(onbDraft.species);
    $app.innerHTML = `
      <button class="btn ghost small" id="onb-back">← Trocar espécie</button>
      <div class="onb-preview" id="onb-preview">${birdSVG({ species: sp.id, color: onbDraft.color }, { mood: 'happy' })}</div>
      <div class="card stack">
        <h2>Como ela se chama?</h2>
        <label class="field"><span>Nome</span><input class="input" id="onb-name" maxlength="24" placeholder="Ex.: Pipoca" value="${esc(onbDraft.name)}" autocomplete="off"></label>
        <label class="field"><span>Cor principal das penas</span><input type="color" class="input" id="onb-color" value="${esc(onbDraft.color)}" style="height:52px;padding:6px"></label>
        <p class="small muted">${esc(sp.name)}${sp.size ? ` · ${esc(sp.size)}` : ''}${sp.life ? ` · vive ${esc(sp.life)}` : ''}</p>
      </div>
      <div class="onb-footer"><button class="btn block" id="onb-next" ${onbDraft.name.trim() ? '' : 'disabled'}>Continuar</button></div>`;
    const name = document.getElementById('onb-name');
    const next = document.getElementById('onb-next');
    name.addEventListener('input', () => { onbDraft.name = name.value; next.disabled = !name.value.trim(); });
    document.getElementById('onb-color').addEventListener('input', (e) => {
      onbDraft.color = e.target.value;
      document.getElementById('onb-preview').innerHTML = birdSVG({ species: sp.id, color: onbDraft.color }, { mood: 'happy' });
    });
    document.getElementById('onb-back').addEventListener('click', () => { onbStep = 'species'; renderOnboarding(); });
    next.addEventListener('click', () => { onbStep = 'notif'; renderOnboarding(); });
    name.focus();
    return;
  }

  // notif
  const draftBird = { species: onbDraft.species, color: onbDraft.color, name: onbDraft.name.trim() };
  $app.innerHTML = `
    <div class="onb-preview">${birdSVG(draftBird, { mood: 'great' })}</div>
    <div class="card stack">
      <h2>Quer lembretes?</h2>
      <p>O Piu avisa quando o checklist de <strong>${esc(draftBird.name)}</strong> não estiver completo (às 18h e 20h) e manda uma dica de cuidado a cada 2 horas, das 8h às 20h.</p>
      ${isIOS && !isStandalone ? '<p class="disclaimer">No iPhone, as notificações só funcionam depois de adicionar o app à Tela de Início (botão Compartilhar → "Adicionar à Tela de Início").</p>' : ''}
      <button class="btn block" id="onb-notif">Ativar notificações</button>
      <button class="btn ghost block" id="onb-skip">Agora não</button>
    </div>`;
  const finish = () => {
    state.bird = { ...draftBird, since: dateKey() };
    save();
    currentTab = 'home';
    render();
  };
  document.getElementById('onb-notif').addEventListener('click', async () => {
    state.bird = { ...draftBird, since: dateKey() };
    save();
    await enableNotifications();
    finish();
  });
  document.getElementById('onb-skip').addEventListener('click', finish);
}

// ---------------------------------------------------------------------------
// Home: a ave + checklist
// ---------------------------------------------------------------------------
const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function renderHome() {
  if (currentTab !== 'home') return;
  const sp = getSpecies(state.bird.species);
  const info = todayInfo();
  const stats = computeStats(info);
  const mood = moodFor(info);
  const h = new Date().getHours();
  const night = h >= 19 || h < 6;
  const pct = info.total ? info.doneCount / info.total : 0;
  const C = 2 * Math.PI * 26;
  const openWhy = new Set([...$app.querySelectorAll('.why:not([hidden])')].map((el) => el.dataset.for));

  $app.innerHTML = `
    <header class="topbar">
      <div>
        <h1>${esc(state.bird.name)}</h1>
        <div class="sub">${esc(sp.name)} · ${esc(dateLabel())}</div>
      </div>
      <div class="badges">
        <span class="chip sun" title="Dias seguidos com checklist completo">🔥 ${streak()}</span>
        <span class="chip" title="Sementes para trocar por acessórios">🌾 ${state.seeds}</span>
      </div>
    </header>

    <section class="stage ${night ? 'night' : ''} mood-${mood}">
      <div class="sun-disc"></div><div class="cloud c1"></div><div class="cloud c2"></div>
      <div class="ground"></div><div class="perch"></div>
      <div class="speech" id="speech">${esc(speechFor(info, mood))}</div>
      <button class="bird-wrap" id="bird" aria-label="Fazer carinho em ${esc(state.bird.name)}">${birdSVG(state.bird, { mood, accessory: state.equipped })}</button>
    </section>

    <div class="stats">
      ${Object.entries(CATEGORIES).map(([k, c]) => {
        const v = stats[k];
        return `<div class="stat" title="${esc(c.label)}: ${v}%"><div class="ico" aria-hidden="true">${c.icon}</div><div class="lbl">${esc(c.label)}</div>
          <div class="meter" role="meter" aria-label="${esc(c.label)}" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><i class="${v < 40 ? 'low' : v < 75 ? 'mid' : ''}" style="width:${v}%"></i></div></div>`;
      }).join('')}
    </div>

    <div class="card progress-card">
      <svg class="ring" viewBox="0 0 64 64" aria-hidden="true">
        <circle class="bg" cx="32" cy="32" r="26"/>
        <circle class="fg" cx="32" cy="32" r="26" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/>
        <text x="32" y="38" text-anchor="middle">${Math.round(pct * 100)}%</text>
      </svg>
      <div>
        <strong>Cuidados de hoje</strong>
        <p class="small muted">${info.doneCount} de ${info.total} feitos. O checklist muda todo dia conforme o que ${esc(state.bird.name)} mais precisa.</p>
      </div>
    </div>

    <h2 class="section-title">Checklist de hoje</h2>
    <ul class="checklist">
      ${info.items.map((it) => {
        const done = !!info.day.done[it.id];
        const lastW = state.weights.find((w) => w.date === info.key);
        return `<li class="check-item ${done ? 'is-done' : ''}">
          <div class="check-row">
            <button class="check-box" data-toggle="${it.id}" aria-pressed="${done}" aria-label="${done ? 'Desmarcar' : 'Marcar'}: ${esc(it.label)}">${CHECK_SVG}</button>
            <span class="check-ico" aria-hidden="true">${it.icon}</span>
            <div class="check-text">
              <strong>${esc(it.label)}</strong>
              <button class="why-btn" data-why="${it.id}" aria-expanded="${openWhy.has(it.id)}">Por que isso importa?</button>
            </div>
          </div>
          <div class="why" data-for="${it.id}" ${openWhy.has(it.id) ? '' : 'hidden'}>${esc(it.why)}</div>
          ${it.input === 'grams' ? `<form class="weight-row" data-weight>
              <input class="input" type="number" inputmode="decimal" min="5" max="2000" step="0.5" placeholder="Peso (g)" value="${lastW ? esc(lastW.g) : ''}" aria-label="Peso em gramas" required>
              <button class="btn small" type="submit">Salvar</button></form>` : ''}
        </li>`;
      }).join('')}
    </ul>
    ${info.doneCount === info.total ? `<div class="complete-banner">🎉 Tudo feito hoje! ${esc(state.bird.name)} agradece. Volte amanhã para o novo checklist.</div>` : ''}
    ${!state.notif.enabled ? `<div class="card stack" style="margin-top:14px"><strong>Ative os lembretes 🔔</strong><p class="small muted">Receba um aviso se o checklist não estiver completo e dicas a cada 2 horas.</p><button class="btn ghost" id="home-notif">Ativar notificações</button></div>` : ''}
  `;

  $app.querySelector('.checklist').addEventListener('click', (e) => {
    const t = e.target.closest('[data-toggle]');
    if (t) return toggleItem(t.dataset.toggle);
    const w = e.target.closest('[data-why]');
    if (w) {
      const box = $app.querySelector(`.why[data-for="${w.dataset.why}"]`);
      box.hidden = !box.hidden;
      w.setAttribute('aria-expanded', String(!box.hidden));
    }
  });
  const wf = $app.querySelector('[data-weight]');
  if (wf) {
    wf.addEventListener('submit', (e) => {
      e.preventDefault();
      const g = parseFloat(wf.querySelector('input').value.replace(',', '.'));
      if (!(g > 0 && g < 3000)) return toast('Digite o peso em gramas.');
      const key = dateKey();
      state.weights = state.weights.filter((x) => x.date !== key).concat({ date: key, g }).slice(-60);
      save();
      toast(`Peso salvo: ${g} g`);
      toggleItem('peso', true);
    });
  }
  document.getElementById('bird').addEventListener('click', petBird);
  const hn = document.getElementById('home-notif');
  if (hn) hn.addEventListener('click', async () => { await enableNotifications(); renderHome(); });
}

const CHIRPS = ['Piu!', 'Piu piu! 💚', 'Prrrr…', 'Fiu-fiu! 🎶', 'Mais carinho!', 'Hihi!'];
function petBird(e) {
  hopBird(1);
  const stage = document.querySelector('.stage');
  const speech = document.getElementById('speech');
  if (speech) speech.textContent = CHIRPS[Math.floor(Math.random() * CHIRPS.length)];
  const heart = document.createElement('span');
  heart.className = 'float-heart';
  heart.textContent = ['💚', '💛', '🧡', '✨'][Math.floor(Math.random() * 4)];
  const r = stage.getBoundingClientRect();
  heart.style.left = `${(e?.clientX ?? r.left + r.width / 2) - r.left - 10}px`;
  heart.style.top = `${(e?.clientY ?? r.top + r.height / 2) - r.top - 20}px`;
  stage.appendChild(heart);
  setTimeout(() => heart.remove(), 1300);
}

function hopBird(times = 1) {
  const el = document.getElementById('bird');
  if (!el) return;
  let n = 0;
  const go = () => {
    el.classList.remove('hop');
    void el.offsetWidth;
    el.classList.add('hop');
    if (++n < times) setTimeout(go, 520);
  };
  go();
}

// ---------------------------------------------------------------------------
// Vet IA
// ---------------------------------------------------------------------------
let vetBusy = false;
let pendingPhoto = null; // { full, thumb } em data URL JPEG, enviada junto com a próxima pergunta
const PHOTO_DEFAULT_Q = 'O que você vê nesta foto? Está tudo bem com ela?';

// Reduz a foto no próprio celular: uma versão para a IA e uma miniatura para o histórico
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Não consegui abrir essa imagem. Tente outra foto.'));
      i.src = url;
    });
    const draw = (max, q) => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s);
      c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', q);
    };
    return { full: draw(1280, 0.85), thumb: draw(360, 0.7) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const SUGGESTIONS = [
  'Minha ave está arrepiada e quieta. O que pode ser?',
  'Quais frutas e verduras posso dar?',
  'Ela está arrancando as penas, por quê?',
  'Como saber se é macho ou fêmea?',
  'Quanto tempo de banho de sol por dia?',
];

function renderVet() {
  if (currentTab !== 'vet') return;
  const name = state.bird.name;
  $app.innerHTML = `
    <div class="vet-head">
      <div class="vet-avatar" aria-hidden="true">🩺</div>
      <div><h1>Dra. Pena</h1><p class="small muted">IA especialista em aves · conhece ${esc(name)}</p></div>
      ${state.chat.length ? '<button class="btn ghost small" id="vet-clear" style="margin-left:auto">Nova conversa</button>' : ''}
    </div>
    <p class="disclaimer">⚠️ A IA ajuda com orientações, mas não substitui consulta presencial. Ave arrepiada, no fundo da gaiola, com respiração difícil ou sangramento: procure um veterinário de aves hoje.</p>
    <div class="chat" id="chat">
      ${state.chat.length ? '' : `<div class="msg assistant"><p>Oi! Eu sou a Dra. Pena 🪶. Pode me perguntar qualquer coisa sobre ${esc(name)}: alimentação, comportamento, saúde, gaiola, banho…</p><p>Se quiser, toque no 📷 e mande uma foto dela, das fezes ou da gaiola, contando o que está acontecendo.</p></div>`}
      ${state.chat.map((m) => `<div class="msg ${m.role}">${m.thumb ? `<img class="msg-photo" src="${esc(m.thumb)}" alt="Foto enviada">` : ''}${m.role === 'assistant' ? md(m.content) : esc(m.content)}</div>`).join('')}
    </div>
    ${state.chat.length ? '' : `<div class="suggestions">${SUGGESTIONS.map((s) => `<button class="chip" data-suggest="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
    ${pendingPhoto ? `<div class="photo-prev"><img src="${esc(pendingPhoto.thumb)}" alt="Foto que será enviada"><span class="small muted">Foto pronta. Conte o que está acontecendo e envie.</span><button class="btn ghost small" type="button" id="photo-remove" aria-label="Remover foto">✕</button></div>` : ''}
    <form class="composer" id="composer">
      <label class="btn ghost attach" aria-label="Enviar foto da ave" title="Enviar foto">📷<input type="file" accept="image/*" id="vet-photo" hidden></label>
      <textarea class="input" id="vet-input" rows="1" maxlength="2000" placeholder="${pendingPhoto ? 'Descreva o problema…' : 'Escreva sua dúvida…'}" aria-label="Sua pergunta"></textarea>
      <button class="btn" type="submit" aria-label="Enviar" ${vetBusy ? 'disabled' : ''}>➤</button>
    </form>`;
  const input = document.getElementById('vet-input');
  const form = document.getElementById('composer');
  document.getElementById('vet-photo').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const typed = input.value;
    try {
      pendingPhoto = await shrinkPhoto(file);
    } catch (err) {
      alert(err.message);
    }
    renderVet();
    const inp = document.getElementById('vet-input');
    inp.value = typed;
    inp.focus();
  });
  document.getElementById('photo-remove')?.addEventListener('click', () => {
    const typed = input.value;
    pendingPhoto = null;
    renderVet();
    document.getElementById('vet-input').value = typed;
  });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 140)}px`; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !window.matchMedia('(pointer: coarse)').matches) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim() || (pendingPhoto ? PHOTO_DEFAULT_Q : '');
    if (text && !vetBusy) askVet(text);
  });
  $app.querySelector('.suggestions')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-suggest]');
    if (b && !vetBusy) askVet(b.dataset.suggest);
  });
  document.getElementById('vet-clear')?.addEventListener('click', () => { state.chat = []; save(); renderVet(); });
  scrollChat();
}

function scrollChat() {
  requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
}

async function askVet(text) {
  vetBusy = true;
  const photo = pendingPhoto;
  pendingPhoto = null;
  state.chat.push(photo ? { role: 'user', content: text, thumb: photo.thumb } : { role: 'user', content: text });
  save();
  renderVet();
  const chat = document.getElementById('chat');
  const bubble = document.createElement('div');
  bubble.className = 'msg assistant';
  bubble.innerHTML = '<span class="typing" aria-label="Digitando"><span></span><span></span><span></span></span>';
  chat.appendChild(bubble);
  scrollChat();

  const info = todayInfo();
  const sp = getSpecies(state.bird.species);
  const lastWeights = state.weights.slice(-4).map((w) => `${w.date}: ${w.g} g`);
  let answer = '';
  let failedText = '';
  try {
    const res = await fetch('/api/vet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // fotos antigas viram só uma anotação; a foto nova vai inteira em "image"
        messages: state.chat.slice(-20).map((m, i, arr) => ({
          role: m.role,
          content: m.thumb && i < arr.length - 1 ? `[o tutor enviou uma foto aqui]\n${m.content}` : m.content,
        })),
        image: photo ? photo.full : undefined,
        bird: { name: state.bird.name, species: sp.name, sci: sp.sci, since: state.bird.since, weights: lastWeights },
        today: { done: info.items.filter((i) => info.day.done[i.id]).map((i) => i.label), pending: info.pending.map((i) => i.label) },
      }),
    });
    if (!res.ok || !res.body) {
      let msg = 'Não consegui falar com a Dra. Pena agora.';
      try { msg = (await res.json()).error || msg; } catch { /* corpo não-JSON */ }
      throw new Error(msg);
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      answer += dec.decode(value, { stream: true });
      bubble.innerHTML = md(answer);
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 160) window.scrollTo({ top: document.body.scrollHeight });
    }
    answer += dec.decode();
    if (!answer.trim()) throw new Error('A resposta veio vazia. Tente de novo.');
    state.chat.push({ role: 'assistant', content: answer.trim() });
    save();
  } catch (err) {
    bubble.className = 'msg error';
    bubble.textContent = (err && err.message) || 'Algo deu errado.';
    if (err instanceof TypeError) bubble.textContent = 'Sem conexão com o servidor. Verifique sua internet.';
    bubble.textContent += ' Sua pergunta voltou para a caixa de texto para tentar de novo.';
    // Tira a pergunta sem resposta do histórico e devolve para o campo de texto
    if (state.chat[state.chat.length - 1]?.content === text) { state.chat.pop(); save(); }
    failedText = text === PHOTO_DEFAULT_Q && photo ? '' : text;
    if (photo) pendingPhoto = photo;
  } finally {
    vetBusy = false;
    if (currentTab === 'vet' && photo && pendingPhoto === photo) {
      // a foto volta para a prévia; redesenha a tela e mantém o aviso de erro no fim da conversa
      const errText = bubble.textContent;
      renderVet();
      const err = document.createElement('div');
      err.className = 'msg error';
      err.textContent = errText;
      document.getElementById('chat').appendChild(err);
    }
    if (currentTab === 'vet') {
      const btn = document.querySelector('#composer button[type="submit"]');
      if (btn) btn.disabled = false;
      const inp = document.getElementById('vet-input');
      if (inp) { inp.value = failedText; inp.style.height = 'auto'; }
    }
    scrollChat();
  }
}

// ---------------------------------------------------------------------------
// Aprender: aulas, receitas e cuidados
// ---------------------------------------------------------------------------
let learnSeg = 'aulas';

function youTubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function renderLearn() {
  if (currentTab !== 'learn') return;
  const thumbs = ['#E3F3E9', '#FFF1C7', '#FDE6E2', '#E3EEFB'];
  let list = '';
  if (learnSeg === 'aulas') {
    list = LESSONS.map((l, i) => `
      <button class="card list-card" data-lesson="${l.id}">
        <span class="list-thumb" style="background:${thumbs[i % 4]}" aria-hidden="true">${l.icon || ['🎓', '🔬', '🚨', '☀️'][i % 4]}</span>
        <span><h3>${esc(l.title)}</h3><span class="small muted">${esc(l.level)} · ${esc(l.duration)}${l.videoUrl ? ' · vídeo' : ''}</span></span>
      </button>`).join('');
  } else if (learnSeg === 'receitas') {
    list = RECIPES.map((r, i) => `
      <button class="card list-card" data-recipe="${r.id}">
        <span class="list-thumb" style="background:${thumbs[(i + 1) % 4]}" aria-hidden="true">${r.icon || ['🥚', '🍢', '🌱', '🧊'][i % 4]}</span>
        <span><h3>${esc(r.title)}</h3><span class="small muted">${esc(r.time)}</span></span>
      </button>`).join('');
  } else {
    list = `<div class="card">${DANGERS.map((d) => `<div class="danger-item"><span aria-hidden="true">🚫</span><div><strong>${esc(d.name)}</strong><p class="small muted">${esc(d.why)}</p></div></div>`).join('')}</div>`;
  }
  $app.innerHTML = `
    <header class="topbar"><div><h1>Aprender</h1><div class="sub">Aulas, receitas e o que evitar</div></div></header>
    <div class="segmented" role="tablist">
      ${[['aulas', 'Aulas'], ['receitas', 'Receitas'], ['evitar', 'Perigos']].map(([k, l]) => `<button role="tab" aria-selected="${learnSeg === k}" class="${learnSeg === k ? 'is-active' : ''}" data-seg="${k}">${l}</button>`).join('')}
    </div>
    <div>${list}</div>`;
}

$app.addEventListener('click', (e) => {
  if (state.bird && currentTab === 'learn') learnClick(e);
});

function learnClick(e) {
  const seg = e.target.closest('[data-seg]');
  if (seg) { learnSeg = seg.dataset.seg; renderLearn(); return; }
  const l = e.target.closest('[data-lesson]');
  if (l) {
    const lesson = LESSONS.find((x) => x.id === l.dataset.lesson);
    const vid = youTubeId(lesson.videoUrl);
    openSheet(`<div class="sheet-body stack">
      <h2>${esc(lesson.title)}</h2>
      <p class="small muted">${esc(lesson.level)} · ${esc(lesson.duration)}</p>
      ${vid ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${vid}" title="${esc(lesson.title)}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : '<div class="video-placeholder">🎬 Vídeo em breve</div>'}
      ${lesson.body.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>`);
    return;
  }
  const r = e.target.closest('[data-recipe]');
  if (r) {
    const rec = RECIPES.find((x) => x.id === r.dataset.recipe);
    openSheet(`<div class="sheet-body stack">
      <h2>${esc(rec.title)}</h2>
      <p class="small muted">⏱️ ${esc(rec.time)} · ${esc(rec.forWhom)}</p>
      <div class="card"><strong>Ingredientes</strong><ul>${rec.ingredients.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
      <div class="card"><strong>Modo de preparo</strong><ol>${rec.steps.map((i) => `<li>${esc(i)}</li>`).join('')}</ol></div>
      <p class="disclaimer">⚠️ ${esc(rec.warning)}</p>
    </div>`);
  }
}

// ---------------------------------------------------------------------------
// Guia: os 78 guias visuais (doenças, receitas, brinquedos, cuidados, espécies)
// O catálogo (com miniaturas) e a página inteira de cada guia são carregados
// sob demanda, para o app abrir leve.
// ---------------------------------------------------------------------------
let guiaCatalogo = null;
let guiaCat = 'todos';
let guiaEsp = 'todas';
let guiaBusca = '';
let guiaListaAtual = [];

const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

async function renderGuia() {
  if (currentTab !== 'guia') return;
  if (!guiaCatalogo) {
    $app.innerHTML = `
      <header class="topbar"><div><h1>Guia</h1><div class="sub">78 guias visuais em desenho</div></div></header>
      <div class="card" style="text-align:center;padding:28px">📖<br><strong>Carregando os guias…</strong></div>`;
    try {
      guiaCatalogo = await import('./guia/catalogo.js');
    } catch {
      if (currentTab === 'guia') {
        $app.innerHTML = `
          <header class="topbar"><div><h1>Guia</h1><div class="sub">78 guias visuais em desenho</div></div></header>
          <div class="card stack"><strong>Não consegui carregar os guias.</strong>
          <p class="small muted">Verifique sua internet e tente de novo.</p>
          <button class="btn ghost" id="guia-retry">Tentar de novo</button></div>`;
        document.getElementById('guia-retry').addEventListener('click', renderGuia);
      }
      return;
    }
    if (currentTab !== 'guia') return;
  }
  const { GUIA_CATEGORIAS, GUIA_ESPECIES } = guiaCatalogo;
  $app.innerHTML = `
    <header class="topbar"><div><h1>Guia</h1><div class="sub">78 guias visuais: doenças, receitas, brinquedos, cuidados e espécies</div></div></header>
    <label class="guia-busca"><span aria-hidden="true">🔎</span>
      <input class="input" id="guia-q" type="search" placeholder="Buscar um guia… ex.: sarna, farinhada, banho" value="${esc(guiaBusca)}" autocomplete="off" aria-label="Buscar um guia">
    </label>
    <div class="guia-chips" role="tablist" aria-label="Categoria">
      <button class="guia-chip ${guiaCat === 'todos' ? 'is-active' : ''}" data-gcat="todos">Todos</button>
      <button class="guia-chip ${guiaCat === 'extras' ? 'is-active' : ''}" data-gcat="extras">⭐ Guias extras</button>
      ${GUIA_CATEGORIAS.map((c) => `<button class="guia-chip ${guiaCat === c.id ? 'is-active' : ''}" data-gcat="${c.id}">${c.icon} ${esc(c.label)}</button>`).join('')}
    </div>
    <div class="guia-chips" role="tablist" aria-label="Espécie">
      <button class="guia-chip esp ${guiaEsp === 'todas' ? 'is-active' : ''}" data-gesp="todas">Todas as espécies</button>
      ${GUIA_ESPECIES.map((s) => `<button class="guia-chip esp ${guiaEsp === s.id ? 'is-active' : ''}" data-gesp="${s.id}">${esc(s.label)}</button>`).join('')}
    </div>
    <p class="small muted" id="guia-count" style="margin:2px 4px 10px"></p>
    <div id="guia-list"></div>
    <p class="disclaimer" style="margin-top:16px">⚠️ Os guias ajudam a reconhecer sinais e a cuidar melhor, mas não substituem o veterinário de aves. Viu sinais de doença? Procure atendimento hoje.</p>`;
  document.getElementById('guia-q').addEventListener('input', (e) => { guiaBusca = e.target.value; updateGuiaList(); });
  $app.querySelectorAll('[data-gcat]').forEach((b) => b.addEventListener('click', () => { guiaCat = b.dataset.gcat; renderGuia(); }));
  $app.querySelectorAll('[data-gesp]').forEach((b) => b.addEventListener('click', () => { guiaEsp = b.dataset.gesp; renderGuia(); }));
  updateGuiaList();
}

function guiaFiltrados() {
  const q = semAcento(guiaBusca.trim());
  return guiaCatalogo.GUIAS.filter((g) =>
    (guiaCat === 'todos' || g.cat === guiaCat) &&
    (guiaEsp === 'todas' || g.esp === guiaEsp || g.esp === 'geral') &&
    (!q || semAcento(g.titulo).includes(q)));
}

function guiaCard(g) {
  const esp = guiaCatalogo.GUIA_ESPECIES.find((s) => s.id === g.esp);
  return `<button class="guia-card" data-guia="${g.id}">
    <img src="${g.thumb}" alt="" loading="lazy">
    <span class="guia-card-titulo">${esc(g.titulo)}</span>
    <span class="guia-card-meta">${esp ? esc(esp.label) : 'Todas as espécies'}</span>
  </button>`;
}

// Guias extras (order bumps): páginas completas em /extras/<id>/
function extrasFiltrados() {
  if (guiaCat !== 'todos' && guiaCat !== 'extras') return [];
  const q = semAcento(guiaBusca.trim());
  return EXTRAS.filter((x) => !q || semAcento(`${x.title} ${x.sub} ${x.busca}`).includes(q));
}

function extrasHTML(extras) {
  if (!extras.length) return '';
  return `<h2 class="section-title">⭐ Guias extras <span class="small muted">(${extras.length})</span></h2>
    <div class="guia-grid">${extras.map((x) => `<a class="guia-card extra-card" href="/extras/${x.id}/">
      <img src="/extras/capas/${x.id}.webp" alt="" width="430" height="640">
      <span class="guia-card-titulo">${esc(x.title)}</span>
      <span class="guia-card-meta">${esc(x.sub)}</span>
    </a>`).join('')}</div>`;
}

function updateGuiaList() {
  const box = document.getElementById('guia-list');
  if (!box) return;
  const lista = guiaFiltrados();
  guiaListaAtual = lista;
  const extras = extrasFiltrados();
  const total = lista.length + extras.length;
  const count = document.getElementById('guia-count');
  if (count) count.textContent = total === 1 ? '1 guia' : `${total} guias`;
  if (!total) {
    box.innerHTML = '<div class="card" style="text-align:center;padding:24px">Nenhum guia encontrado.<br><span class="small muted">Tente outra palavra ou limpe os filtros.</span></div>';
    return;
  }
  // Sem filtro de categoria, mostra separado por categoria.
  if (guiaCat === 'todos' && !guiaBusca.trim()) {
    box.innerHTML = extrasHTML(extras) + guiaCatalogo.GUIA_CATEGORIAS.map((c) => {
      const itens = lista.filter((g) => g.cat === c.id);
      if (!itens.length) return '';
      return `<h2 class="section-title">${c.icon} ${esc(c.label)} <span class="small muted">(${itens.length})</span></h2>
        <div class="guia-grid">${itens.map(guiaCard).join('')}</div>`;
    }).join('');
  } else {
    const visuais = lista.length ? `<div class="guia-grid">${lista.map(guiaCard).join('')}</div>` : '';
    box.innerHTML = extras.length ? `${extrasHTML(extras)}${visuais ? `<h2 class="section-title">Guias visuais</h2>${visuais}` : ''}` : visuais;
  }
  box.querySelectorAll('[data-guia]').forEach((b) => b.addEventListener('click', () => openGuia(b.dataset.guia)));
}

async function openGuia(id) {
  const g = guiaCatalogo.GUIAS.find((x) => x.id === id);
  if (!g) return;
  const cat = guiaCatalogo.GUIA_CATEGORIAS.find((c) => c.id === g.cat);
  const esp = guiaCatalogo.GUIA_ESPECIES.find((s) => s.id === g.esp);
  const idx = guiaListaAtual.findIndex((x) => x.id === id);
  const anterior = idx > 0 ? guiaListaAtual[idx - 1] : null;
  const proximo = idx >= 0 && idx < guiaListaAtual.length - 1 ? guiaListaAtual[idx + 1] : null;
  openSheet(`<div class="sheet-body stack">
    <div>
      <h2>${esc(g.titulo)}</h2>
      <p class="small muted">${cat ? `${cat.icon} ${esc(cat.label)}` : ''}${esp ? ` · ${esc(esp.label)}` : ' · Todas as espécies'} · Guia ${g.n} de 78</p>
    </div>
    <div class="guia-pagina" id="guia-pagina" title="Toque para ampliar">
      <img id="guia-img" src="${g.thumb}" alt="Guia visual: ${esc(g.titulo)}">
    </div>
    <p class="tiny muted" style="text-align:center">Toque na imagem para ampliar e arraste para ler os detalhes.</p>
    <div class="row between">
      <button class="btn ghost small" id="guia-prev" ${anterior ? '' : 'disabled'}>← Anterior</button>
      <button class="btn ghost small" id="guia-zoom">🔍 Ampliar</button>
      <button class="btn ghost small" id="guia-next" ${proximo ? '' : 'disabled'}>Próximo →</button>
    </div>
  </div>`);
  const pagina = document.getElementById('guia-pagina');
  const img = document.getElementById('guia-img');
  const zoomBtn = document.getElementById('guia-zoom');
  const alternaZoom = () => {
    const on = pagina.classList.toggle('zoomed');
    zoomBtn.textContent = on ? '🔍 Reduzir' : '🔍 Ampliar';
  };
  pagina.addEventListener('click', alternaZoom);
  zoomBtn.addEventListener('click', alternaZoom);
  if (anterior) document.getElementById('guia-prev').addEventListener('click', () => openGuia(anterior.id));
  if (proximo) document.getElementById('guia-next').addEventListener('click', () => openGuia(proximo.id));
  try {
    const mod = await import(`./guia/paginas/${g.id}.js`);
    if (document.getElementById('guia-img') === img) img.src = mod.default;
  } catch { /* fica a miniatura, que já dá para ler ampliando */ }
}


// ---------------------------------------------------------------------------
// Perfil
// ---------------------------------------------------------------------------
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
  if (currentTab === 'profile' && state.bird) renderProfile();
});

function notifStatusText() {
  if (!('Notification' in window)) return isIOS && !isStandalone ? 'Adicione à Tela de Início para ativar' : 'Não suportado neste navegador';
  if (Notification.permission === 'denied') return 'Bloqueadas nas configurações do navegador';
  if (!state.notif.enabled) return 'Desligadas';
  return state.notif.push ? 'Ligadas (chegam mesmo com o app fechado)' : 'Ligadas enquanto o app estiver aberto';
}

function renderProfile() {
  if (currentTab !== 'profile') return;
  const sp = getSpecies(state.bird.species);
  const ws = state.weights.slice(-8);
  const maxW = Math.max(...ws.map((w) => w.g), 1);
  const minW = Math.min(...ws.map((w) => w.g), maxW);
  $app.innerHTML = `
    <header class="topbar"><div><h1>Perfil</h1><div class="sub">Sua ave e o app</div></div></header>
    <div class="card profile-bird">
      ${birdSVG(state.bird, { mood: 'happy', accessory: state.equipped })}
      <div style="flex:1;min-width:0">
        <h2>${esc(state.bird.name)}</h2>
        <p class="small muted">${esc(sp.name)}${sp.sci ? ` · <em>${esc(sp.sci)}</em>` : ''}</p>
        <p class="small muted">No Piu desde ${esc(new Date(state.bird.since + 'T12:00').toLocaleDateString('pt-BR'))}</p>
      </div>
      <button class="btn ghost small" id="edit-bird">Editar</button>
    </div>

    <h2 class="section-title">Notificações</h2>
    <div class="card">
      <div class="setting">
        <div><strong>Lembretes e dicas</strong><p class="small muted" id="notif-status">${esc(notifStatusText())}</p></div>
        <label class="switch"><input type="checkbox" id="notif-toggle" ${state.notif.enabled ? 'checked' : ''} aria-label="Ativar notificações"><span></span></label>
      </div>
      <div class="setting"><div class="small muted">Checklist incompleto: 18h e 20h. Dicas: 8h, 10h, 12h, 14h, 16h, 18h e 20h.</div></div>
      ${state.notif.enabled ? '<div class="setting"><span>Ver como fica</span><button class="btn ghost small" id="notif-test">Enviar teste</button></div>' : ''}
      ${isIOS && !isStandalone ? '<p class="disclaimer" style="margin-top:8px">No iPhone: toque em Compartilhar → "Adicionar à Tela de Início" e abra o app por lá para receber notificações.</p>' : ''}
    </div>

    ${installEvent ? '<div class="card row between" style="margin-top:14px"><div><strong>Instalar o Piu</strong><p class="small muted">Fica na tela inicial como um app.</p></div><button class="btn sun small" id="install">Instalar</button></div>' : ''}

    <h2 class="section-title">Acessórios <span class="chip" style="vertical-align:middle">🌾 ${state.seeds}</span></h2>
    <div class="card">
      <p class="small muted" style="margin-bottom:10px">Cada cuidado feito vale 5 sementes. Checklist completo: +20.</p>
      <div class="shop">
        ${ACCESSORIES.map((a) => {
          const owned = state.owned.includes(a.id);
          const on = state.equipped === a.id;
          return `<button class="shop-item ${on ? 'is-on' : ''} ${!owned && state.seeds < a.cost ? 'is-locked' : ''}" data-acc="${a.id}">
            <span class="em" aria-hidden="true">${a.em}</span>${esc(a.name)}<br><span class="muted">${owned ? (on ? 'Usando' : 'Usar') : `🌾 ${a.cost}`}</span></button>`;
        }).join('')}
      </div>
    </div>

    <h2 class="section-title">Peso</h2>
    <div class="card">
      ${ws.length ? `<div class="weights" aria-label="Histórico de peso">${ws.map((w) => `<div style="height:${30 + 70 * ((w.g - minW) / Math.max(maxW - minW, 1))}%" title="${esc(w.date)}"><span>${esc(w.g)}</span></div>`).join('')}</div>
        <p class="tiny muted" style="margin-top:6px">Últimas pesagens. Perda de mais de 10% do peso é motivo para consulta.</p>`
        : '<p class="small muted">Ainda sem pesagens. O item "Pesou a ave" aparece no checklist uma vez por semana.</p>'}
    </div>

    <h2 class="section-title">Dados</h2>
    <div class="card stack">
      <p class="small muted">Tudo fica salvo neste aparelho.</p>
      <button class="btn danger block" id="reset">Recomeçar do zero</button>
    </div>`;

  document.getElementById('edit-bird').addEventListener('click', editBirdSheet);
  document.getElementById('notif-toggle').addEventListener('change', async (e) => {
    if (e.target.checked) await enableNotifications();
    else await disableNotifications();
    renderProfile();
  });
  document.getElementById('notif-test')?.addEventListener('click', () => {
    const info = todayInfo();
    notify(`${state.bird.name} mandou um oi 🐦`, info.pending.length ? `Faltam ${info.pending.length} cuidados hoje.` : 'Checklist completo hoje! 🎉', 'piu-test', '/#home');
  });
  document.getElementById('install')?.addEventListener('click', async () => {
    installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    renderProfile();
  });
  $app.querySelector('.shop').addEventListener('click', (e) => {
    const b = e.target.closest('[data-acc]');
    if (!b) return;
    const a = ACCESSORIES.find((x) => x.id === b.dataset.acc);
    if (state.owned.includes(a.id)) {
      state.equipped = state.equipped === a.id ? null : a.id;
    } else if (state.seeds >= a.cost) {
      state.seeds -= a.cost;
      state.owned.push(a.id);
      state.equipped = a.id;
      toast(`${a.name} comprado! ${a.em}`);
    } else {
      return toast(`Faltam ${a.cost - state.seeds} sementes. Complete os cuidados do dia!`);
    }
    save();
    renderProfile();
  });
  document.getElementById('reset').addEventListener('click', async () => {
    if (!confirm('Apagar todos os dados do Piu neste aparelho? Isso não pode ser desfeito.')) return;
    await disableNotifications();
    localStorage.removeItem(STORE_KEY);
    state = defaultState();
    save();
    onbStep = 'species';
    Object.assign(onbDraft, { species: null, name: '', color: '' });
    render();
  });
}

function editBirdSheet() {
  const b = state.bird;
  openSheet(`<form class="stack" id="edit-form">
    <h2>Editar ave</h2>
    <label class="field"><span>Nome</span><input class="input" name="name" maxlength="24" value="${esc(b.name)}" required></label>
    <label class="field"><span>Espécie</span><select class="input" name="species">${SPECIES.map((s) => `<option value="${s.id}" ${s.id === b.species ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Cor principal</span><input type="color" class="input" name="color" value="${esc(HEX.test(b.color || '') ? b.color : getSpecies(b.species).look.body)}" style="height:52px;padding:6px"></label>
    <button class="btn block" type="submit">Salvar</button>
  </form>`);
  const form = document.getElementById('edit-form');
  form.species.addEventListener('change', () => { form.color.value = getSpecies(form.species.value).look.body; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) return;
    state.bird = { ...b, name, species: form.species.value, color: form.color.value };
    save();
    syncServer();
    closeSheet();
    renderProfile();
  });
}

// ===========================================================================
// Notificações
// ===========================================================================
let swReady = null;
if ('serviceWorker' in navigator) {
  swReady = navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).catch((err) => {
    console.warn('Service worker não registrado', err);
    return null;
  });
}

let serverCfg = null;
async function getConfig() {
  if (serverCfg) return serverCfg;
  try {
    const r = await fetch('/api/config', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    serverCfg = await r.json();
  } catch {
    serverCfg = { push: false, vet: false };
  }
  return serverCfg;
}

function b64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function todayPayload() {
  const info = todayInfo();
  return {
    tzOffset: -new Date().getTimezoneOffset(),
    profile: { species: state.bird.species, name: state.bird.name },
    today: { date: info.key, done: info.doneCount, total: info.total, pending: info.pending.map((i) => i.short).slice(0, 12) },
  };
}

async function postPush(body) {
  const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: state.userId, ...body }) });
  if (!r.ok) throw new Error(`push ${r.status}`);
}

async function enableNotifications() {
  if (!('Notification' in window)) {
    toast(isIOS && !isStandalone ? 'No iPhone, adicione o app à Tela de Início primeiro.' : 'Este navegador não suporta notificações.');
    return false;
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    toast('Sem permissão para notificar. Dá pra liberar nas configurações do navegador.');
    return false;
  }
  state.notif.enabled = true;
  state.notif.push = false;
  save();
  try {
    const cfg = await getConfig();
    const reg = swReady && (await swReady);
    if (cfg.push && cfg.vapidPublicKey && reg && 'PushManager' in window) {
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(cfg.vapidPublicKey) });
      await postPush({ action: 'subscribe', subscription: sub.toJSON(), ...todayPayload() });
      state.notif.push = true;
      save();
    }
  } catch (err) {
    console.warn('Push indisponível, usando lembretes locais', err);
  }
  toast(state.notif.push ? 'Notificações ativadas! 🔔' : 'Notificações ativadas enquanto o app estiver aberto.');
  return true;
}

async function disableNotifications() {
  const hadPush = state.notif.push;
  state.notif.enabled = false;
  state.notif.push = false;
  save();
  try {
    const reg = swReady && (await swReady);
    const sub = reg && (await reg.pushManager?.getSubscription());
    if (sub) await sub.unsubscribe();
    if (hadPush) await postPush({ action: 'unsubscribe' });
  } catch { /* melhor esforço */ }
}

let syncTimer;
function syncServer() {
  if (!state.bird || !state.notif.enabled || !state.notif.push) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => postPush({ action: 'sync', ...todayPayload() }).catch(() => {}), 800);
}

async function notify(title, body, tag, url = '/#home') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body, tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url } };
  const reg = swReady && (await swReady);
  if (reg) reg.showNotification(title, opts);
  else new Notification(title, opts);
}

// Lembretes locais: usados quando o push do servidor não está disponível.
// Funcionam enquanto o app estiver aberto (mesmo em segundo plano).
function localTick() {
  if (!state.bird || !state.notif.enabled || state.notif.push) return;
  const now = new Date();
  const hour = now.getHours();
  const key = dateKey(now);
  const slot = `${key}-${hour}`;
  if (state.notif.lastSlot === slot) return;
  const info = todayInfo(key);
  const n = notificationFor({
    speciesId: state.bird.species, birdName: state.bird.name, hour, dateKey: key,
    pendingCount: info.pending.length, pendingLabels: info.pending.map((i) => i.short),
  });
  if (!n) return;
  state.notif.lastSlot = slot;
  save();
  notify(n.title, n.body, `piu-${n.kind}`, n.url);
}
setInterval(localTick, 60 * 1000);

// Re-renderiza quando vira o dia ou o app volta pro primeiro plano
let lastKey = dateKey();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !state.bird) return;
  if (dateKey() !== lastKey) { lastKey = dateKey(); syncServer(); }
  if (currentTab === 'home') renderHome();
  localTick();
});

// ===========================================================================
// Início
// ===========================================================================
const initialTab = location.hash.slice(1);
if (['home', 'vet', 'learn', 'guia', 'profile'].includes(initialTab)) currentTab = initialTab;
for (const b of $tabbar.querySelectorAll('.tab')) b.classList.toggle('is-active', b.dataset.tab === currentTab);
render();
syncServer();
localTick();
