# MMOTrack

MMOTrack é um aplicativo React Native para rastreamento e ranking de jogadores de MMORPGs.  
Ele permite que usuários registrem seus jogos, níveis, status e conquistas, além de visualizar um ranking global com filtros por país e ordenação por nível ou número de jogos.

## Funcionalidades

- Cadastro e login de usuários
- Adição, edição e remoção de jogos MMORPG
- Registro de nível, status e progresso em cada jogo
- Ranking global dos jogadores, com ordenação por nível, jogos ou país
- Filtro de ranking por país, usando uma lista dinâmica vinda do banco de dados
- Paginação do ranking para melhor desempenho
- Visualização de perfil de outros jogadores
- Interface moderna e responsiva, com animações e feedback visual

## Tecnologias

## Tecnologias

[![React Native](https://img.shields.io/badge/React%20Native-20232A?logo=react&logoColor=61dafb&style=for-the-badge)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white&style=for-the-badge)](https://expo.dev)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white&style=for-the-badge)](https://supabase.com)
[![Zustand](https://img.shields.io/badge/Zustand-F5F5F5?logo=Zustand&logoColor=black&style=for-the-badge)](https://zustand-demo.pmnd.rs/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&style=for-the-badge)](https://www.typescriptlang.org/)
[![Styled Components](https://img.shields.io/badge/Styled%20Components-DB7093?logo=styled-components&logoColor=white&style=for-the-badge)](https://styled-components.com)
[![Sentry](https://img.shields.io/badge/Sentry-362D59?logo=sentry&logoColor=white&style=for-the-badge)](https://sentry.io/)
[![Husky](https://img.shields.io/badge/Husky-1D1F23?logo=husky&logoColor=white&style=for-the-badge)](https://typicode.github.io/husky/)


## Como rodar

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure as variáveis do Supabase em `.env`.
3. Inicie o projeto:
   ```bash
   npx expo start
   ```

## Estrutura principal

- `/app/(tabs)/index.tsx` — Tela principal do usuário
- `/app/(tabs)/ranking.tsx` — Tela de ranking global
- `/store/` — Gerenciamento de estado
- `/utils/countryFlags.ts` — Bandeiras dos países
- `/logic/` — Hooks e funções utilitárias

## Banco de dados

- Tabela `users` — Dados dos usuários
- Tabela `user_games` — Jogos registrados por usuário
- Tabela `countries` — Lista de países para filtro

## Contribuição

Pull requests são bem-vindos!  
Abra uma issue para sugestões ou bugs.

---

**MMOTrack** — Seu progresso e ranking MMORPG em um
