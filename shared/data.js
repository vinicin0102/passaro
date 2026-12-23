// Dados compartilhados entre o app (navegador) e o servidor (funções /api).
// Para adicionar aulas, receitas ou dicas, edite as listas abaixo.

// ---------------------------------------------------------------------------
// Espécies
// weekday: 0 = domingo ... 6 = sábado
// ---------------------------------------------------------------------------
export const SPECIES = [
  {
    id: 'calopsita',
    name: 'Calopsita',
    sci: 'Nymphicus hollandicus',
    size: '~90 g',
    life: '15 a 25 anos',
    diet: 'Ração extrusada como base (60–70%), um pouco de mistura de sementes e verduras todo dia.',
    handling: true,
    bath: 'borrifo',
    bathDays: [2, 5],
    calciumDays: [1, 4],
    fruitDays: [0, 2, 5],
    look: { body: '#A9ABAE', belly: '#CDCED0', wing: '#8C8E92', face: '#F6D55C', cheek: '#F08A3C', beak: '#C2AE95', crest: '#F6D55C', tail: 'long' },
    tips: [
      'Calopsitas podem ter "night fright" (sustos à noite). Uma luz bem fraca perto da gaiola ajuda.',
      'O topete diz muito: em pé é curiosidade, deitado é calma, bem esticado pra trás pode ser medo ou irritação.',
      'Calopsitas adoram assobiar. Repita sempre a mesma melodia curta que ela aprende mais rápido.',
    ],
  },
  {
    id: 'periquito',
    name: 'Periquito-australiano',
    sci: 'Melopsittacus undulatus',
    size: '~35 g',
    life: '7 a 15 anos',
    diet: 'Ração extrusada ou mistura de sementes de qualidade + verduras escuras diariamente.',
    handling: true,
    bath: 'banheira',
    bathDays: [1, 4, 6],
    calciumDays: [2, 5],
    fruitDays: [1, 3, 6],
    look: { body: '#7CCF5B', belly: '#9BDD7E', wing: '#4E8F3A', face: '#F7E26B', cheek: '#4C6FD6', beak: '#E9C9A0', tail: 'long', wingPattern: true },
    tips: [
      'Periquitos são muito sociáveis. Se fica sozinho por muitas horas, considere deixar um rádio baixo ou ter um companheiro.',
      'A cera do bico (acima do bico) ajuda a identificar o sexo em adultos: azul costuma ser macho, marrom/bege fêmea.',
      'Periquitos tendem a engordar com dieta só de sementes. Pese semanalmente: o normal fica entre 30 e 40 g.',
    ],
  },
  {
    id: 'agapornis',
    name: 'Agapornis',
    sci: 'Agapornis spp.',
    size: '~50 g',
    life: '10 a 15 anos',
    diet: 'Ração extrusada + sementes + verduras e legumes. Fêmeas precisam de cálcio extra.',
    handling: true,
    bath: 'banheira',
    bathDays: [0, 3, 5],
    calciumDays: [1, 3, 5],
    fruitDays: [0, 2, 4, 6],
    look: { body: '#69C25A', belly: '#8ED67C', wing: '#3E8A35', face: '#F2907A', cheek: '#F2907A', beak: '#F3D6B0', tail: 'short' },
    tips: [
      'Agapornis rasgam papel e enfiam nas penas: é comportamento de ninho, normal. Ofereça tiras de papel sem tinta.',
      'Fêmeas de agapornis podem botar ovos mesmo sozinhas. Cálcio em dia evita retenção de ovo.',
      'Agapornis são territoriais com a gaiola. Tire a ave pra fora antes de mexer lá dentro.',
    ],
  },
  {
    id: 'canario',
    name: 'Canário',
    sci: 'Serinus canaria',
    size: '~20 g',
    life: '8 a 12 anos',
    diet: 'Mistura de sementes para canário + verduras (couve, almeirão) + farofa de ovo em muda e reprodução.',
    handling: false,
    bath: 'banheira',
    bathDays: [0, 1, 2, 3, 4, 5, 6],
    calciumDays: [0, 3],
    fruitDays: [1, 3, 5],
    look: { body: '#F7D23E', belly: '#FBE47E', wing: '#E2B51E', face: '#F7D23E', beak: '#F2C7A8', tail: 'short' },
    tips: [
      'Canários não gostam de ser pegos. A interação é pela voz e pela rotina: converse perto da gaiola.',
      'Canários amam banho. No calor, ofereça a banheira todos os dias de manhã.',
      'Na muda de penas (geralmente depois da época de reprodução) o canário canta menos. É normal.',
    ],
  },
  {
    id: 'papagaio',
    name: 'Papagaio-verdadeiro',
    sci: 'Amazona aestiva',
    size: '~400 g',
    life: '40 a 60 anos',
    diet: 'Ração extrusada como base, frutas e legumes variados todo dia. Girassol só como petisco.',
    handling: true,
    bath: 'borrifo',
    bathDays: [1, 4],
    calciumDays: [2, 6],
    fruitDays: [0, 1, 2, 3, 4, 5, 6],
    look: { body: '#4FAE4A', belly: '#6CC067', wing: '#2E7D32', face: '#F7D54A', cheek: '#F7D54A', forehead: '#4FA3E0', beak: '#3A3A3A', tail: 'short', wingAccent: '#D7403A' },
    tips: [
      'Papagaios precisam de muito estímulo mental. Brinquedos de destruir (madeira, papelão) são essenciais.',
      'Papagaio-verdadeiro é silvestre: só é legal com nota fiscal e anilha de criadouro autorizado pelo IBAMA.',
      'Papagaios engordam fácil com girassol e amendoim. Use esses só como recompensa no treino.',
    ],
  },
  {
    id: 'ringneck',
    name: 'Ring-neck',
    sci: 'Psittacula krameri',
    size: '~120 g',
    life: '20 a 30 anos',
    diet: 'Ração extrusada + frutas, legumes e verduras variados + poucas sementes.',
    handling: true,
    bath: 'banheira',
    bathDays: [2, 5],
    calciumDays: [1, 5],
    fruitDays: [0, 1, 3, 5],
    look: { body: '#7DD36F', belly: '#9EE08F', wing: '#4F9C45', face: '#7DD36F', beak: '#D9342B', ring: '#222222', tail: 'long' },
    tips: [
      'Ring-necks passam por uma fase "bluffing" na adolescência, ficando mais mordedores. Paciência e rotina resolvem.',
      'Ring-necks são ótimos em aprender truques. Sessões curtas de 5 minutos funcionam melhor.',
    ],
  },
  {
    id: 'mandarim',
    name: 'Mandarim',
    sci: 'Taeniopygia guttata',
    size: '~12 g',
    life: '5 a 10 anos',
    diet: 'Mistura de sementes para mandarim (painço) + verduras + farofa de ovo em reprodução.',
    handling: false,
    bath: 'banheira',
    bathDays: [0, 2, 4, 6],
    calciumDays: [2, 5],
    fruitDays: [0, 3],
    look: { body: '#9C9C9C', belly: '#EFE6DA', wing: '#858585', face: '#B5B5B5', cheek: '#E9883A', beak: '#E2412F', tail: 'short' },
    tips: [
      'Mandarins vivem bem em pares ou grupos. Sozinhos ficam entediados.',
      'Mandarins não gostam de ser segurados. Prefira um viveiro espaçoso para voarem.',
    ],
  },
  {
    id: 'jandaia',
    name: 'Jandaia / Aratinga',
    sci: 'Aratinga spp.',
    size: '~110 g',
    life: '20 a 30 anos',
    diet: 'Ração extrusada + frutas e legumes variados + poucas sementes.',
    handling: true,
    bath: 'borrifo',
    bathDays: [1, 3, 6],
    calciumDays: [3, 6],
    fruitDays: [0, 2, 4, 6],
    look: { body: '#F7A531', belly: '#FBC15A', wing: '#3E9B4F', face: '#F56E2A', cheek: '#F56E2A', beak: '#3A3A3A', tail: 'long' },
    tips: [
      'Jandaias são barulhentas ao amanhecer e entardecer. É o "chamado do bando", normal pra espécie.',
      'Jandaias e aratingas são nativas do Brasil: só são legais com documentação de criadouro autorizado.',
    ],
  },
  {
    id: 'outra',
    name: 'Outra ave',
    sci: '',
    size: '',
    life: '',
    diet: 'Siga a dieta indicada pelo seu veterinário de aves.',
    handling: true,
    bath: 'banheira',
    bathDays: [2, 5],
    calciumDays: [1, 4],
    fruitDays: [0, 3, 5],
    look: { body: '#6FA8DC', belly: '#9FC5E8', wing: '#3D85C6', face: '#9FC5E8', beak: '#E6B980', tail: 'long' },
    tips: [],
  },
];

