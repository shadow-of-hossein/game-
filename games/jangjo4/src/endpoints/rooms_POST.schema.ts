import { z } from "zod";
import superjson from "superjson";
export const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), title: z.string().trim().min(2).max(60), terrain: z.enum(["forest","desert","snow","highland"]), maxPlayers: z.number().int().min(2).max(8), visibility: z.enum(["public","private"]).default("public") }),
  z.object({ action: z.literal("join"), roomId: z.string().regex(/^[A-Z0-9]{10,16}$/), role: z.enum(["player","spectator"]).optional() }),
  z.object({ action: z.literal("leave"), roomId: z.string().regex(/^[A-Z0-9]{10,16}$/) }),
  z.object({ action: z.literal("start"), roomId: z.string().regex(/^[A-Z0-9]{10,16}$/) }),
  z.object({ action: z.literal("saveState"), roomId: z.string().regex(/^[A-Z0-9]{10,16}$/), gameState: z.record(z.string(), z.unknown()) })
]);
export type InputType = z.infer<typeof schema>;
export type OutputType = { roomId: string; role: string; status: string; gameState?: Record<string, unknown> };
export const postRooms = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const parsed = schema.parse(body);
  const response = await fetch("/_api/rooms", { method: "POST", body: superjson.stringify(parsed), ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const text = await response.text();
  if (!response.ok) throw new Error(superjson.parse<{error:string}>(text).error);
  return superjson.parse<OutputType>(text);
};