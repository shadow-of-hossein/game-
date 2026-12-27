# Changelog

All notable changes to Jangjo 4 are documented here.

## [0.1.0] - 2026-12-27

### Added
- Single-player kingdom setup with four biomes and selectable difficulty.
- Economy with gold, wood, stone, iron, food and leather; building placement, citizen growth, employment, morale and taxes.
- Construction catalog including farms, ranches, hunting lodges, markets, mines, barracks, stables, walls, towers and defensive moats.
- Adaptive rival kingdoms that recruit abstract units and advance toward the player's fortress.
- Troop movement, abstract siege/capture and repairable fortifications.
- Interactive three-floor royal castle with room navigation, doors, king movement, horse mounting and guard escorts.
- Citizen demographic breakdown and moving settlement markers.
- Cloud save/load/delete flow for single-player games.
- Public and private multiplayer rooms with 16-character invite codes, player capacity and read-only spectators.
- Shared multiplayer map with castle, building and troop markers; selected troop-group movement, return-to-castle defense orders, presence, room chat, construction, troop training, taxation and host-controlled day turns.
- Resource transfers and requests with recipient-only accept/decline actions.
- Shared royal correspondence ledger with recipient-only read receipts.
- Version label in the game UI.

### Security and reliability
- Authenticated room actions and server-authoritative game state.
- Client-side realtime publishing disabled; state changes use authenticated endpoints.
- Realtime tokens are scoped to the user's active room memberships; wildcard room subscriptions are not granted.
- Room chat rate limiting.
- TypeScript checking, 18 unit tests and production Vite build passing in GitHub Actions.

### Notes
- Floot remains the intended production host for authentication, database and realtime services.
- This version is a playable development build; final Floot integration and preview verification are pending.
- The world map is a 2D strategy canvas and the castle interior is a layered CSS interface, not a full 3D engine.
- Combat is abstract and non-graphic; rival behavior is rule-based and intended as a first playable AI pass.
