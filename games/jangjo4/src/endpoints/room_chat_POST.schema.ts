import { z } from "zod";
import superjson from "superjson";
export const schema = z.object({ roomId: z.string().regex(/^[A-Z0-9]{10,16}$/), body: z.string().trim().min(1).max(1000) });
export type InputType = z.infer<typeof schema>;
export type OutputType = { id: string; createdAt: Date };
export const postRoomChat = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const parsed = schema.parse(body);
  const response = await fetch("/_api/room_chat", { method: "POST", body: superjson.stringify(parsed), ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const text = await response.text();
  if (!response.ok) throw new Error(superjson.parse<{error:string}>(text).error);
  return superjson.parse<OutputType>(text);
};