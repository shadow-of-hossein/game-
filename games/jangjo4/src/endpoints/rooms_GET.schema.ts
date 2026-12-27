import superjson from "superjson";
export type OutputType = { rooms: { id: string; title: string; status: string; terrain: string; maxPlayers: number; hostName: string; players: number; createdAt: Date }[] };
export const getRooms = async (init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/rooms", { method: "GET", ...init });
  const body = await response.text();
  if (!response.ok) throw new Error(superjson.parse<{error:string}>(body).error);
  return superjson.parse<OutputType>(body);
};