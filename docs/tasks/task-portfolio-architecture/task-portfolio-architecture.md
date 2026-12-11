---
kind: task
name: task-portfolio-architecture
test_specs_aware: true
sources_mtime:
  docs/tasks/task-portfolio-architecture/context.md: "2026-12-10T15:24:35-03:00"
  docs/tasks/task-portfolio-architecture/library-refs.md: "2026-12-10T15:24:35-03:00"
  docs/decisions/technical-decisions-portfolio-architecture.md: "2026-12-10T15:15:16-03:00"
---

# Portfolio — Architecture and first cut (v1)

## Objective

> Initial architecture and first cut (v1) of the personal portfolio, derived from wireframe.excalidraw (Next/React static export, i18n, CMS, GitHub integration, npx CLI hero, GitHub Pages + is-a.dev). v1 delivers: routes /home, /whoami (without the contact form; contact links instead), /projects and /projects/{name}; i18n (en/pt); Sanity-backed content; GitHub data fetched at build; dev and prod pipelines; Storybook running locally; unit and integration tests. Deferred to later tasks: the /projects/{name}/{id} demo page, the contact-form Worker, published Storybook, per-project action buttons.

---

## Step Implementations

### SI-1 — Rendering and hosting model (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-01 — Rendering and hosting model (static vs server)`

**Technical actions:**

1. Criar o projeto Next.js em `projects/front/portfolio` com layout `src/` e App Router, e registrar as versões no `package.json` (per `portfolio-architecture/TD-01`).
2. Configurar o build como exportação estática, sem recursos que exigem servidor em runtime, de modo que todas as rotas de v1 saiam como arquivos estáticos publicáveis no GitHub Pages (per `portfolio-architecture/TD-01`).
3. Declarar os scripts `build` e `dev` no `package.json`.

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- O projeto instala as dependências e inicia em modo de desenvolvimento sem erro.
- O build de produção termina com sucesso e gera saída totalmente estática, sem artefatos de servidor.
- Nenhuma rota de v1 depende de um servidor em runtime.

---

### SI-2 — Testing strategy (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-11 — Testing strategy (unit and integration; no e2e for now)`

**Technical actions:**

1. Garantir Node 24.15 ou superior no ambiente (o Vitest 5 exige; o ambiente atual tem 22.6) e registrar a versão exigida no projeto (per `portfolio-architecture/TD-11`).
2. Instalar `vitest`, `@testing-library/react` e `msw` e fixar as versões no `package.json` (per `portfolio-architecture/TD-11`; docs em `library-refs.md`).
3. Criar `vitest.config.ts` com `environment: 'jsdom'` e `setupFiles: './vitest.setup.ts'`, e `vitest.setup.ts` com o ciclo de vida do `setupServer` do MSW, byte a byte conforme a seção Frontend Runtime (per `portfolio-architecture/TD-11`).
4. Declarar o script `test` no `package.json`.

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- `vitest` executa sob jsdom e aplica `vitest.setup.ts` antes de cada arquivo de teste.
- Uma requisição de rede sem handler do MSW faz o teste falhar.
- O script `test` termina com sucesso em um teste de fumaça de componente renderizado com `@testing-library/react`.

---

### SI-3 — Internationalization (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-04 — Internationalization (English + Portuguese)`

**Technical actions:**

1. Instalar a biblioteca de i18n compatível com Next 16 e exportação estática e registrar a versão no `package.json` (per `portfolio-architecture/TD-04`).
2. Configurar as rotas com prefixo de idioma obrigatório (`/en` e `/pt`), com os arquivos de mensagens de cada idioma (per `portfolio-architecture/TD-04`).
3. Implementar o redirecionamento no cliente em `/` para uma rota de idioma, já que a exportação estática não tem servidor para redirecionar (per `portfolio-architecture/TD-04`).

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- `/en` e `/pt` são geradas no build como rotas estáticas.
- Abrir `/` leva o navegador a uma rota de idioma.
- Um texto de interface exibe a mensagem do idioma correspondente em cada rota.

