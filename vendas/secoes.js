// Partes da página de vendas, na ordem em que aparecem. Usado pelo rastreio e pelo painel.
export const SECOES = [
  { id: 'topo', sel: '.hero', nome: 'Topo e vídeo' },
  { id: 'dor', sel: '.dor', nome: 'A dor' },
  { id: 'checklist', sel: '.demo-sec', nome: 'Checklist de teste' },
  { id: 'recursos', sel: '.recursos', nome: 'O que tem no Piu' },
  { id: 'passos', sel: '.passos', nome: 'Como começa' },
  { id: 'oferta', sel: '.oferta', nome: 'Oferta' },
  { id: 'faq', sel: '.faq', nome: 'Perguntas' },
  { id: 'fim', sel: '.fim', nome: 'Chamada final' },
  { id: 'rodape', sel: '.rodape', nome: 'Rodapé' },
];

export const nomeSecao = (id) => SECOES.find((s) => s.id === id)?.nome || id || '—';
export const indiceSecao = (id) => SECOES.findIndex((s) => s.id === id);
