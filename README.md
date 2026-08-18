# readme-stats

API própria de cards SVG para o README de perfil do GitHub, substituindo o [github-readme-stats](https://github.com/anuraghazra/github-readme-stats) público. Gera os cards dinamicamente a partir da API GraphQL do GitHub e roda como serverless functions na Vercel.

## Endpoints

### `GET /api` — stats gerais

```
https://<seu-deploy>.vercel.app/api?username=ghpm99&show_icons=true&theme=dracula&line_height=27
```

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `username` | string | — | **Obrigatório.** Login do GitHub |
| `theme` | string | `default` | Tema do card (`default`, `dracula`) |
| `show_icons` | boolean | `false` | Exibe ícones ao lado de cada stat |
| `line_height` | number | `25` | Altura de cada linha (15–50) |
| `hide` | lista | — | Stats a ocultar: `stars,commits,prs,issues,contribs` |
| `hide_rank` | boolean | `false` | Oculta o círculo de rank |
| `hide_border` | boolean | `false` | Oculta a borda do card |
| `custom_title` | string | — | Substitui o título do card |

### `GET /api/top-langs` — linguagens mais usadas

```
https://<seu-deploy>.vercel.app/api/top-langs?username=ghpm99&theme=dracula&hide_langs_below=1
```

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `username` | string | — | **Obrigatório.** Login do GitHub |
| `theme` | string | `default` | Tema do card (`default`, `dracula`) |
| `hide_langs_below` | number | `0` | Oculta linguagens abaixo de N% (os percentuais restantes são renormalizados) |
| `langs_count` | number | `5` | Quantidade máxima de linguagens (1–20) |
| `hide` | lista | — | Linguagens a ocultar, ex.: `hide=html,css` |
| `hide_border` | boolean | `false` | Oculta a borda do card |
| `custom_title` | string | — | Substitui o título do card |

## Deploy na Vercel

1. Importe este repositório na Vercel (framework preset: **Other** — as functions em `api/` são detectadas automaticamente).
2. Crie um **classic token** em <https://github.com/settings/tokens> — *Generate new token (classic)*. **Não marque nenhum escopo.** Um token sem escopos acessa apenas informação pública, que é exatamente o que as duas queries pedem. Fine-grained tokens não conseguem ler `contributionsCollection` e falham com `Resource not accessible by personal access token`.
3. Em **Settings → Environment Variables**, adicione `GITHUB_TOKEN` com o token criado. Cole o valor sem espaços, quebras de linha ou aspas.
4. Faça um **novo deploy** — variáveis de ambiente só entram em vigor em builds criados depois delas.
5. Use as URLs acima no README do perfil.

### Por que nenhum escopo

O endpoint é público e aceita `?username=` arbitrário, então o token do servidor responde por requisições de qualquer pessoa. Conceder `repo` faria `repositories(ownerAffiliations: OWNER)` incluir **repositórios privados** ao consultar o dono do token — nomes, linguagens e estrelas de repositório privado sairiam no SVG público. O preço de não conceder `repo` é que `Total Commits` conta apenas contribuições públicas.

### Erro `Resource not accessible by personal access token`

O token é fine-grained. Troque por um classic token sem escopos e faça um novo deploy.

### Erro `GitHub API responded with status 401`

O token chegou até o GitHub e foi recusado. Em ordem de probabilidade: token expirado ou revogado; valor colado com espaço/quebra de linha/aspas; token truncado ao copiar; fine-grained token sem nenhuma permissão. Valide o token isolado com:

```sh
curl -X POST -H "Authorization: bearer $GITHUB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"query { viewer { login } }"}' \
  https://api.github.com/graphql
```

## Desenvolvimento

```sh
npm install
npm run lint   # eslint
npm test       # vitest
npm run build  # tsc --noEmit
npm run dev    # vercel dev (precisa do vercel CLI logado e de GITHUB_TOKEN no .env)
```

## Limitações conhecidas

- As estrelas somam os 100 repositórios próprios mais estrelados (suficiente para contas com até 100 repos relevantes).
- `Total Commits` usa o total do ano corrente (`contributionsCollection`), igual ao comportamento padrão do github-readme-stats.
- As respostas são cacheadas por 4h (`s-maxage=14400`) + `stale-while-revalidate` de 24h.