export function getSpecies(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[SPECIES.length - 1];
}

// ---------------------------------------------------------------------------
// Checklist diário
// category: fome | sede | saude | felicidade | limpeza  (alimenta as barrinhas)
// ---------------------------------------------------------------------------
export const CATEGORIES = {
  fome: { label: 'Fome', icon: '🍽️' },
  sede: { label: 'Água', icon: '💧' },
  saude: { label: 'Saúde', icon: '❤️' },
  felicidade: { label: 'Alegria', icon: '🎵' },
  limpeza: { label: 'Limpeza', icon: '🫧' },
};

const WEEKLY = [
  { id: 'peso', icon: '⚖️', category: 'saude', label: 'Pesou a ave e anotou o peso', why: 'O peso cai antes de qualquer outro sinal de doença. Pese sempre no mesmo horário (de manhã, antes de comer).', input: 'grams' },
  { id: 'poleiros', icon: '🪵', category: 'limpeza', label: 'Lavou poleiros, comedouros e brinquedos', why: 'Água quente e sabão neutro, enxague bem e deixe secar. Evita fungos e bactérias nos pés.' },
  { id: 'rodizio', icon: '🧸', category: 'felicidade', label: 'Fez o rodízio de brinquedos', why: 'Trocar brinquedos de lugar ou por outros guardados evita tédio e arrancamento de penas.' },
  { id: 'checkup', icon: '🔍', category: 'saude', label: 'Checou unhas, bico, olhos e penas', why: 'Unhas muito compridas, bico crescido, olhos úmidos ou penas falhando são motivo de consulta.' },
  { id: 'treino', icon: '🎯', category: 'felicidade', label: 'Fez 5 minutos de treino', why: 'Treino com target ou "subir no dedo", sempre com recompensa. Fortalece o vínculo e gasta energia.' },
  { id: 'gaiola', icon: '🧽', category: 'limpeza', label: 'Limpeza completa da gaiola', why: 'Uma vez por semana: grade, bandeja e cantinhos. Use só água e sabão neutro (nada de desinfetante perfumado).' },
  { id: 'forrageio', icon: '🌾', category: 'felicidade', label: 'Atividade de forrageamento', why: 'Esconda petiscos em papel, rolinho de papelão ou caixinha. Na natureza aves passam horas procurando comida.' },
];

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// dateKey no formato YYYY-MM-DD (data local)
export function buildChecklist(speciesId, dateKey) {
  const sp = getSpecies(speciesId);
  const [y, m, d] = dateKey.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  const seed = hashStr(dateKey + sp.id);
  const items = [];

  items.push({ id: 'agua', icon: '💧', category: 'sede', label: 'Trocou a água e lavou o bebedouro', why: 'Água parada junta bactérias em poucas horas. Troque pelo menos 1x por dia (2x nos dias quentes).' });
  items.push({ id: 'comida', icon: '🍽️', category: 'fome', label: 'Repôs a alimentação do dia', why: sp.diet + ' Sopre as cascas: comedouro "cheio de casca" pode estar vazio.' });
  items.push({ id: 'verdura', icon: '🥬', category: 'fome', label: 'Ofereceu verdura ou legume fresco', why: 'Couve, rúcula, chicória, brócolis, cenoura ralada ou abobrinha. Lave bem e retire depois de 2–3 horas.' });

  if (sp.fruitDays.includes(wd)) {
    items.push({ id: 'fruta', icon: '🍎', category: 'fome', label: 'Deu um pedacinho de fruta', why: 'Fruta é complemento, não base. Maçã e pera sem sementes, mamão, manga, banana, melancia. Pouca quantidade.' });
  }
  if (sp.calciumDays.includes(wd)) {
    items.push({ id: 'calcio', icon: '🦴', category: 'saude', label: 'Conferiu a fonte de cálcio', why: 'Osso de siba ou bloco mineral à disposição. Muito importante para fêmeas, principalmente se estiverem botando ovos.' });
  }

  items.push(
    sp.handling
      ? { id: 'interacao', icon: '🤲', category: 'felicidade', label: 'Pegou e brincou com ela por 15 min', why: 'Aves são animais de bando: contato diário evita estresse, tédio e arrancamento de penas. Respeite se ela não quiser.' }
      : { id: 'interacao', icon: '🗣️', category: 'felicidade', label: 'Conversou e ficou perto da gaiola por 15 min', why: 'Essa espécie não gosta de ser segurada. A companhia é pela voz, presença e rotina.' }
  );

  if (sp.bathDays.includes(wd)) {
    items.push(
      sp.bath === 'borrifo'
        ? { id: 'banho', icon: '🚿', category: 'limpeza', label: 'Deu banho de borrifador', why: 'Água em temperatura ambiente, borrifando de cima como chuva. De manhã, para dar tempo de secar.' }
        : { id: 'banho', icon: '🛁', category: 'limpeza', label: 'Ofereceu a banheira', why: 'Banheira rasa com água limpa em temperatura ambiente. Retire depois do banho para não virar bebedouro sujo.' }
    );
  }

  // Banho de sol em 6 de 7 dias (o dia de folga varia por semana)
  const restDay = (seed >> 3) % 7;
  if (wd !== restDay) {
    items.push({ id: 'sol', icon: '☀️', category: 'saude', label: 'Banho de sol de 15–20 min (sem vidro)', why: 'O vidro bloqueia os raios UVB que produzem vitamina D. Até 10h ou depois das 16h, sempre com sombra e água.' });
  }

  items.push({ id: 'fundo', icon: '🧹', category: 'limpeza', label: 'Trocou o forro do fundo da gaiola', why: 'Jornal ou papel sem tinta brilhante. Facilita ver as fezes e evita fungos.' });
  items.push({ id: 'fezes', icon: '👀', category: 'saude', label: 'Olhou as fezes', why: 'O normal: parte sólida (verde/marrom), parte branca (urato) e um pouco de líquido. Mudou por mais de 24h? Atenção.' });

  items.push({ ...WEEKLY[wd] });
  return items.map((i) => ({ ...i, short: SHORT[i.id] || i.label }));
}

