import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { schema } from "./room_chat_POST.schema";
import { channels } from "../helpers/realtimeChannels";
import { publish } from "@floot/realtime";
import superjson from "superjson";
const json = (data: unknown, status = 200) => new Response(superjson.stringify(data), { status, headers: { "Content-Type": "application/json" } });
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const member = await db.selectFrom("gameRoomMembers").select("id").where("roomId", "=", input.roomId).where("userId", "=", user.id).executeTakeFirst();
    if (!member) return json({ error: "عضویت در این اتاق تأیید نشد." }, 403);
    const last = await db.selectFrom("gameRoomMessages").select("createdAt").where("roomId", "=", input.roomId).where("userId", "=", user.id).orderBy("createdAt", "desc").executeTakeFirst();
    if (last && Date.now() - new Date(last.createdAt).getTime() < 1200) return json({ error: "برای ارسال پیام بعدی کمی صبر کن." }, 429);
    const row = await db.insertInto("gameRoomMessages").values({ roomId: input.roomId, userId: user.id, body: input.body }).returning(["id","createdAt"]).executeTakeFirstOrThrow();
    const message = { id: String(row.id), sender: user.displayName, userId: String(user.id), body: input.body, createdAt: row.createdAt };
    await publish(channels.room(input.roomId), { type: "chat_message", message });
    return json({ id: String(row.id), createdAt: row.createdAt });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "ارسال پیام ناموفق بود." }, 400);
  }
}