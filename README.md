# AIXX Academy Web

Web version of the AIXX Academy mobile app. Next.js 15, React 19, Tailwind 4.

## Run
    npm install
    cp .env.example .env.local
    npm run dev          # http://localhost:3000

## Layout (feature-based)
- `src/app`: routes only. Groups: `(auth)`, `(learner)`, `(public)`
- `src/features/<name>`: domain code (UI, API, state, types)
- `src/shared`: common `ui`, `api` and `config`; never imports from features