// Nomes curtos usados nas notificações
const SHORT = {
  agua: 'água', comida: 'comida', verdura: 'verdura', fruta: 'fruta', calcio: 'cálcio', interacao: 'interação',
  banho: 'banho', sol: 'banho de sol', fundo: 'forro da gaiola', fezes: 'olhar as fezes', peso: 'pesagem',
  poleiros: 'lavar poleiros', rodizio: 'rodízio de brinquedos', checkup: 'checkup', treino: 'treino',
  gaiola: 'limpeza da gaiola', forrageio: 'forrageamento',
};

// ---------------------------------------------------------------------------
// Dicas (notificações de 2 em 2 horas)
// ---------------------------------------------------------------------------
export const TIPS = [
  'Fumaça de panela antiaderente (teflon) superaquecida pode matar uma ave em minutos. Cozinhe com a ave longe da cozinha.',
  'Abacate, chocolate, café, álcool, cebola, alho e comida salgada são tóxicos para aves.',
  'Sementes de maçã e pera e caroços de pêssego, cereja e ameixa têm compostos tóxicos. Retire antes de oferecer.',
  'Ave arrepiada, dormindo de dia com as duas patas no poleiro e de olhos fechados pode estar doente.',
  'Ave quieta no fundo da gaiola é sinal de emergência. Procure um veterinário de aves no mesmo dia.',
  'Aves precisam de 10 a 12 horas de sono no escuro e em silêncio. Cobrir a gaiola ajuda.',
  'Poleiros de galho natural, com espessuras diferentes, exercitam os pés e evitam calos.',
  'Lixas de poleiro machucam os pés. Prefira poleiros de madeira natural.',
  'Espelhos podem gerar apego excessivo em algumas aves. Use com moderação.',
  'Velas aromáticas, aromatizadores e sprays perfumados irritam o sistema respiratório das aves.',
  'Comedouro com cascas parece cheio, mas pode estar vazio. Sopre as cascas todos os dias.',
  'Mudar a dieta deve ser gradual: misture a ração nova com a antiga ao longo de 2 a 4 semanas.',
  'Asas cortadas não impedem acidentes. Janelas e portas fechadas e ventilador desligado quando a ave estiver solta.',
  'Ventilador de teto ligado com ave solta é uma das causas mais comuns de acidentes graves.',
  'Uma consulta anual de check-up com veterinário de aves ajuda a pegar problemas cedo.',
  'Aves escondem doenças por instinto. Quando o sinal aparece, muitas vezes a doença já está avançada.',
  'Coloque a gaiola em um lugar com movimento da casa, mas longe de corrente de ar e da cozinha.',
  'Um lado da gaiola encostado na parede dá mais segurança à ave.',
  'Arrancar penas pode ser tédio, estresse ou doença. Vale uma consulta antes de concluir que é comportamento.',
  'Petiscos funcionam melhor no treino quando são algo que a ave ama e só ganha nessa hora.',
  'Morder é comunicação. Observe o que aconteceu antes: medo, cansaço ou território?',
  'Água com vitamina estraga rápido. Se usar, troque mais de uma vez por dia.',
  'Verduras escuras como couve e rúcula são ótimas fontes de vitamina A, que falta em dietas só de sementes.',
  'Na muda de penas, a ave pode ficar mais quieta e com coceira. Banhos ajudam.',
  'Fêmea botando ovos sem parar? Reduzir as horas de luz e tirar ninhos e cantinhos escuros ajuda.',
];

