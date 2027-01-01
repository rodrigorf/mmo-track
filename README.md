
# MMOTrack

MMOTrack is a React Native app for tracking and ranking MMORPG players.  
It allows users to register their games, levels, status, and achievements, as well as view a global ranking with country filters and sorting by level or number of games.

> [!NOTE]
> The original Supabase backend is no longer active. The app runs with a local Supabase: see [How to run](#how-to-run).

## Screenshots

<p align="center">
  <img src="docs/screenshots/home.jpg" width="220" alt="Home screen with level progress, coins and the player's MMO list">
  &nbsp;
  <img src="docs/screenshots/ranking.jpg" width="220" alt="Global ranking with sorting and a country filter">
  &nbsp;
  <img src="docs/screenshots/avatars.jpg" width="220" alt="Avatar selection with free and premium avatars">
</p>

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

First, choose where the database will run:

| | [Option A: local database](#option-a-local-database) | [Option B: hosted Supabase](#option-b-hosted-supabase) |
|---|---|---|
| Best for | Trying the app quickly | Running on a phone or sharing the data |
| You need | [Node.js](https://nodejs.org) 22 and [Docker](https://www.docker.com) | [Node.js](https://nodejs.org) 22 and a [Supabase](https://supabase.com) account |
| Database setup | Automatic | Manual, in the Supabase dashboard |

For both options, start by downloading the project:

```bash
git clone https://github.com/rodrigorf/mmo-track.git
cd mmo-track
npm install
```

### Option A: local database

The database, login and image storage run on your computer, with sample games and avatars.

1. Open Docker and wait until it is running.
2. Create your settings file. The values already work, so there is nothing to edit:
   ```bash
   cp .env.example .env.local
   ```
3. Start the database. The first time, this downloads about 4 GB of Docker images:
   ```bash
   npm run db:start
   ```
4. Start the app:
   ```bash
   npm run web
   ```
5. Open http://localhost:8081 and choose **Create Account**. Any email works, and no confirmation is sent.

When you finish, press `Ctrl+C` to stop the app and run `npm run db:stop` to stop the database.

| Command | What it does |
|---|---|
| `npm run db:start` | Starts the database and, the first time, creates the tables and sample data |
| `npm run db:stop` | Stops the database and keeps your data |
| `npm run db:reset` | **Deletes your local data** and recreates the database |

Limits of this option: Google login does not work, and the app only opens on the same computer.

### Option B: hosted Supabase

1. Create a new, empty project at [supabase.com](https://supabase.com).
2. Copy the **project URL** (`https://<your-project>.supabase.co`) and the **publishable key** (or the older `anon` key) from the project settings.
3. Create the database. Open the **SQL Editor** and paste the contents of [`supabase/setup.sql`](supabase/setup.sql). Before running it, replace `http://127.0.0.1:54321` with your project URL.
4. Upload the avatars. In **Storage**, open the `mmo-track` bucket, created by the previous step, and upload the files from [`supabase/avatars/`](supabase/avatars/) to its root, not to a folder.
5. In the **Authentication** settings for the **Email** provider, turn off **Confirm email**. Otherwise, sign-up fails.
6. Create your settings file:
   ```bash
   cp .env.example .env.local
   ```
   Then replace both values in `.env.local`:
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<your publishable key>
   ```
7. Start the app, open http://localhost:8081 and choose **Create Account**:
   ```bash
   npm run web
   ```

> [!WARNING]
> Never put the secret or `service_role` key in `.env.local`. Every `EXPO_PUBLIC_` value is embedded in the app, where anyone can read it.

### If something goes wrong

- **`db:start` fails:** check that Docker is running and that ports 54321 and 54322 are free.
- **Sign-up or login fails:** check the values in `.env.local`, then restart the app. Changes to this file only apply after a restart.
- **Avatars do not appear (option B):** check that the images are in the root of the bucket and that you replaced the URL in step 3.

## Architecture

The app has no backend server of its own: it talks directly to Supabase using the public anon key. The Row Level Security rules in `setup.sql` protect the data: users can only change their own.

```mermaid
flowchart LR
    APP["MMOTrack app<br/>Expo / React Native"]

    subgraph SUPA["Supabase (local or hosted)"]
        AUTH["Auth<br/>login"]
        DB[("Postgres<br/>players, games, ranking")]
        STORAGE[("Storage<br/>avatar images")]
    end

    SENTRY["Sentry<br/>error reports"]

    APP --> AUTH
    APP --> DB
    APP --> STORAGE
    APP --> SENTRY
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
        text email "always empty, kept in Auth"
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

## Using your own accounts

If you fork this project, replace these values with your own:

- **EAS:** `owner` and `extra.eas.projectId` in `app.config.js`. Remove the existing `projectId` and run `eas init` to get a new one.
- **App ID:** `android.package` and `ios.bundleIdentifier` in `app.config.js`.
- **Sentry:** the `dsn` in `app/_layout.tsx`. Otherwise, your errors are sent to the original project.

## 📋 Steps to Build the APK/AAB

### 1. **Log in to EAS**
```bash
eas login
```

npm install --global eas-cli && 
npx create-expo-app mmo-track && 
cd mmo-track && 
eas init

### 2. **Configure the Project and Credentials**
```bash
eas build:configure

# IMPORTANT: set the credentials as secrets before building
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value your_supabase_url
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value your_supabase_anon_key
# Optional: upload source maps to Sentry
eas secret:create --scope project --name SENTRY_AUTH_TOKEN --value your_sentry_auth_token

eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value https://[hash].supabase.co --visibility sensitive --environment preview
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "[your_supabase_anon_key]" --visibility sensitive --environment preview
```


### 3. **Build an APK for Testing**
```bash
# Build a test APK (preview)
eas build --platform android --profile preview
```

### 4. **Build an AAB for Production (Play Store)**
```bash
# Build an AAB for the Play Store
eas build --platform android --profile production
```

### 5. **Submit to the Play Store**
```bash
# Submit to the Play Store (after the build)
npx eas submit --platform android
```

**📖 For a detailed publishing guide, see:** `PLAY_STORE_GUIDE.md`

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
