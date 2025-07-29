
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
2. Configure your Supabase variables in `.env`.
3. Start the project:
   ```bash
   npx expo start
   ```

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

- `/app/(tabs)/index.tsx` — Main user screen
- `/app/(tabs)/ranking.tsx` — Global ranking screen
- `/store/` — State management
- `/utils/countryFlags.ts` — Country flags
- `/logic/` — Hooks and utility functions

## Database

- Table `users` — User data
- Table `user_games` — Games registered by user
- Table `countries` — Country list for filtering

## Contributing

Pull requests are welcome!  
Open an issue for suggestions or bugs.

---

**MMOTrack** — Your MMORPG progress and ranking in one place