// Horários das notificações (hora local)
export const TIP_HOURS = [8, 10, 12, 14, 16, 18, 20];
export const REMINDER_HOURS = [18, 20];

// Escolhe uma dica estável para um "slot" (ex.: "2026-12-11-14")
export function pickTip(speciesId, slot) {
  const sp = getSpecies(speciesId);
  const pool = [...TIPS, ...sp.tips, ...sp.tips];
  return pool[hashStr(slot + speciesId) % pool.length];
}

// Decide o que mandar numa hora cheia: { kind: 'reminder'|'tip', title, body, url } ou null
export function notificationFor({ speciesId, birdName, hour, dateKey, pendingCount, pendingLabels = [] }) {
  if (!TIP_HOURS.includes(hour)) return null;
  const name = birdName || 'Sua ave';
  if (REMINDER_HOURS.includes(hour) && pendingCount > 0) {
    const shown = pendingLabels.slice(0, 2);
    const rest = pendingCount - shown.length;
    const list = shown.length ? `: ${shown.join(', ')}${rest > 0 ? ` e mais ${rest}` : ''}` : '';
    return {
      kind: 'reminder',
      title: `${name} ainda precisa de você 🐦`,
      body: pendingCount === 1 ? `Só falta 1 cuidado hoje${list}. Bora completar? ✅` : `Faltam ${pendingCount} cuidados hoje${list}.`,
      url: '/#home',
    };
  }
  return { kind: 'tip', title: `Dica do dia para ${name} 💡`, body: pickTip(speciesId, `${dateKey}-${hour}`), url: '/#learn' };
}

