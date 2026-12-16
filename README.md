# Tactical Control

Tactical Control is a single-player, real-time strategy game in the browser. Command units, gather minerals, and build a base against a computer opponent. Geo Warfare Command is the repository name; the factions and board are fictional.

## Play

1. Choose **Start a game** on the welcome screen.
2. Select a unit on the board. Use **Move** and choose a destination, or use **Attack** and choose an opposing unit.
3. Select a worker, choose **Harvest**, and pick a resource tile. To place a building, clear your unit selection, choose a structure in the control panel, then pick a spot on the board.
4. Use the minimap to see the board at a glance. The zoom controls change the scale; **Reset View** restores the starting view.

## Run locally

You need Git, Node.js, npm, and access to this private repository.

```sh
git clone https://github.com/ionisingTuna/geo-warfare-command.git
cd geo-warfare-command
npm ci
npm run dev
```

Open <http://localhost:8080>. Choose **Start a game** to check that the board and controls load.

| Command | What it does |
| --- | --- |
| `npm run lint` | Runs ESLint. |
| `npm run build` | Builds the app into `dist/`. |
| `npm run preview` | Serves the built app locally after `npm run build`. |

## Code layout

The app uses React, TypeScript, Vite, Tailwind CSS, and shadcn/ui.

- [`src/pages/Index.tsx`](src/pages/Index.tsx) connects the welcome screen, board, and controls.
- [`src/contexts/GameContext.tsx`](src/contexts/GameContext.tsx) manages the match state and game actions.
- [`src/components/`](src/components/) contains the welcome screen, board, minimap, and control panels.

[Open the project in Lovable](https://lovable.dev/projects/16f618c7-9db3-4b11-8fa8-277d1ee57f27) if you have access to edit it there.
