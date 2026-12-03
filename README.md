# Kwazam Chess (Web)

A browser version of Kwazam Chess, built with React, TypeScript and Vite. It is a port of the Java desktop game in `../TT12LGroupCSubmission`, with the same rules and turn order.

## Requirements

- Node.js 18 or higher (this project was built and tested on Node 24)
- npm (comes with Node)

## Getting started

```
cd KwazamChess-web
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the development server with hot reload |
| `npm test` | Runs the rule tests once (Vitest) |
| `npm run build` | Type-checks, then builds the static site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally to check it |

## Deploying to Vercel

The project is a static Vite app, so Vercel detects it automatically.

1. Push this folder to a GitHub repository (or import it with the Vercel CLI).
2. In Vercel, choose **Add New > Project** and select the repository.
3. Keep the detected settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy.

Every push to the main branch then redeploys the site.

## How saving works

The web version saves to the browser's `localStorage` instead of a file. A save belongs to the browser and device it was made on, and it does not sync between devices. Clearing site data removes it.

## Project layout

```
index.html               page shell and favicon
public/favicon.svg       site icon
src/
  main.tsx               entry point, loads fonts and styles
  App.tsx                switches between the main menu and the game
  index.css              all styles
  components/
    MainMenu.tsx         title screen
    GameScreen.tsx       game layout, turn panels, dialogs
    Board.tsx            the 5 x 8 board and its squares
    PieceIcon.tsx        SVG drawings of all ten pieces
    HowToPlay.tsx        rules shown in the help dialog
    Modal.tsx            reusable dialog
  game/
    rules.ts             piece movement, board flip, Tor/Xor swap
    game.ts              turn flow, captures, save and load
    rules.test.ts        tests for the rules and turn flow
```

## Rules

The rules match the Java version and its user manual:

- Blue moves first. A full turn is one Blue move and one Red move.
- The board flips after each move, so the player to move is always at the bottom.
- Capturing the enemy **Sau** wins the game.
- Tor and Xor swap roles every four moves.
- Ram moves one step forward and turns around at the end of the board.
- Biz moves in an L-shape and can jump. Tor and Xor slide and cannot jump.
- Sau moves one square in any direction.

## Fonts

Chakra Petch and Barlow are bundled through the `@fontsource` packages, so no font is loaded from an external server.