// ---------------------------------------------------------------------------
// Aulas (exemplos: troque pelos seus conteúdos e vídeos)
// videoUrl: link do YouTube (opcional)
// ---------------------------------------------------------------------------
export const LESSONS = [
  {
    id: 'primeiros-dias',
    icon: '🎓',
    title: 'Os primeiros 30 dias com sua ave',
    duration: '6 min',
    level: 'Iniciante',
    videoUrl: '',
    body: [
      'Nos primeiros dias, a ave ainda está entendendo o novo ambiente. Deixe a gaiola num lugar fixo e evite trocar de posição.',
      'Na primeira semana, só fique por perto, converse com voz calma e ofereça petiscos pela grade. Não force contato.',
      'A partir da segunda semana, comece a oferecer o dedo junto com um petisco. Sessões curtas, várias vezes ao dia.',
      'Marque uma consulta com um veterinário de aves logo no primeiro mês, mesmo que ela pareça saudável.',
    ],
  },
  {
    id: 'fezes',
    icon: '🔬',
    title: 'Como ler as fezes da sua ave',
    duration: '4 min',
    level: 'Essencial',
    videoUrl: '',
    body: [
      'As fezes normais têm três partes: a parte sólida (verde ou marrom), o urato (parte branca) e a urina (líquido transparente).',
      'Cor da fruta que ela comeu pode mudar a cor das fezes por algumas horas. Isso é normal.',
      'Sinais de atenção: urato amarelo ou verde, fezes com sangue, sementes inteiras, fezes muito líquidas por mais de 24h ou ausência de fezes.',
      'Forrar o fundo da gaiola com papel branco facilita muito essa observação diária.',
    ],
  },
  {
    id: 'alerta',
    icon: '🚨',
    title: 'Sinais de alerta: quando correr pro veterinário',
    duration: '5 min',
    level: 'Essencial',
    videoUrl: '',
    body: [
      'Ave arrepiada por muito tempo, dormindo durante o dia, parada no fundo da gaiola.',
      'Cauda balançando no ritmo da respiração, bico aberto para respirar, espirros com secreção.',
      'Parou de comer, perdeu peso, vômito ou regurgitação fora do comportamento de corte.',
      'Sangramento, queda, fratura ou contato com fumaça e produtos tóxicos.',
      'Nesses casos, mantenha a ave aquecida, em local tranquilo, e procure atendimento no mesmo dia.',
    ],
  },
  {
    id: 'brinquedos',
    icon: '🧸',
    title: 'Brinquedos contra estresse e tédio',
    duration: '5 min',
    level: 'Essencial',
    videoUrl: '',
    body: [
      'Na natureza, a ave passa o dia procurando comida e roendo coisas. Na gaiola, sem nada pra fazer, o tédio vira estresse: gritaria, ave arrancando as próprias penas, roendo o poleiro sem parar.',
      'Tenha 3 tipos de brinquedo: para destruir (papelão sem tinta, palha, madeira macia), para procurar comida (petisco escondido) e para escalar e balançar (cordas de algodão, balanço).',
      'Brinquedo caseiro em 1 minuto: coloque umas sementes dentro de um rolo de papel higiênico e dobre as pontas. Ela vai rasgar para achar o petisco.',
      'Faça rodízio: deixe 3 ou 4 brinquedos na gaiola e troque toda semana pelos que estavam guardados. Brinquedo novo prende mais a atenção.',
      'Segurança: nada de tinta, cola, purpurina, fio solto ou argola por onde a cabeça passe. O tamanho deve combinar com o bico da sua ave.',
      'Se a ave arranca penas mesmo com brinquedos e rotina, pode ser doença: vale uma consulta com veterinário de aves.',
    ],
  },
  {
    id: 'sol',
    icon: '☀️',
    title: 'Banho de sol do jeito certo',
    duration: '3 min',
    level: 'Iniciante',
    videoUrl: '',
    body: [
      'O sol ajuda a ave a produzir vitamina D, necessária para absorver o cálcio.',
      'Vidro bloqueia os raios UVB. A ave precisa de sol direto, sem janela no meio.',
      'Prefira o começo da manhã ou o fim da tarde. 15 a 20 minutos já fazem diferença.',
      'Sempre deixe uma parte da gaiola na sombra e água à disposição. Ave ofegante com asas abertas está com calor.',
    ],
  },
];

