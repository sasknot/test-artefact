# Next.js + tRPC monorepo

An npm-workspaces monorepo with a Next.js 15 frontend and a standalone Express/tRPC API.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Getting started

```sh
nvm use
npm install
npm run dev
```

The frontend runs at [http://localhost:3000](http://localhost:3000), the API at [http://localhost:4000](http://localhost:4000), and the API health check at [http://localhost:4000/health](http://localhost:4000/health).

The web app calls the typed `hello` procedure through tRPC. Set `NEXT_PUBLIC_API_URL` to change the API origin, and set `WEB_ORIGIN` to change the allowed browser origin. The API listens on port `4000` by default; override it with `PORT`.

## Workspace commands

- `npm run dev` starts both apps.
- `npm run build` builds the API first, then the web app.
- `npm run start` starts both production builds.
- `npm run lint` lints both workspaces.
- `npm run typecheck` checks both workspaces.