---

### SI-4 — Internationalization (Verification)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-04 — Internationalization (English + Portuguese)` → Verificação

**Technical actions:**

1. Adicionar os testes de unidade e de integração listados em Verificação do TD-04 (per `portfolio-architecture/TD-04`).

**Dependencies:** SI-2, SI-3

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| mensagens por idioma | Unit per `portfolio-architecture/TD-11`: o componente renderiza a mensagem correta em `en` e em `pt` | `src/i18n/messages.test.tsx` |
| redirecionamento de `/` | Integration per `portfolio-architecture/TD-11`: abrir `/` leva a uma rota de idioma | `src/i18n/root-redirect.test.tsx` |

**Acceptance criteria:**

- Os testes de Verificação do TD-04 existem e passam com o script `test`.
- O teste de redirecionamento falha se `/` deixar de levar a uma rota de idioma.

---

### SI-5 — Content management (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-03 — Content management (projects and free content)`

**Technical actions:**

1. Criar o projeto Sanity (plano gratuito) com o schema tipado de projetos e do conteúdo livre de `/whoami`, com campos localizados para `en` e `pt` (per `portfolio-architecture/TD-03`).
2. Implementar a camada de acesso ao conteúdo, que busca os documentos em tempo de build e devolve valores tipados, rejeitando documentos malformados (per `portfolio-architecture/TD-03`).
3. Configurar o webhook do Sanity para disparar um novo build ao publicar conteúdo, de modo que a edição não exija commit (per `portfolio-architecture/TD-03`).

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- O Studio abre e permite criar e publicar um projeto e um conteúdo de `/whoami`.
- A camada de acesso devolve o conteúdo publicado já tipado.
- Publicar conteúdo no Studio dispara um novo build.

---

### SI-6 — Content management (Verification)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-03 — Content management (projects and free content)` → Verificação

**Technical actions:**

1. Adicionar os testes de unidade e de integração listados em Verificação do TD-03, com as respostas do Sanity simuladas via MSW (per `portfolio-architecture/TD-03`, `portfolio-architecture/TD-11`).

**Dependencies:** SI-2, SI-5

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| camada de acesso ao conteúdo | Unit per `portfolio-architecture/TD-11`: devolve valores tipados e rejeita documento malformado | `src/lib/content/content.test.ts` |
| renderização a partir do Sanity | Integration per `portfolio-architecture/TD-11`: a página renderiza a partir de respostas simuladas (MSW) | `src/lib/content/content.integration.test.tsx` |

**Acceptance criteria:**

- Os testes de Verificação do TD-03 existem e passam com o script `test`.
- Um documento malformado simulado faz o teste de unidade falhar a validação.

---

### SI-7 — GitHub integration for projects (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-06 — GitHub integration for projects (data and social preview)`

**Technical actions:**

1. Implementar a busca em tempo de build dos dados dos repositórios de uma lista curada de projetos, usando um token de CI (per `portfolio-architecture/TD-06`).
2. Implementar o resolvedor da imagem de pré-visualização social: usa a imagem curada do conteúdo e, na falta dela, o cartão gerado (per `portfolio-architecture/TD-06`).
3. Configurar um rebuild diário agendado para manter os dados do GitHub atualizados (per `portfolio-architecture/TD-06`).

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- O build obtém os dados dos projetos listados sem nenhuma chamada ao GitHub a partir do navegador.
- Um projeto com imagem curada usa essa imagem; um projeto sem imagem usa o cartão gerado.
- O rebuild diário está agendado.

---

### SI-8 — GitHub integration for projects (Verification)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-06 — GitHub integration for projects (data and social preview)` → Verificação

**Technical actions:**

1. Adicionar os testes de unidade e de integração listados em Verificação do TD-06, com a API do GitHub simulada via MSW (per `portfolio-architecture/TD-06`, `portfolio-architecture/TD-11`).