// ---------------------------------------------------------------------------
// Receitas (exemplos)
// ---------------------------------------------------------------------------
export const RECIPES = [
  {
    id: 'calcio-casca',
    icon: '🦴',
    title: 'Cálcio caseiro de casca de ovo',
    time: '25 min',
    forWhom: 'Todas as espécies, para ossos e bico fortes; fêmeas que botam ovos precisam ainda mais',
    ingredients: ['Cascas de 3 ovos', 'Água para ferver', 'Pilão ou liquidificador seco'],
    steps: [
      'Lave bem as cascas e ferva por 10 minutos para eliminar bactérias.',
      'Escorra e deixe secar no forno baixo (cerca de 150 °C) por 10 minutos, até ficarem quebradiças.',
      'Triture até virar um pó bem fino, sem pontas.',
      'Polvilhe uma pitada sobre a farofa ou as verduras, 2 a 3 vezes por semana.',
      'Guarde o pó num pote fechado e seco por até 1 mês.',
    ],
    warning: 'Use só uma pitada: cálcio em excesso também faz mal. Não substitui o osso de siba ou o bloco mineral, e sem sol direto ela não absorve bem o cálcio. Fêmea botando ovo mole ou sem casca precisa de veterinário.',
  },
  {
    id: 'penas-fortes',
    icon: '🪶',
    title: 'Mix para penas fortes',
    time: '15 min',
    forWhom: 'Todas as espécies; na muda e quando as penas estão fracas ou quebradiças',
    ingredients: ['1 ovo cozido (12 min)', '1 colher (sopa) de abóbora cozida sem sal, amassada', '1 colher (sopa) de sementes germinadas', '1 pitada de linhaça moída'],
    steps: [
      'A pena é feita de proteína: pique o ovo cozido bem miudinho, com a clara e a gema.',
      'Misture a abóbora amassada (vitamina A, que ajuda pele e penas).',
      'Junte as sementes germinadas e a pitada de linhaça.',
      'Sirva 1 colher (chá) por ave, 2 a 3 vezes por semana; na muda, pode ser dia sim, dia não.',
    ],
    warning: 'Retire o que sobrar depois de 2 horas. Pena quebradiça, falhada ou com listras pode vir da alimentação, mas também de ácaros, fungos ou doença: se não melhorar na próxima muda, ou se a ave arrancar as penas, leve a um veterinário de aves.',
  },
  {
    id: 'farofa-ovo',
    icon: '🥚',
    title: 'Farofa de ovo caseira',
    time: '20 min',
    forWhom: 'Todas as espécies; ótima na muda de penas e reprodução',
    ingredients: ['1 ovo', '2 colheres (sopa) de cenoura ralada fina', '2 colheres (sopa) de aveia em flocos finos', '1 colher (sopa) de couve picada bem fininha'],
    steps: [
      'Lave bem a casca do ovo e cozinhe por 12 minutos.',
      'Amasse o ovo com a casca até a casca ficar bem fininha (ela é fonte de cálcio).',
      'Misture a cenoura, a aveia e a couve até virar uma farofa úmida e soltinha.',
      'Sirva 1 colher (chá) por ave. O resto dura até 2 dias na geladeira.',
    ],
    warning: 'Retire o que sobrar no potinho depois de 2 a 3 horas: ovo estraga rápido no calor.',
  },
  {
    id: 'espetinho',
    icon: '🍢',
    title: 'Espetinho de forrageamento',
    time: '10 min',
    forWhom: 'Calopsitas, periquitos, agapornis, ring-necks e papagaios',
    ingredients: ['1 folha de couve', '1 rodela de cenoura', '1 pedaço pequeno de pimentão', '1 pedacinho de maçã sem sementes', 'Espeto de inox para aves'],
    steps: [
      'Lave bem todos os ingredientes.',
      'Corte em pedaços do tamanho do bico da sua ave.',
      'Monte no espeto alternando cores e texturas, com a folha de couve enrolada.',
      'Pendure na gaiola perto do poleiro favorito.',
    ],
    warning: 'Retire o espeto depois de 3 horas.',
  },
  {
    id: 'germinados',
    icon: '🌱',
    title: 'Sementes germinadas',
    time: '2 dias (com 5 min de trabalho)',
    forWhom: 'Todas as espécies',
    ingredients: ['2 colheres (sopa) da mistura de sementes da sua ave', 'Água filtrada', 'Peneira fina'],
    steps: [
      'Deixe as sementes de molho em água por 8 a 12 horas.',
      'Escorra na peneira e enxague bem.',
      'Deixe na peneira, coberta com um pano, enxaguando 2 vezes por dia.',
      'Quando aparecer um brotinho (24 a 48h), enxague e sirva.',
    ],
    warning: 'Cheiro azedo, gosma ou mofo: jogue fora. Germinado precisa cheirar a "verde".',
  },
  {
    id: 'picole',
    icon: '🧊',
    title: 'Picolé refrescante para dias quentes',
    time: '5 min + congelador',
    forWhom: 'Todas as espécies',
    ingredients: ['Água filtrada', 'Pedacinhos de melancia sem sementes', 'Folhinhas de hortelã (opcional)'],
    steps: [
      'Coloque os pedacinhos de fruta em uma forminha de gelo.',
      'Complete com água e congele.',
      'Ofereça 1 cubinho em um pote raso nas horas mais quentes do dia.',
    ],
    warning: 'É um agrado, não substitui a água fresca do bebedouro.',
  },
];

