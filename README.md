# Portfólio GitHub — Gregor Neetzow

Este projeto é um site estático de portfólio com tema cyberfuturista, publicado de forma otimizada para deploy na Vercel.

## Visão geral

A página principal busca automaticamente os repositórios públicos do GitHub do usuário `gregnights` e exibe:
- cartões de projeto com nome, descrição, data de atualização e link para o README;
- ícones de tecnologias detectadas a partir da linguagem e dos tópicos do repositório;
- destaque especial para o projeto `Garapuvu` e link ao seu README.

Além disso, o site inclui:
- currículo editável com exportação local para PDF;
- design responsivo e mobile-first;
- UI cyberfuturista com cores neon e alto contraste;
- elementos acessíveis com foco visível e link pular para o conteúdo;
- footer com ícones e links para LinkedIn, GitHub e Garapuvu.

## Estrutura do projeto

- `index.html` — página principal e estrutura do portfólio.
- `styles.css` — tema, layout responsivo e acessibilidade visual.
- `script.js` — busca de repositórios GitHub, renderização de cards, exportação PDF e data dinâmica.
- `vercel.json` — configuração para deploy estático na Vercel.
- `package.json` — scripts de teste e dependências de desenvolvimento.
- `playwright.config.js` — configuração padrão de testes Playwright.
- `playwright.slow.config.js` — configuração de testes com modo lento e interface visível.
- `tests/` — validações automatizadas para acessibilidade e exportação de PDF.

## Funcionalidades principais

1. Busca de repositórios públicos do GitHub.
2. Cards de projeto com link direto para o repo e README.
3. Seção de currículo editável com botão de exportar para PDF.
4. Seção de destaque do projeto Garapuvu.
5. Footer com LinkedIn, GitHub e Garapuvu.
6. Layout responsivo e compatível com dispositivos móveis.
7. Melhorias de acessibilidade WCAG, incluindo foco visível e cores contrastantes.

## Como usar

### Instalação

```powershell
npm install
```

### Executar localmente

Abra `index.html` diretamente no navegador ou use um servidor estático.

### Testes

- Executar todos os testes:
  ```powershell
npm test
```
- Executar testes Playwright com interface:
  ```powershell
npm run test:headed
```
- Executar testes no modo lento e visível:
  ```powershell
npm run test:headed:slow
```

> Observação: os testes usam o Playwright e o navegador Chromium deve estar instalado. Se necessário, execute `npx playwright install chromium`.

## Deploy na Vercel

Este repositório está prontamente configurado para deployment como site estático.

### Deploy via site Vercel

1. Suba o repositório para o GitHub.
2. Acesse https://vercel.com/new.
3. Conecte sua conta GitHub e selecione este repositório.
4. Use as configurações padrão de projeto estático.
5. O deploy será feito automaticamente a cada push.

### Deploy com CLI Vercel

```powershell
npm i -g vercel
vercel login
vercel --prod
```

## Personalização

- Altere `username` em `script.js` para usar outro usuário do GitHub.
- Edite o conteúdo de `#cvContent` para personalizar o currículo antes de exportar.
- Atualize as URLs do footer em `index.html` para os seus perfis reais.
- Melhore o destaque do `Garapuvu` editando o texto da seção correspondente.

## Observações

- O PDF é gerado localmente no navegador usando `html2pdf.js`.
- O projeto não possui backend; todas as requisições de repositórios são feitas diretamente ao GitHub.
- O deploy na Vercel utiliza `vercel.json` para redirecionar todas as rotas para `index.html`.

## .gitignore

O arquivo `.gitignore` protege arquivos gerados localmente e pastas de dependências.

## Contato

Se quiser ajuda para configurar o deploy ou ajustar os testes, posso ajudar a melhorar a integração com GitHub e Vercel.