**Dependencies:** SI-2, SI-7

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| resolvedor de imagem social | Unit per `portfolio-architecture/TD-11`: prefere a imagem curada e cai no cartão gerado | `src/lib/github/social-image.test.ts` |
| busca em build do GitHub | Integration per `portfolio-architecture/TD-11`: as páginas de projeto renderizam a partir da resposta simulada (MSW) | `src/lib/github/github.integration.test.tsx` |

**Acceptance criteria:**

- Os testes de Verificação do TD-06 existem e passam com o script `test`.
- Sem imagem curada, o resolvedor devolve o cartão gerado.

---

### SI-9 — Source of the hero "Editor" JSON (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-02 — Source of the hero "Editor" JSON (npx hiaguedes)`

**Technical actions:**

1. Implementar a busca em tempo de build do `info.json` publicado do pacote `hiaguedes`, mantendo o conteúdo exatamente como foi publicado, sem traduzir nem integrar com outras partes do sistema (per `portfolio-architecture/TD-02`).
2. Implementar o painel "Editor" do hero, que imprime o JSON recebido como está, sem estado de carregamento no cliente (per `portfolio-architecture/TD-02`).

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- O build obtém o JSON publicado e o painel o exibe sem alterações.
- O painel não faz nenhuma requisição no navegador.

---

### SI-10 — Source of the hero "Editor" JSON (Verification)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-02 — Source of the hero "Editor" JSON (npx hiaguedes)` → Verificação

**Technical actions:**

1. Adicionar os testes de unidade e de integração listados em Verificação do TD-02, com a busca do JSON simulada via MSW (per `portfolio-architecture/TD-02`, `portfolio-architecture/TD-11`).

**Dependencies:** SI-2, SI-9

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| painel "Editor" | Unit per `portfolio-architecture/TD-11`: renderiza o JSON recebido sem alterações | `src/components/hero-editor.test.tsx` |
| busca em build do JSON | Integration per `portfolio-architecture/TD-11`: o painel renderizado corresponde ao payload simulado (MSW) | `src/lib/hero/hero.integration.test.tsx` |

**Acceptance criteria:**

- Os testes de Verificação do TD-02 existem e passam com o script `test`.
- Um payload simulado diferente produz um painel diferente, sem nenhuma transformação do conteúdo.

---

### SI-11 — Design-system workbench (Setup)

**Frontend Runtime spec:** see `## Technical Specifications` → `### Frontend Runtime` → `#### portfolio-architecture/TD-05 — Design-system workbench (component visualization)`

**Technical actions:**

1. Instalar e configurar o Storybook para rodar localmente, verificando a compatibilidade com Next 16 e Tailwind 4 no momento da configuração (per `portfolio-architecture/TD-05`).
2. Declarar o script do Storybook no `package.json` e criar uma story para cada componente compartilhado já existente (per `portfolio-architecture/TD-05`).

**Dependencies:** —

**Tests:** _(empty — Setup SI; smoke-gated by AC; behavior tests live in Migration + Verification SIs)_

**Acceptance criteria:**

- O Storybook inicia localmente e carrega as stories.
- Cada componente compartilhado tem ao menos uma story.
- A publicação do Storybook não faz parte de v1.

---

### SI-12 — Rota `/home` com o hero

**Description:** Entrega a rota `/home` em `en` e `pt`, com o painel "Editor" do hero alimentado pelo JSON do pacote `hiaguedes`.

**Technical actions:**

1. Criar a rota `/home` sob os prefixos de idioma e montar o painel "Editor" nela (per `portfolio-architecture/TD-02`, `portfolio-architecture/TD-04`).
2. Adicionar o texto de interface de `/home` nos arquivos de mensagens `en` e `pt` (per `portfolio-architecture/TD-04`).

