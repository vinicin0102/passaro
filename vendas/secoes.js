// Partes da página de vendas, na ordem em que aparecem. Usado pelo rastreio e pelo painel.
export const SECOES = [
  { id: 'topo', sel: '.hero', nome: 'Topo' },
  { id: 'dor', sel: '.dor', nome: 'A dor' },
  { id: 'guia', sel: '.guia', nome: 'O que tem no guia' },
  { id: 'recursos', sel: '.recursos', nome: 'Artes do guia (esteira)' },
  { id: 'checklist', sel: '.demo-sec', nome: 'App do plano Completo e checklist' },
  { id: 'oferta', sel: '.oferta', nome: 'Planos' },
  { id: 'faq', sel: '.faq', nome: 'Perguntas' },
  { id: 'fim', sel: '.fim', nome: 'Chamada final' },
  { id: 'rodape', sel: '.rodape', nome: 'Rodapé' },
];

export const nomeSecao = (id) => SECOES.find((s) => s.id === id)?.nome || id || '—';
export const indiceSecao = (id) => SECOES.findIndex((s) => s.id === id);

// Etapas do funil "Montar meu app" (/comecar/), na ordem. O funil avisa o rastreio a cada etapa.
export const ETAPAS = [
  { id: 'f-inicio', nome: 'Funil · abertura' },
  { id: 'f-especie', nome: 'Funil · espécie' },
  { id: 'f-nome', nome: 'Funil · nome e sexo' },
  { id: 'f-cor', nome: 'Funil · cor das penas' },
  { id: 'f-medos', nome: 'Funil · preocupações' },
  { id: 'f-som', nome: 'Funil · som do aviso' },
  { id: 'f-horas', nome: 'Funil · horários' },
  { id: 'f-montando', nome: 'Funil · montando o app' },
  { id: 'f-pronto', nome: 'Funil · app pronto' },
  { id: 'f-oferta', nome: 'Funil · oferta Completo R$ 27,90' },
  { id: 'f-pagar', nome: 'Foi para o pagamento' },
];
export const TODAS = [...SECOES, ...ETAPAS];
export const nomeLugar = (id) => TODAS.find((s) => s.id === id)?.nome || id || '—';
export const indiceEtapa = (id) => ETAPAS.findIndex((s) => s.id === id);
