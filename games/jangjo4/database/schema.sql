CREATE TABLE IF NOT EXISTS game_rooms (
  id text PRIMARY KEY,
  host_user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(60) NOT NULL,
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby','playing','finished')),
  max_players smallint NOT NULL DEFAULT 8 CHECK (max_players BETWEEN 2 AND 8),
  terrain text NOT NULL DEFAULT 'forest' CHECK (terrain IN ('forest','desert','snow','highland')),
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  game_state jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS game_room_members (
  id bigserial PRIMARY KEY,
  room_id text NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name varchar(40) NOT NULL,
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('host','player','spectator')),
  kingdom_id smallint,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(room_id,user_id)
);
CREATE TABLE IF NOT EXISTS game_room_messages (
  id bigserial PRIMARY KEY,
  room_id text NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body varchar(1000) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS game_saves (
  id bigserial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(80) NOT NULL,
  game_state jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS game_rooms_status_created_idx ON game_rooms(status,created_at DESC);
CREATE INDEX IF NOT EXISTS game_room_members_user_idx ON game_room_members(user_id,joined_at DESC);
CREATE INDEX IF NOT EXISTS game_room_messages_room_created_idx ON game_room_messages(room_id,created_at DESC);
CREATE INDEX IF NOT EXISTS game_saves_user_updated_idx ON game_saves(user_id,updated_at DESC);