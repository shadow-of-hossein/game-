# Floot runtime integration

The Floot project is the deployment target. It owns the managed auth session, Kysely database connection, generated database schema, Realtime client provider, and server runtime.

The GitHub branch is a versioned source mirror and implementation workspace. The following imports are supplied by Floot at deployment time and must remain aligned with the generated project:
- `@floot/realtime`
- `helpers/db`, `helpers/schema`, `helpers/useAuth`, `helpers/getServerUserSession`
- `components/FlootRealtimeProvider`, `components/OAuthLoginButton`

Database tables are provisioned in the Floot project: `game_rooms`, `game_room_members`, `game_room_messages`, and `game_saves`. Never point this branch at the unrelated Noob Project database.

Realtime room channels use high-entropy room codes; the send endpoint checks active membership before publishing. Google OAuth is required for cloud saves and multiplayer rooms.

Protected projects `noob-chat` and `jangjoo` are out of scope and must not be edited.
