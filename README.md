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

- **React Native** (Expo)
- **Supabase** (backend e banco de dados)
- **Zustand** (gerenciamento de estado)
- **TypeScript**
- **Lucide Icons** para ícones
- **Styled Components** e **StyleSheet** para estilos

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
