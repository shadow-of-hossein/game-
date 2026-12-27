# Floot Integration Manifest

Target project: `0d41608d-e4d5-43ad-b8e9-ae9996c67a07`
Target connection: H5 (`link_6b2bf091cd9c81918b73ea5404d59fed`)

This repository is the development source. Keep PR #1 as Draft until the Floot transfer and preview checks are complete.

## Source → Floot path mapping

| GitHub source | Floot target |
|---|---|
| `src/gameRules.ts` | `helpers/gameRules.tsx` |
| `src/helpers/gameEngine.ts` | `helpers/gameEngine.tsx` |
| `src/helpers/realtimeChannels.ts` | `helpers/realtimeChannels.tsx` |
| `src/components/RoomGame.tsx` | `components/RoomGame.tsx` |
| `src/components/RoomGame.module.css` | `components/RoomGame.module.css` |
| `src/components/CastleInterior.tsx` | `components/CastleInterior.tsx` |
| `src/components/CastleInterior.module.css` | `components/CastleInterior.module.css` |
| `src/pages/_index.tsx` | `pages/_index.tsx` |
| `src/pages/_index.module.css` | `pages/_index.module.css` |
| `src/pages/online.tsx` | `pages/online.tsx` |
| `src/pages/online.module.css` | `pages/online.module.css` |
| `src/endpoints/rooms_POST.schema.ts` | `endpoints/rooms_POST.schema.ts` |
| `src/endpoints/rooms_POST.ts` | `endpoints/rooms_POST.ts` |
| `src/endpoints/rooms_GET.ts` | `endpoints/rooms_GET.ts` |
| `src/endpoints/room_action_POST.schema.ts` | `endpoints/room_action_POST.schema.ts` |
| `src/endpoints/room_action_POST.ts` | `endpoints/room_action_POST.ts` |
| `src/endpoints/room_chat_POST.ts` | `endpoints/room_chat_POST.ts` |
| `src/endpoints/game_saves_POST.schema.ts` | `endpoints/game_saves_POST.schema.ts` |
| `src/endpoints/_realtime/send_POST.ts` | `endpoints/_realtime/send_POST.ts` |
| `src/endpoints/_realtime/token_POST.ts` | `endpoints/_realtime/token_POST.ts` |

## Required path adaptations

- In Floot `helpers/gameEngine.tsx`, change its `gameRules` import to `./gameRules`.
- In Floot `pages/_index.tsx`, import the rules helper from `../helpers/gameRules`.
- Inspect the existing Floot `helpers/schema.tsx`. Ensure `gameRoomMembers.role` accepts `host | player | spectator`; keep the existing table names and JSONB game state/settings. Do not recreate or overwrite unrelated tables.
- Update `helpers/realtimeChannels.tsx` with `channelsForMember`; the realtime token endpoint must issue only the lobby/user channels plus room/state/presence channels for rooms where the authenticated user is a member. Do not restore wildcard room subscriptions.
- `pages/online.tsx` uses a room query parameter and reloads after create/join/leave so the membership-scoped realtime token is refreshed. Preserve this behavior.
- Verify existing auth helper, room GET endpoint and game-save endpoints before replacing anything.
- Adapt GitHub Vitest specs to Floot Jasmine globals if copying tests: remove the Vitest import and replace `toHaveLength(n)` with `length).toBe(n)` equivalents.

## Required validation

1. Read the Floot first-build/design guidance and current project versions.
2. Transfer in small atomic patches with each write's expected version; checkpoint after the coherent sync.
3. Run Floot typecheck and tests.
4. Verify room creation/join, private invite code, spectator read-only access, presence/chat, movement/group selection, construction, trade, resource requests, letters, host transfer/day turn, saves and castle navigation.
5. Open the live preview and test on mobile layout.
6. Do not publish until explicitly requested.

## Protected projects

Never edit or delete:
- `https://noob-chat.floot.app/`
- `https://jangjoo.floot.app/`
