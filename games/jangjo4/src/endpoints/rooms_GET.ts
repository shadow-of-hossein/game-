import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import superjson from "superjson";
import { sql } from "kysely";
const json = (data: unknown, status = 200) => new Response(superjson.stringify(data), { status, headers: { "Content-Type": "application/json" } });
export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
    const rows = await db.selectFrom("gameRooms")
      .innerJoin("users", "gameRooms.hostUserId", "users.id")
      .leftJoin("gameRoomMembers", "gameRooms.id", "gameRoomMembers.roomId")
      .select(["gameRooms.id", "gameRooms.title", "gameRooms.status", "gameRooms.terrain", "gameRooms.maxPlayers", "gameRooms.createdAt", "users.displayName as hostName", db.fn.count("gameRoomMembers.id").as("players")])
      .where("gameRooms.status", "in", ["lobby","playing"])
      .where("gameRoomMembers.role", "!=", "spectator")
      .where(sql<string>`COALESCE(game_rooms.settings->>'visibility','public')`, "=", "public")
      .groupBy(["gameRooms.id", "users.displayName"])
      .orderBy("gameRooms.createdAt", "desc")
      .limit(50).execute();
    return json({ rooms: rows.map(r => ({ ...r, players: Number(r.players) })) });
  } catch {
    return json({ error: "برای دیدن اتاق‌ها ابتدا وارد حساب شو." }, 401);
  }
}