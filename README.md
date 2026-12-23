# Piu: o bichinho virtual que é a sua ave de verdade

PWA (web app instalável) em que a pessoa escolhe a ave que tem em casa e cuida dela no app,
mas o cuidado é o da vida real: um checklist diário que muda conforme a espécie e o dia da semana.

## O que tem

- **Escolha da ave**: calopsita, periquito, agapornis, canário, papagaio, ring-neck, mandarim, jandaia ou outra. Nome e cor das penas.
- **Minha ave**: a ave animada (pula e manda coração quando toca nela), barrinhas de Fome, Água, Saúde, Alegria e Limpeza, e o checklist do dia. Cada item tem "Por que isso importa?".
- **Checklist que muda todo dia**: água, comida e verdura sempre; fruta, cálcio e banho nos dias certos para cada espécie; banho de sol 6 dias por semana; uma tarefa semanal diferente por dia (pesagem, lavar poleiros, rodízio de brinquedos, checkup, treino, limpeza completa, forrageamento).
- **Gamificação**: sementes por cuidado (+5, +20 no checklist completo), sequência de dias 🔥 e acessórios (lacinho, chapéu, óculos, coroa).
- **Notificações**: lembrete às 18h e 20h se o checklist não estiver completo, e uma dica a cada 2 horas das 8h às 20h. Chegam com o app fechado (push).
- **Vet IA (Dra. Pena)**: chat com o Claude, orientado como especialista em aves, que sabe a espécie, o nome, as pesagens e o checklist do dia.
- **Aprender**: aulas (com vídeo do YouTube opcional), receitas e uma lista de perigos.
- **Guia**: os 78 guias visuais em desenho (doenças, receitas e alimentação, brinquedos e ambiente, cuidados e espécies), com busca e filtros por categoria e espécie. Toque num guia para ver a página inteira, com zoom.

- **Guias extras** (na aba Guia): os 4 order bumps do checkout, com página própria em `extras/`: emergência, filhotes e papinha, 30 brincadeiras e adaptação e confiança.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `index.html`, `styles.css`, `app.js` | O app |
| `shared/data.js` | **Conteúdo**: espécies, regras do checklist, dicas, aulas, receitas, perigos |
| `guia/catalogo.js`, `guia/paginas/` | Os 78 guias visuais da aba Guia (miniaturas no catálogo; a página inteira de cada guia é carregada só ao abrir) |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA (instalação, offline, push) |
| `api/vet.js` | IA veterinária (Claude) |
| `api/push.js` | Guarda a inscrição de notificação e o progresso do dia |
| `api/cron.js` | Roda de hora em hora e envia lembretes e dicas |
| `api/config.js` | Diz ao app o que o servidor tem configurado |
| `vendas/rastreio.js`, `api/rastro.js`, `api/painel.js`, `painel/` | Rastreio da página de vendas e painel de visitas |
| `dev-server.ps1` | Servidor local só para ver as telas (sem IA nem push) |

### Adicionar aulas e receitas

Edite `LESSONS` e `RECIPES` em `shared/data.js`. Para uma aula com vídeo, coloque o link do YouTube em `videoUrl`.

## Publicar na Vercel

1. Instale o [Node.js](https://nodejs.org) 20 ou mais novo e rode `npm install` nesta pasta.
2. Gere as chaves de notificação: `npx web-push generate-vapid-keys`.
3. Crie o projeto na Vercel (pelo GitHub ou com `npx vercel`).
4. No painel do projeto, em **Storage**, adicione um banco **Upstash Redis**. Ele cria `KV_REST_API_URL` e `KV_REST_API_TOKEN` sozinho.
5. Em **Settings → Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY`: crie em [console.anthropic.com](https://console.anthropic.com) → API Keys.
   - `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY`: as do passo 2.
   - `VAPID_SUBJECT`: `mailto:` + um e-mail de contato.
   - `CRON_SECRET`: qualquer texto longo e aleatório.
6. Faça o deploy de novo para as variáveis valerem.

### Sobre o cron de hora em hora

`/api/cron` precisa ser chamado de hora em hora. O jeito grátis é um agendador como o
[cron-job.org](https://cron-job.org): chamada `GET` de hora em hora (no minuto 0) para
`https://SEU-APP.vercel.app/api/cron` com o cabeçalho `Authorization: Bearer SEU_CRON_SECRET`.

No **plano Pro** da Vercel dá pra fazer isso pela própria Vercel, adicionando ao `vercel.json`:
`"crons": [{ "path": "/api/cron", "schedule": "0 * * * *" }]`.

## Notificações no celular

- **Android (Chrome)**: funciona direto no navegador e melhor ainda instalado ("Instalar app").
- **iPhone (iOS 16.4+)**: só funciona com o app adicionado à Tela de Início (Compartilhar → "Adicionar à Tela de Início") e aberto por lá. O app mostra esse aviso.
- Sem o servidor configurado, os lembretes ainda funcionam enquanto o app estiver aberto.

## Custos da IA

A Dra. Pena usa o modelo `claude-opus-5-5` (US$ 4 por milhão de tokens de entrada, US$ 20 por milhão de saída).
Uma pergunta típica custa alguns centavos de dólar. Há um limite simples de 20 perguntas a cada 10 minutos por IP.
Para gastar menos, troque o modelo em `api/vet.js` (por exemplo, `claude-sonnet-5-5`).

## Privacidade

Os dados da ave, do checklist e do chat ficam salvos no próprio aparelho (localStorage).
O servidor só guarda, para quem ativa notificações: um id aleatório, a inscrição de push, nome e espécie da ave, fuso horário e o progresso do dia.
As perguntas da Vet IA são enviadas à API da Anthropic para gerar a resposta.

## Testar as telas localmente (Windows, sem Node)

```powershell
powershell -ExecutionPolicy Bypass -File dev-server.ps1
```

Abra http://localhost:5173. A IA e o push só funcionam depois de publicar.

## Painel de visitas da página de vendas

`/painel/` mostra ao vivo onde cada visitante está na página de vendas (atualiza a cada 3 segundos)
e guarda o histórico de cada visita por 90 dias: de onde veio (UTM do anúncio), aparelho, cidade
aproximada, até onde rolou, onde saiu, vídeo, checklist de teste e cliques em comprar.

- `vendas/rastreio.js` manda os eventos para `api/rastro.js`, que grava no Postgres do Supabase (tabelas `rastro_visitas` e `rastro_eventos`, criadas sozinhas).
- `api/painel.js` entrega os dados ao painel, protegido por senha.
- Não guarda IP nem nada que a pessoa digita.

Para ligar:
1. Em **Storage**, ligue um banco **Supabase** ao projeto (ele cria `POSTGRES_URL`).
2. Em **Settings → Environment Variables**, crie `PAINEL_SENHA` com uma senha só sua.
3. Faça o deploy de novo e abra `https://SEU-APP.vercel.app/painel/`.

Enquanto o banco não estiver ligado, o rastreio desliga sozinho e a página de vendas funciona normal.
