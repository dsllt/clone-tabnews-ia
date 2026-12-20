# AGENTS.md

## Sobre o projeto

- **Objetivo:** clone do [TabNews](https://www.tabnews.com.br), plataforma brasileira de notícias e discussões para devs, implementado no curso.dev com agentes de IA.

## Stack

- Next.js com App Router (diretório `app/`)
- React e TypeScript
- Gerenciador de pacotes: npm

## Comandos

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: build de produção
- `npm run start`: servidor de produção (requer build antes)
- `npm run lint`: verificação de código com ESLint
- `npm test`: faz o build, sobe o servidor, roda os testes (Vitest) e desliga o servidor
- `npm run format`: formata os arquivos com Prettier
- `npm run format:check`: verifica a formatação sem alterar arquivos

O hook de pre-commit (husky + lint-staged) roda ESLint e Prettier nos arquivos em stage.

## Convenções

- Idioma da interface e dos textos: português do Brasil (`pt-BR`).
- Idioma da comunicação com o usuário e das mensagens de commit: português.
