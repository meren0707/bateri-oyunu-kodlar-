# Bateri Oyunu 🥁

A browser-based **drum kit + rhythm memory game**, built with Vite, React, and
TypeScript. All drum sounds are synthesized in real time with the Web Audio API,
so the project ships with **zero audio assets**.

## Modes

- **Free Play** — hit the pads with your mouse or the keyboard to play the kit.
- **Memory Challenge** — a Simon-style game. Watch the beat, then repeat it. Each
  round adds one hit; a mistake ends the run and records your best round.

Pads are mapped to the keyboard keys `A S D F G H J K` (kick, snare, hi-hat,
open hat, clap, tom, rim, crash).

## Getting started

```bash
npm install     # install dependencies
npm run dev     # start the dev server at http://localhost:5173
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (port 5173). |
| `npm run build` | Type-check and build the production bundle to `dist/`. |
| `npm run preview` | Serve the production build (port 4173). |
| `npm run typecheck` | Type-check with the TypeScript project references. |
| `npm run lint` | Lint the source with oxlint. |

## Tech stack

- [Vite](https://vite.dev/) 8
- [React](https://react.dev/) 19
- TypeScript 6
- Web Audio API (procedural drum synthesis)

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment:
`npm ci` installs dependencies and the `dev` terminal runs the Vite server on
port 5173.
