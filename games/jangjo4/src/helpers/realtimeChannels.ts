export const channels = {
  room: (id: string | number) => "room:" + id,
  lobby: () => "lobby:rooms",
  presence: (id: string | number) => "__presence:" + id,
  state: (id: string | number) => "state:" + id,
  user: (id: string | number) => "user:" + id,
} as const;
export const channelsForMember = (roomIds: Array<string | number>, userId: string | number) => {
  const uniqueRoomIds = [...new Set(roomIds.map(String))];
  return [channels.lobby(), channels.user(userId), ...uniqueRoomIds.flatMap(id => [channels.room(id), channels.state(id), channels.presence(id)])];
};
