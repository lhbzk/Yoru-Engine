# Yoru Scraper API

Camada intermediária independente em **Hono + TypeScript + Cheerio** para o ecossistema **YORU ANIMES TV**, projetada para rodar nativamente no **Cloudflare Workers**.

## Arquitetura

- **Kuhi**: Metadados visuais (capas, banners em alta definição).
- **Yoru Scraper API**: Consulta o catálogo autorizado, identifica disponibilidade de idiomas com rigor e fornece episódios e fontes de reprodução.
- **Yoru Android / Android TV**: Consome respostas normalizadas ordenadas por prioridade de idioma (`pt-BR` > `pt` > `en` > `ja` > `unknown`).

## Instalação e Execução Local

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

## Testes Automatizados

```bash
npm test
npm run typecheck
```

## Deploy no Cloudflare Workers

1. Configure as variáveis de ambiente no painel ou em `wrangler.toml`.
2. Defina o segredo de diagnóstico: `npx wrangler secret put ADMIN_DIAGNOSTIC_KEY`
3. Publique: `npm run deploy`

## Rotas Disponíveis

- `GET /health` — Status público da API.
- `GET /admin/diagnostics` — Diagnóstico protegido (requer header `X-Admin-Key`).
- `GET /search?q=naruto&language=pt-BR&dub=true&sub=true&page=1` — Pesquisa normalizada e ordenada por idioma.
- `GET /anime/:id` — Detalhes completos do anime.
- `GET /episodes/:id` — Lista completa de episódios com numeração real e idiomas.
- `GET /episode/:id` — Detalhes individuais de um episódio.
- `GET /stream?episodeId=...` — Extração de fontes autorizadas (`direct` ou `embed`).
