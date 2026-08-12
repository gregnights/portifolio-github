# Portfólio — Deploy na Vercel

Este repositório contém uma página estática para publicar seu portfólio no Vercel.

O que foi implementado:

- `index.html`: página principal que busca repositórios públicos do GitHub do usuário `gregnights` e tenta renderizar os READMEs.
- `styles.css`: estilos simples e responsivos.
- `script.js`: lógica para buscar repositórios, destacar o projeto `garapuvu` e exportar o currículo para PDF.

Como publicar na Vercel:

1. Suba este repositório para o GitHub.
2. Crie uma conta em https://vercel.com/ e conecte seu repositório GitHub.
3. Ao importar o projeto na Vercel, escolha o branch principal (por exemplo `main`) e aceite as configurações padrão (projeto estático).
4. A Vercel fará o deploy automático e fornecerá uma URL pública.

Notas e personalização:

- Edite a seção `Currículo` diretamente na página e clique em "Exportar currículo (PDF)" para gerar um PDF local.
- Se quiser explicações mais completas dos seus projetos, atualize os READMEs nos repositórios do GitHub ou edite a seção dedicada `Garapuvu` em `index.html`.
- Caso seu repositório use outra branch que não `main` ou `master`, ajuste o código em `script.js` para incluir essa branch.

Se quiser, eu atualizo a descrição do projeto Garapuvu com textos que você fornecer.