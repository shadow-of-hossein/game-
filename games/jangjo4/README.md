# Jangjo 4 — development mirror

A Persian RTL strategy/kingdom-management game. This branch is an isolated development mirror; it does not change the protected `noob-chat` or `jangjoo` projects.

## Current implementation
- Single-player realm setup, map, economy, building placement, troop training, taxation, diplomacy, abstract siege/capture and cloud saves.
- Interactive three-floor castle interior with room selection, stair navigation, door controls, king movement, horse mounting and guard escort toggles.
- Floot-managed PostgreSQL persistence for public/private room lobbies, player/spectator membership, rate-limited chat and personal saves.
- Google OAuth account login and scoped Floot Realtime channels for room presence, live chat, and shared room state.
- Authoritative multiplayer room engine: per-player kingdoms, resource costs, building placement, troop training, taxation, host-controlled day turns, and abstract fortification/siege resolution.
- Pure rule tests for economy, movement, room setup, building, training, day turns and siege.
- Floot remains the intended deployment target; this branch is the versioned source workspace.

## Target
`jangjo4-development` branch of `shadow-of-hossein/game-`.

## Standalone development preview

```bash
cd games/jangjo4
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

The local preview uses dev-only authentication and realtime adapters under `src/dev-stubs`. They are not production authentication or multiplayer services. The Floot deployment uses the managed OAuth and Realtime providers already configured in its project.

## Latest gameplay pass

- Rival kingdoms train abstract guard units according to the selected difficulty and advance toward the player's fortress.
- Fortification can be repaired with resources; nearby rival units apply gradual, non-graphic siege pressure.
- The multiplayer board now shows terrain-aware castle and troop markers; players can issue movement orders, transfer resources, and send/accept/decline resource requests between kingdoms.

- Shared diplomatic ledger shows resource requests, responses and royal letters to all room participants; only the addressed kingdom can accept a request or mark a letter read.
