export const channels = {
  room: (id: string | number) => "room:" + id,
  lobby: () => "lobby:rooms",
  presence: (id: string | number) => "__presence:" + id,
  state: (id: string | number) => "state:" + id,
  user: (id: string | number) => "user:" + id,
} as const;