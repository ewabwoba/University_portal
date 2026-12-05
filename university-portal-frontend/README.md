# University Portal – Frontend

React + TypeScript + Vite, clean architecture per feature (domain → application → infrastructure → presentation).

## Run
1. `cp .env.example .env` (set `VITE_API_BASE_URL` to your backend, default `http://localhost:3000/api/v1`; `VITE_CURRENCY_CODE` and `VITE_LOCALE` control money formatting)
2. `npm install`
3. `npm run dev` → http://localhost:4200 (port matches the backend's CORS_ORIGINS)

## Scripts
`npm run typecheck` · `npm run lint` · `npm test` · `npm run build`

## Conventions
- Views are pure JSX (`X.tsx`); logic lives in `useX.ts`; styles in `X.module.css`.
- Colours, spacing and fonts come only from `src/shared/presentation/theme/tokens.css`.
- UI text lives in `*Content.ts` files; env values are read only in `shared/infrastructure/config/environment.ts`.
- Features import each other only through their `index.ts`. Presentation never imports infrastructure.
- Add a page: create it in its feature, add one entry to `src/app/router/routeConfig.tsx`.
- Structure, phases and the approved BRD module plan live in `ARCHITECTURE.md`; assumed backend endpoints are listed in `docs/API_CONTRACT_ASSUMPTIONS.md`.