**Dependencies:** SI-3, SI-9

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| página `/home` | Integration per `portfolio-architecture/TD-11`: renderiza o painel "Editor" e o texto no idioma da rota | `src/app/[locale]/home/home.integration.test.tsx` |

**Acceptance criteria:**

- `/en/home` e `/pt/home` são geradas no build.
- A página exibe o painel "Editor" com o JSON publicado.
- O texto da página muda conforme o idioma da rota.

---

### SI-13 — Rota `/whoami` (sem formulário de contato)

**Description:** Entrega a rota `/whoami` em `en` e `pt`, com linha do tempo, download do currículo e links de contato no lugar do formulário, que fica para uma tarefa futura.

**Technical actions:**

1. Criar a rota `/whoami` lendo a linha do tempo e o conteúdo livre da camada de conteúdo (per `portfolio-architecture/TD-03`, `portfolio-architecture/TD-04`).
2. Adicionar o link de download do currículo e os links de contato, sem formulário nem endpoint de envio (per `portfolio-architecture/TD-09`, que está fora de v1).
3. Adicionar o texto de interface de `/whoami` nos arquivos de mensagens `en` e `pt` (per `portfolio-architecture/TD-04`).

**Dependencies:** SI-3, SI-5

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| página `/whoami` | Integration per `portfolio-architecture/TD-11`: renderiza a linha do tempo, o link do currículo e os links de contato a partir do conteúdo simulado (MSW) | `src/app/[locale]/whoami/whoami.integration.test.tsx` |

**Acceptance criteria:**

- `/en/whoami` e `/pt/whoami` são geradas no build.
- A página exibe a linha do tempo vinda do conteúdo publicado.
- A página oferece o download do currículo e links de contato.
- A página não contém formulário de contato.

---

### SI-14 — Rotas `/projects` e `/projects/{name}`

**Description:** Entrega a grade de cartões de projetos e a página de cada projeto, combinando o conteúdo do Sanity com os dados do GitHub.

**Technical actions:**

1. Criar `/projects` com a grade de cartões, usando o conteúdo e os dados do GitHub obtidos em build (per `portfolio-architecture/TD-03`, `portfolio-architecture/TD-06`).
2. Criar `/projects/{name}` gerando estaticamente uma página por projeto listado e exibindo a pré-visualização social resolvida (per `portfolio-architecture/TD-01`, `portfolio-architecture/TD-06`).
3. Adicionar o texto de interface dessas rotas nos arquivos de mensagens `en` e `pt` (per `portfolio-architecture/TD-04`).

**Dependencies:** SI-3, SI-5, SI-7

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| página `/projects` | Integration per `portfolio-architecture/TD-11`: renderiza um cartão por projeto a partir de conteúdo e GitHub simulados (MSW) | `src/app/[locale]/projects/projects.integration.test.tsx` |
| página `/projects/{name}` | Integration per `portfolio-architecture/TD-11`: renderiza os dados do projeto e a imagem social resolvida | `src/app/[locale]/projects/[name]/project.integration.test.tsx` |

**Acceptance criteria:**

- `/en/projects` e `/pt/projects` listam um cartão por projeto publicado.
- Cada projeto listado gera `/{locale}/projects/{name}` no build.
- A página do projeto usa a imagem curada ou, na falta dela, o cartão gerado.

---

### SI-15 — Pipeline de publicação em produção (GitHub Pages + is-a.dev)

**Description:** Publica o site em produção quando há push na `main`: o mesmo build de teste (SI-16) gera o artefato que vai para o GitHub Pages, servido no domínio is-a.dev. Não há ambiente de dev publicado; a branch `develop` só testa (SI-16).

**Technical actions:**