// ---------------------------------------------------------------------------
// Alimentos e coisas perigosas
// ---------------------------------------------------------------------------
export const DANGERS = [
  { name: 'Abacate', why: 'Contém persina, que pode causar insuficiência cardíaca em aves.' },
  { name: 'Chocolate e café', why: 'Teobromina e cafeína causam arritmia e convulsões.' },
  { name: 'Cebola e alho', why: 'Causam anemia e irritação do trato digestivo.' },
  { name: 'Sal e comida salgada', why: 'Pequenas quantidades já desequilibram os rins de uma ave.' },
  { name: 'Álcool', why: 'Tóxico mesmo em pouquíssima quantidade.' },
  { name: 'Sementes de maçã e pera, caroços', why: 'Contêm compostos que liberam cianeto.' },
  { name: 'Teflon superaquecido', why: 'A fumaça de panela antiaderente quente demais pode matar uma ave em minutos.' },
  { name: 'Aromatizadores, velas e sprays', why: 'O sistema respiratório das aves é muito sensível a partículas e perfumes.' },
];

// ---------------------------------------------------------------------------
// Guias extras (os order bumps do checkout). Aparecem na aba Guia do app.
// O conteúdo de cada um fica em extras/<id>/index.html
// ---------------------------------------------------------------------------
export const EXTRAS = [
  { id: 'emergencia', title: 'Guia de Emergência das Aves', sub: 'O que fazer nos primeiros minutos', busca: 'socorro sangramento fumaça ovo preso transporte kit perigo' },
  { id: 'filhotes', title: 'Filhotes e Papinha', sub: 'Temperatura, papinha e desmame', busca: 'filhote seringa ninho peso desmame alimentar' },
  { id: 'brinquedos', title: '30 Brincadeiras e Enriquecimento Ambiental', sub: 'Feitas com o que você tem em casa', busca: 'brinquedo brinquedos caseiros tédio forrageamento penas' },
  { id: 'adaptacao', title: 'Guia de Adaptação e Confiança', sub: 'Da chegada em casa até subir no dedo', busca: 'mansa amansar medo morde mordida criança visita treino dedo carinho' },
];
