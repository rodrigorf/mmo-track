
# MMOTrack

MMOTrack is a React Native app for tracking and ranking MMORPG players.  
It allows users to register their games, levels, status, and achievements, as well as view a global ranking with country filters and sorting by level or number of games.

> [!NOTE]
> The original Supabase backend is no longer active. The app runs with a local Supabase: see [How to run](#how-to-run).

## Features

- User registration and login
- Add, edit, and remove MMORPG games
- Track level, status, and progress for each game
- Global player ranking, sortable by level, games, or country
- Country filter for ranking, using a dynamic list from the database
- Ranking pagination for better performance
- View other players' profiles
- Modern, responsive interface with animations and visual feedback

## Technologies

[![React Native](https://img.shields.io/badge/React%20Native-20232A?logo=react&logoColor=61dafb&style=for-the-badge)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white&style=for-the-badge)](https://expo.dev)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white&style=for-the-badge)](https://supabase.com)
[![Zustand](https://img.shields.io/badge/Zustand-F5F5F5?logo=Zustand&logoColor=black&style=for-the-badge)](https://zustand-demo.pmnd.rs/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&style=for-the-badge)](https://www.typescriptlang.org/)
[![Styled Components](https://img.shields.io/badge/Styled%20Components-DB7093?logo=styled-components&logoColor=white&style=for-the-badge)](https://styled-components.com)
[![Sentry](https://img.shields.io/badge/Sentry-362D59?logo=sentry&logoColor=white&style=for-the-badge)](https://sentry.io/)
[![Husky](https://img.shields.io/badge/Husky-1D1F23?logo=husky&logoColor=white&style=for-the-badge)](https://typicode.github.io/husky/)

## How to run

You need [Node.js](https://nodejs.org) 22 and [Docker](https://www.docker.com) running. No Supabase account is required: the database, login and image storage run on your machine, with sample games and avatars.

```bash
npm install
cp .env.example .env.local
npm run db:start
npm run web
```

Open http://localhost:8081 and choose **Create Account**. Any email works, and no confirmation is sent.

The first `db:start` downloads about 4 GB of Docker images.

| Command | What it does |
|---|---|
| `npm run db:start` | Starts the local Supabase and, the first time, creates the database |
| `npm run db:stop` | Stops it and keeps your data |
| `npm run db:reset` | Deletes the local data and recreates the database |

Google login does not work locally. To run on a phone, use a hosted project: `127.0.0.1` only works on the same computer.

### Using your own accounts

If you fork this project, replace these values with your own:

- **EAS:** `owner` and `extra.eas.projectId` in `app.config.js`. Remove the existing `projectId` and run `eas init` to get a new one.
- **App ID:** `android.package` and `ios.bundleIdentifier` in `app.config.js`.
- **Sentry:** the `dsn` in `app/_layout.tsx`. Otherwise, your errors are sent to the original project.

### Using a hosted Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In `supabase/setup.sql`, replace `http://127.0.0.1:54321` with your project URL. Then run the whole file in the SQL Editor.
3. In **Storage**, upload the files in `supabase/avatars/` to the root of the `mmo-track` bucket.
4. In **Authentication**, turn off **Confirm email**. Otherwise, sign-up fails.
5. Put your project URL and its publishable (anon) key in `.env.local`. Never use the secret or `service_role` key: every `EXPO_PUBLIC_` variable is embedded in the app.

`setup.sql` also creates the Row Level Security policies: users can only change their own data.

## 📋 Passos para Gerar APK/AAB

### 1. **Login no EAS**
```bash
eas login
```

npm install --global eas-cli && 
npx create-expo-app mmo-track && 
cd mmo-track && 
eas init

### 2. **Configurar o Projeto e Credenciais**
```bash
eas build:configure

# IMPORTANTE: Configurar credenciais como secrets antes do build
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value sua_url_supabase
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value sua_chave_supabase
# Opcional: envio de source maps ao Sentry
eas secret:create --scope project --name SENTRY_AUTH_TOKEN --value seu_token_sentry

eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value https://[hash].supabase.co --visibility sensitive --environment preview
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "[sypa_credentials]" --visibility sensitive --environment preview
```


### 3. **Gerar APK para Testes**
```bash
# Para gerar APK de teste (preview)
eas build --platform android --profile preview
```

### 4. **Gerar AAB para Produção (Play Store)**
```bash
# Para gerar AAB para Play Store
eas build --platform android --profile production
```

### 5. **Submit para Play Store**
```bash
# Para fazer submit para Play Store (depois do build)
npx eas submit --platform android
```

**📖 Para guia detalhado de publicação, veja:** `PLAY_STORE_GUIDE.md`

## Commands
- snyk test & npm audit 

- npm run lint 

- Run unit tests:
  ```bash
  npm run test
  ```
- Run code coverage:
  ```bash
  npm run test -- --coverage
  ```
  The coverage report will be available in the `coverage/` folder. Open `coverage/lcov-report/index.html` in your browser for a visual report.

## Architecture

The app has no backend server of its own: it talks directly to Supabase using the public anon key. This is why Row Level Security matters.

```mermaid
flowchart TB
    subgraph APP["MMOTrack app (Expo / React Native)"]
        SCREENS["Screens<br/>app/*.tsx (Expo Router)"]
        LOGIC["Game rules: XP, coins, levels<br/>app/logic/"]
        STORES["In-memory state (Zustand)<br/>store/userStore, store/gameStore"]
        LIMITS["Daily limits<br/>utils/dailyLimits.ts"]
        CONFIG["Rewards, level thresholds, URLs<br/>config.ts"]
        CLIENT["Supabase client<br/>supabase/supabase.ts"]
        LOCAL[("AsyncStorage<br/>on the device")]
    end

    subgraph SUPA["Supabase"]
        AUTH["Auth<br/>email/password and Google"]
        DB[("Postgres")]
        IMPORT["Game import function<br/>supabase/functions/"]
    end

    ENV[".env.local or EAS secrets"]
    RSS["rss2json.com"]
    BLOG["mmorpg.blog"]
    SENTRY["Sentry"]

    SCREENS --> LOGIC
    SCREENS --> STORES
    SCREENS --> LIMITS
    SCREENS --> CLIENT
    LOGIC --> STORES
    LOGIC --> LIMITS
    LOGIC --> CLIENT
    LOGIC --> CONFIG
    STORES --> CONFIG
    LIMITS --> CONFIG
    LIMITS --> LOCAL

    ENV -. "URL and anon key" .-> CLIENT
    CLIENT --> AUTH
    CLIENT --> DB

    SCREENS -- "news feed" --> RSS
    RSS --> BLOG
    IMPORT -- "reads game list" --> BLOG
    IMPORT -- "upserts games (service_role key)" --> DB
    APP -. "errors" .-> SENTRY
```

### Data model

```mermaid
erDiagram
    users ||--o{ user_games : tracks
    games ||--o{ user_games : "is tracked in"
    users ||--o{ user_avatars : owns
    avatars ||--o{ user_avatars : "is owned in"
    countries |o..o{ users : "country_code (no foreign key)"

    users {
        uuid id PK "same id as the Supabase Auth user"
        text tag UK
        text email UK
        int level
        int total_xp
        int total_coins
        text country_code
    }
    games {
        uuid id PK
        text name UK
        int level_max
    }
    user_games {
        uuid user_id PK, FK
        uuid game_id PK, FK
        int game_level
        enum status
        bool is_deleted "soft delete"
    }
    avatars {
        uuid id PK
        text url
        bool is_premium
        int coin_price
    }
    user_avatars {
        uuid user_id PK, FK
        uuid avatar_id PK, FK
        bool is_active "one active per user"
    }
    countries {
        text countrycode
        text countryname
    }
```

### Good to know

- `components/AuthGuard.tsx` exists but is **not active**: its import is commented out in `app/_layout.tsx`.
- XP, coins and daily limits are calculated in the app, not on the server, so a modified client could change them.
- The game import function is not called by the app. Deploy and run it separately to fill the `games` table.

## Main Structure

- `/app/home.tsx` — Main user screen
- `/app/ranking.tsx` — Global ranking screen
- `/store/` — State management
- `/utils/countryFlags.ts` — Country flags
- `/app/logic/` — Hooks and utility functions

## Database

- Table `users` — User data
- Table `user_games` — Games registered by user
- Table `games` — Game catalog
- Table `avatars` — Available avatars
- Table `user_avatars` — Avatars owned by each user
- Table `countries` — Country list for filtering

## Contributing

Pull requests are welcome!  
Open an issue for suggestions or bugs.

---

**MMOTrack** — Your MMORPG progress and ranking in one place