1. Criar o job de publicação no GitHub Pages disparado por push na `main`, reaproveitando o build de teste e o gatilho de rebuild (per `portfolio-architecture/TD-10`, `portfolio-architecture/TD-01`).
2. Configurar o domínio is-a.dev por CNAME no Pages (per `portfolio-architecture/TD-01`, `portfolio-architecture/TD-10`). Sem `basePath`, pois o site fica na raiz do domínio.
3. Configurar os gatilhos de rebuild de produção: webhook do Sanity (SI-5) e agenda diária (SI-7).

**Dependencies:** SI-1, SI-2, SI-5, SI-7, SI-16

**Tests:** _(empty — Infra)_

**Acceptance criteria:**

- Um push na `main` publica o site no GitHub Pages e o domínio is-a.dev responde na raiz.
- Um teste falhando impede a publicação.
- Um publish no Sanity dispara uma nova publicação em produção.

---

### SI-16 — Ambientes develop e main (Setup)

**Description:** Define o fluxo de ambientes. A branch `develop` roda testes e build como checagem, sem publicar. A `main` é o gatilho de produção (SI-15). O build atual do repositório vira o build de teste da `develop`.

**Technical actions:**

1. Criar a branch `develop` a partir da `main` no remoto `Hiaguedes/portfolio` (per `CLAUDE.md`: branch derivada de `main`).
2. Ajustar `.github/workflows/rebuild.yml`: push em `develop` roda testes e build, sem publicação; push e `repository_dispatch` na `main` seguem para a publicação do SI-15.
3. Passar `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}` ao build, para a busca do GitHub (SI-7) não ficar limitada a 60 req/h.
4. Registrar o subdomínio `hiaguedes.is-a.dev` apontando para o Pages do repositório (per `portfolio-architecture/TD-01`).

**Dependencies:** SI-1, SI-2, SI-7

**Tests:** _(empty — Infra; comportamento verificado pelos critérios de aceite)_

**Acceptance criteria:**

- Um push em `develop` roda testes e build e não publica nada.
- A branch `develop` existe no remoto e nasceu da `main`.
- O build recebe `GITHUB_TOKEN` por `secrets.GITHUB_TOKEN`, sem variável de repositório.

---

### SI-17 — Tokens de design e componentes base (shadcn) (Setup)

**Description:** Define os tokens de design no padrão DTCG (designtokens.org), gera as variáveis CSS com a paleta "Snow country" e tema claro e escuro, cria os componentes base no padrão shadcn (Button, Card, Badge) e aplica esses componentes nas telas `/home`, `/whoami` e `/projects` (incluindo `/projects/{name}`). O destaque (accent) não é definido nesta SI (TD-05).

**Technical actions:**

1. Criar `design/tokens.json` no formato DTCG: a paleta "Snow country" (5 tons, de `#D6DADF` a `#252A32`) e os papéis semânticos (background, foreground, card, muted, border, input, ring, primary, secondary, destructive). Sem accent (per `portfolio-architecture/TD-05`).
2. Gerar `src/styles/tokens.css` a partir de `design/tokens.json` com `scripts/build-tokens.mjs`: variáveis em `:root`, a versão escura em `@media (prefers-color-scheme: dark)` e o bloco `@theme inline` que expõe as cores às utilidades do Tailwind.
3. Criar `src/lib/utils.ts` com `cn` (clsx + tailwind-merge) e os componentes `src/components/ui/button.tsx`, `card.tsx` e `badge.tsx` no padrão shadcn (`class-variance-authority` para variantes, `Slot` para `asChild`).
4. Aplicar os componentes nas telas `/home`, `/whoami` e `/projects` (grade e página de projeto), mantendo os textos e dados existentes.

**Dependencies:** SI-11, SI-12, SI-13, SI-14

**Tests:**

| Artifact | Layer | Test file |
|----------|-------|-----------|
| `src/components/ui/button.tsx` | Unit: variantes, tamanhos e `asChild` | `src/components/ui/button.test.tsx` |
| `src/styles/tokens.css` | Unit: gerado a partir de `design/tokens.json` (paleta e tema escuro presentes; arquivo commitado igual ao gerado) | `src/styles/tokens.test.ts` |

