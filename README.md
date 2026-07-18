# Mosaic

Hackathon-ready Next.js MVP for a visual AI reasoning workspace. It includes a responsive landing page, workspace dashboard, and interactive React Flow canvas shell. AI generation is deliberately out of scope.

## Run

`npm install --cache .npm-cache` then `npm run dev`

## Architecture

- `src/app`: route-level composition only.
- `src/components/layout`: persistent application chrome.
- `src/components/canvas`: graph and context-aware canvas UI.
- `src/components/ui`: small reusable primitives, ready to grow alongside shadcn/ui.
- `prisma/schema.prisma`: SQLite persistence contract for generated canvases.
