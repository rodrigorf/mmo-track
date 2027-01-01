
# MMOTrack

MMOTrack is a React Native app for tracking and ranking MMORPG players.  
It allows users to register their games, levels, status, and achievements, as well as view a global ranking with country filters and sorting by level or number of games.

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

1. Install dependencies:
   ```bash
   npm install
   ```

2. **Create the database** in your own [Supabase](https://supabase.com) project. See [Database setup](#database-setup).

3. **Set the environment variables** (required):
   ```bash
   cp .env.example .env.local
   ```
   Then edit `.env.local` with the URL and anon key of your Supabase project:
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   Never use the `service_role` key here: every `EXPO_PUBLIC_` variable is embedded in the app.

4. Start the project:
   ```bash
   npx expo start
   ```

**Important:** Never commit your `.env.local` file. It contains sensitive credentials and is already ignored by git.

### Using your own accounts

If you fork this project, replace these values with your own:

- **EAS:** `owner` and `extra.eas.projectId` in `app.config.js`. Remove the existing `projectId` and run `eas init` to get a new one.
- **App ID:** `android.package` and `ios.bundleIdentifier` in `app.config.js`.
- **Sentry:** the `dsn` in `app/_layout.tsx`. Otherwise, your errors are sent to the original project.

### Database setup

`supabase/supabase_tables.sql` is a schema reference and **cannot be run as is**. In the Supabase SQL Editor:

1. Create the base tables in this order, using the definitions in that file: `games`, `users` (without `avatar_id` and its foreign key), `user_games`. For `user_games.status`, replace `USER-DEFINED` with an enum type that accepts `Playing`, `AlreadyPlayed` and `WantToPlay`.
2. Run the files in `database/migrations/` in filename order. They create `avatars` and `user_avatars` and update the other tables.
3. Create the `countries` table, used by the ranking filter, and fill it with the countries you need:
   ```sql
   create table public.countries (
     countrycode text primary key,
     countryname text not null
   );
   ```
4. **Enable Row Level Security on every table** and add policies for them. The migrations only do this for `avatars`. Without it, anyone with the anon key may be able to read or change user data.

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

## Main Structure

- `/app/home.tsx` — Main user screen
- `/app/ranking.tsx` — Global ranking screen
- `/store/` — State management
- `/utils/countryFlags.ts` — Country flags
- `/logic/` — Hooks and utility functions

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