**Acceptance criteria:**

- `design/tokens.json` segue o formato DTCG (`$value`, `$type`, `$description`).
- `src/styles/tokens.css` é gerado pelo script e está sincronizado com `design/tokens.json`.
- As telas `/home`, `/whoami` e `/projects` usam os componentes `ui/`, sem cor fora dos tokens.
- Os componentes têm story no Storybook (per `portfolio-architecture/TD-05`).

---

## Technical Specifications

### Frontend Runtime

#### portfolio-architecture/TD-01 — Rendering and hosting model (static vs server)

**Pattern:** Decision A. The wireframe's constraints (GitHub Pages, CNAME, free) are all static-compatible, and the only static-hostile feature (contact form) has a cheap external fix; revisit B only if a feature truly needs a server.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; the concrete build configuration is materialized by the owning SI against the Next.js static-export docs._

**Aplicação:** logic-only phase (no UI surface to reference). Adopts the pattern: every route in v1 (`/home`, `/whoami`, `/projects`, `/projects/{name}`) and every future route. Excludes / boundaries: anything needing a server runtime (the contact-form endpoint is a separate deployable, see TD-09, out of v1).

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** n/a (build-level decision).
- **Integration:** the production build succeeds as a fully static output and every v1 route is emitted.
- **E2E:** deferred (no e2e for now, TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-02 — Source of the hero "Editor" JSON (npx hiaguedes)

**Pattern:** Decision A. The panel is decorative and read-only, so build-time rendering avoids a client loading state and any change to the CLI repo, with the daily rebuild already planned for GitHub data (TD-06) keeping it fresh; B is the pick only if you want it live without a rebuild.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; the fetch is materialized by the owning SI._

**Aplicação:** logic-only phase. Adopts the pattern: the `/home` hero "Editor" panel. Excludes / boundaries: no other screen consumes this JSON; it is printed as-is, not translated or integrated with other parts of the system.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** the panel renders whatever JSON it receives, verbatim.
- **Integration:** the build-time fetch is mocked (MSW) and the rendered panel matches the mocked payload.
- **E2E:** deferred (TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-03 — Content management (projects and free content)

**Pattern:** Decision C. Option C with Sanity as the default candidate — it satisfies "log in and change without committing", has the most generous free tier, and keeps content typed (Sanity schema, optionally validated with Zod at build); the schema-typed layer keeps a later switch to D (or another vendor) cheap. Trade-offs: rebuild latency of minutes, a studio that needs developer setup, and mobile editing unverified (test the Sanity Studio on your phone before committing). Choose D instead if phone editing and reusing Notion matter more than editor-side validation. Option A is now only a fallback/seed format.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; the Sanity schema is materialized by the owning SI._

**Aplicação:** logic-only phase. Adopts the pattern: all editorial content in v1 (projects, `/whoami` timeline and resume, copy for en/pt). Excludes / boundaries: per-project action buttons (deferred, TD-08). Open point carried from the decision: validate phone editing of the Studio after v1.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** the content-access layer returns typed values and rejects malformed documents.
- **Integration:** pages render from mocked Sanity responses (MSW).
- **E2E:** deferred (TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-04 — Internationalization (English + Portuguese)

**Pattern:** Decision A. Ecosystem fit with Next 16 and the static constraint is solvable with a client redirect at `/`; Option C is a legitimate choice if UI copy stays tiny.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; routing and message files are materialized by the owning SI._

**Aplicação:** logic-only phase. Adopts the pattern: every v1 route and all UI copy, in English and Portuguese. Excludes / boundaries: the hero JSON from the CLI package is not translated (TD-02).

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** components render the correct message for each locale.
- **Integration:** the `/` client redirect lands on a locale route.
- **E2E:** deferred (TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-05 — Design-system workbench (component visualization)

**Pattern:** Decision A. It is what the wireframe intended, and Storybook can be deployed alongside the site as a showpiece; the cost is heavier tooling and one more CI job (check Storybook's compatibility with Next 16 / Tailwind 4 at setup time). C remains the cheap fallback if the catalog stays tiny.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; Storybook configuration is materialized by the owning SI._

**Aplicação:** logic-only phase. Adopts the pattern: every shared UI component created in v1 gets a story. Excludes / boundaries: publishing Storybook is deferred beyond v1 (it runs locally only).

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** n/a.
- **Integration:** Storybook starts locally and the stories load; compatibility with Next 16 / Tailwind 4 is checked at setup time.
- **E2E:** deferred (TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-06 — GitHub integration for projects (data and social preview)

**Pattern:** Decision A. Static host plus a one-person repo list; curated images in content remain the source for the social preview (fallback to the generated card), avoiding reliance on an unofficial URL.

**Setup:** _No canonical snippet — the Decisions Detail carries the rationale only; the build-time fetch is materialized by the owning SI._

**Aplicação:** logic-only phase. Adopts the pattern: `/projects` and `/projects/{name}` data and social-preview images. Excludes / boundaries: nothing is fetched from the browser at runtime.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** the image resolver prefers the curated image and falls back to the generated card.
- **Integration:** the build-time GitHub fetch is mocked (MSW) and the project pages render from it.
- **E2E:** deferred (TD-11).
- **Regression guards:** none (greenfield).

#### portfolio-architecture/TD-07 — Project demo page (IDE with Code and Terminal/UI)

**Pattern:** Decision C baseline, A or D per project. Option C as the baseline for every project (terminal recordings generated reproducibly in CI, e.g. with VHS, so they do not rot), with Option A or D switched on per project through the action flags in TD-08 when a project is a good fit (JS/Node → A; Go CLI → D wasm; API → D deployed instance) — C is the only option that covers every language on a static host without extra infrastructure.

**Setup:** _Out of v1 — the `/projects/{name}/{id}` demo page is deferred to a later task; no setup is produced in this phase._

**Aplicação:** logic-only phase. Adopts the pattern: the future `/projects/{name}/{id}` page. Excludes / boundaries: everything in v1.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** none in v1 (deferred).
- **Integration:** none in v1 (deferred).
- **E2E:** deferred (TD-11).
- **Regression guards:** none.

#### portfolio-architecture/TD-08 — Per-project action buttons and feature flags

**Pattern:** Decision A. The flags are really content attributes and the only "audience" is you across `dev`/`main`; B is worth it only if demoing feature-flag practice is itself a goal.

**Setup:** _Out of v1 — per-project action buttons are deferred to a later task; no setup is produced in this phase._

**Aplicação:** logic-only phase. Adopts the pattern: future per-project actions declared in Sanity content (TD-03). Excludes / boundaries: everything in v1.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** none in v1 (deferred).
- **Integration:** none in v1 (deferred).
- **E2E:** deferred (TD-11).
- **Regression guards:** none.

#### portfolio-architecture/TD-09 — "Let's work together" contact form on a static host

**Pattern:** Decision B. Own serverless endpoint (Cloudflare Worker or similar + email provider + Turnstile): full control of the data, budget-based routing and auto-reply, and the endpoint can itself be a showcased project; the accepted cost is a second deployable with secrets, CORS and rate limiting to maintain. This is the user's choice over the originally researched recommendation (Option A, a third-party form endpoint, the lowest-cost way to keep the form on a static host).

**Setup:** _Out of v1 — the contact-form Worker is deferred to a later task; `/whoami` shows contact links instead. The email-sender choice is made at implementation time._

**Aplicação:** logic-only phase. Adopts the pattern: the future contact form on `/whoami`. Excludes / boundaries: everything in v1.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** none in v1 (deferred).
- **Integration:** none in v1 (deferred).
- **E2E:** deferred (TD-11).
- **Regression guards:** none.

#### portfolio-architecture/TD-11 — Testing strategy (unit and integration; no e2e for now)

**Pattern:** Decision A. It matches the Next docs' Vitest path and the fast feedback loop; the Node version bump is a one-time cost and the async-RSC limit applies to Jest equally.

**Setup:**

```ts
// vitest.config.ts (frontend project root)
test: {
  environment: 'jsdom',
  setupFiles: './vitest.setup.ts',
}

// vitest.setup.ts
const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

Libraries: vitest, @testing-library/react, msw (cached in `library-refs.md`). `onUnhandledFrame` is the msw 3.x name (earlier majors: `onUnhandledRequest`) — confirm against the installed version.

**Aplicação:** logic-only phase. Adopts the pattern: all v1 code — unit and integration tests, with network access mocked via MSW. Excludes / boundaries: e2e is out of scope for now; async Server Components are not testable with Vitest, so keep their logic in plain functions and test those.

**Migração:** _No existing files require refactor — Setup SI is the only application of this pattern in the current phase._

**Verificação:**

- **Unit:** `vitest` runs under jsdom with the setup file applied.
- **Integration:** an unmocked network call fails the test (strict unhandled-request handling).
- **E2E:** deferred.
- **Regression guards:** none (greenfield). Environment note: Vitest 5 needs Node 24.15+ and the current environment has 22.6, so the Node upgrade belongs to the setup SI.

---

## Dependency Map

SI-1 (root — scaffold estático)
├── SI-15 — depends on SI-1, SI-2, SI-5, SI-7, SI-16 (publicação em produção a partir da main)
├── SI-16 — depends on SI-1, SI-2, SI-7 (ambientes develop/main)
SI-2 (root — testes)
├── SI-4 — depends on SI-2, SI-3
├── SI-6 — depends on SI-2, SI-5
├── SI-8 — depends on SI-2, SI-7
└── SI-10 — depends on SI-2, SI-9
SI-3 (root — i18n)
├── SI-4
├── SI-12 — depends on SI-3, SI-9
├── SI-13 — depends on SI-3, SI-5
└── SI-14 — depends on SI-3, SI-5, SI-7
SI-5 (root — conteúdo)
├── SI-6
├── SI-13
├── SI-14
└── SI-15
SI-7 (root — GitHub)
├── SI-8
├── SI-14
└── SI-15
SI-9 (root — JSON do hero)
├── SI-10
└── SI-12
SI-11 (root, independente — Storybook)
├── SI-17 — depends on SI-11, SI-12, SI-13, SI-14 (tokens de design e componentes base)

---

## Deliverables

- [ ] SI-1 — Rendering and hosting model (Setup)
- [ ] SI-2 — Testing strategy (Setup)
- [ ] SI-3 — Internationalization (Setup)
- [ ] SI-4 — Internationalization (Verification)
- [ ] SI-5 — Content management (Setup)
- [ ] SI-6 — Content management (Verification)
- [ ] SI-7 — GitHub integration for projects (Setup)
- [ ] SI-8 — GitHub integration for projects (Verification)
- [ ] SI-9 — Source of the hero "Editor" JSON (Setup)
- [ ] SI-10 — Source of the hero "Editor" JSON (Verification)
- [ ] SI-11 — Design-system workbench (Setup)
- [ ] SI-12 — Rota `/home` com o hero
- [ ] SI-13 — Rota `/whoami` (sem formulário de contato)
- [ ] SI-14 — Rotas `/projects` e `/projects/{name}`
- [ ] SI-15 — Pipeline de publicação em produção (GitHub Pages + is-a.dev)
- [ ] SI-16 — Ambientes develop e main (Setup)
- [ ] SI-17 — Tokens de design e componentes base (shadcn) (Setup)

**Full test suites:**

- [ ] Frontend tests pass (`cd projects/front/portfolio && npm test`)
- [ ] Static build passes (`cd projects/front/portfolio && npm run build`)
