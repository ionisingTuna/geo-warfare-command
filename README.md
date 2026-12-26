# Geofare

[Play Geofare](https://geofare.lovable.app/)

Geofare is a single-player, real-time strategy game in the browser. Command units, gather minerals, and build a base against a computer opponent. The factions and board are fictional.

https://github.com/user-attachments/assets/45eef5ec-e782-4ae7-bc8f-2d645fc339ea

[Watch the 8 second promo](promo/promo.mp4)

![Screenshot](docs/screenshot.png)

## Play

1. Choose **Start a game** on the welcome screen.
2. Select a unit on the board. Use **Move** and choose a destination, or use **Attack** and choose an opposing unit.
3. Select a worker, choose **Harvest**, and pick a resource tile. To place a building, clear your unit selection, choose a structure in the control panel, then pick a spot on the board.
4. Use the minimap to see the board at a glance. The zoom controls change the scale; **Reset View** restores the starting view.

## Run locally

You need Git, Node.js, npm, and Git.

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

## Licence

MIT. See [LICENSE](LICENSE).


## Code architecture

```mermaid
flowchart TD
    Router["App.tsx: React Router"] --> Screen["Index: game screen"]
    Screen --> Board["GameGrid and zoom controls"]
    Screen --> Setup["WelcomeScreen and GameControls"]
    Screen --> Chat["GameChat UI"]
    Board <--> State["In-browser game state and rules"]
    Setup --> State
```

## Local setup

```mermaid
flowchart TD
    Repo["Clone with Node.js and npm installed"] --> Install["npm ci"]
    Install --> Dev["npm run dev"]
    Dev --> Browser["Open localhost:8080 and start a test game"]
    Install --> Checks["Optional: npm run lint and npm run build"]
```

## Optional error monitoring

Monitoring is off by default and runs only on HTTPS production builds.
For a deployment where crash reporting is authorized, set
`VITE_GEO_WARFARE_COMMAND_SENTRY_ENABLED=true` and `VITE_GEO_WARFARE_COMMAND_SENTRY_DSN` to this app's
Sentry project DSN before building. Optionally set
`VITE_GEO_WARFARE_COMMAND_SENTRY_ENVIRONMENT` to a deployment label such as `staging`.
Leave the flag unset for local or unapproved deployments.

The SDK sends standard exception types and first-party bundle positions only.
It does not send raw error messages, URLs with query strings, user information,
requests, breadcrumbs, logs, performance traces, or recordings.

Run the payload checks with `node --test src/sentry-monitoring.test.mjs`.
