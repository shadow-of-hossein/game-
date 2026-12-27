import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { schema, OutputType } from "./rooms_POST.schema";
import { channels } from "../helpers/realtimeChannels";
import { publish } from "@floot/realtime";
import superjson from "superjson";
import { randomBytes } from "node:crypto";
import { initializeRoomState } from "../helpers/gameEngine";
import type { JsonObject } from "../helpers/schema";
const json = (data: unknown, status = 200) => new Response(superjson.stringify(data), { status, headers: { "Content-Type": "application/json" } });
const roomCode = () => randomBytes(10).toString("hex").toUpperCase().slice(0, 16);
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    let output: OutputType;
    if (input.action === "create") {
      const id = roomCode();
      await db.transaction().execute(async trx => {
        await trx.insertInto("gameRooms").values({ id, hostUserId: user.id, title: input.title, status: "lobby", terrain: input.terrain, maxPlayers: input.maxPlayers, settings: { visibility: input.visibility }, gameState: {} }).execute();
        await trx.insertInto("gameRoomMembers").values({ roomId: id, userId: user.id, displayName: user.displayName || user.email, role: "host", kingdomId: 0 }).execute();
      });
      output = { roomId: id, role: "host", status: "lobby" };
    } else if (input.action === "join") {
      let role: string = input.role ?? "player";
      let roomStatus = "lobby";
      await db.transaction().execute(async trx => {
        const room = await trx.selectFrom("gameRooms").selectAll().where("id", "=", input.roomId).forUpdate().executeTakeFirst();
        if (!room || room.status === "finished") throw new Error("این اتاق دیگر در دسترس نیست.");
        roomStatus = room.status;
        const existing = await trx.selectFrom("gameRoomMembers").select(["id","role"]).where("roomId", "=", input.roomId).where("userId", "=", user.id).executeTakeFirst();
        if (existing) { role = existing.role; return; }
        if (role === "player" && room.status !== "lobby") throw new Error("بازی آغاز شده است؛ فقط تماشاگر می‌تواند وارد شود.");
        const count = await trx.selectFrom("gameRoomMembers").select(db.fn.countAll<number>().as("count")).where("roomId", "=", input.roomId).where("role", "!=", "spectator").executeTakeFirstOrThrow();
        if (role === "player" && Number(count.count) >= room.maxPlayers) throw new Error("ظرفیت بازیکنان این اتاق تکمیل است.");
        if (role === "spectator" && Number(count.count) >= 30) throw new Error("ظرفیت تماشاگران تکمیل است.");
        const kingdomId = role === "player" ? Number(count.count) : null;
        await trx.insertInto("gameRoomMembers").values({ roomId: input.roomId, userId: user.id, displayName: user.displayName || user.email, role, kingdomId }).execute();
      });
      output = { roomId: input.roomId, role, status: roomStatus };
      await publish(channels.room(input.roomId), { type: "room_member_joined", userId: String(user.id), name: user.displayName, role });
    } else if (input.action === "leave") {
      await db.transaction().execute(async trx => {
        const room = await trx.selectFrom("gameRooms").select(["hostUserId"]).where("id", "=", input.roomId).executeTakeFirst();
        await trx.deleteFrom("gameRoomMembers").where("roomId", "=", input.roomId).where("userId", "=", user.id).execute();
        if (room?.hostUserId === user.id) {
          const next = await trx.selectFrom("gameRoomMembers").select(["id","userId"]).where("roomId", "=", input.roomId).where("role", "!=", "spectator").orderBy("joinedAt", "asc").executeTakeFirst();
          if (next) {
            await trx.updateTable("gameRooms").set({ hostUserId: next.userId }).where("id", "=", input.roomId).execute();
            await trx.updateTable("gameRoomMembers").set({ role: "host" }).where("id", "=", next.id).execute();
          }
          else await trx.updateTable("gameRooms").set({ status: "finished", updatedAt: new Date() }).where("id", "=", input.roomId).execute();
        }
      });
      output = { roomId: input.roomId, role: "left", status: "left" };
      await publish(channels.room(input.roomId), { type: "room_member_left", userId: String(user.id) });
    } else if (input.action === "start") {
      const room = await db.selectFrom("gameRooms").selectAll().where("id", "=", input.roomId).executeTakeFirst();
      if (!room || room.hostUserId !== user.id || room.status !== "lobby") throw new Error("فقط میزبان اتاق انتظار می‌تواند بازی را آغاز کند.");
      const members = await db.selectFrom("gameRoomMembers").select(["userId","displayName","role","kingdomId"]).where("roomId", "=", input.roomId).orderBy("joinedAt", "asc").execute();
      const state = initializeRoomState(members.filter(m => m.role !== "spectator").map(m => ({ userId: String(m.userId), name: m.displayName, role: m.role })), room.terrain) as unknown as JsonObject;
      await db.updateTable("gameRooms").set({ status: "playing", gameState: state, updatedAt: new Date() }).where("id", "=", input.roomId).execute();
      await publish(channels.room(input.roomId), { type: "room_started", gameState: state });
      output = { roomId: input.roomId, role: "host", status: "playing", gameState: state };
    } else {
      const membership = await db.selectFrom("gameRoomMembers").select("id").where("roomId", "=", input.roomId).where("userId", "=", user.id).executeTakeFirst();
      const room = await db.selectFrom("gameRooms").select(["hostUserId","status"]).where("id", "=", input.roomId).executeTakeFirst();
      if (!membership || !room || room.hostUserId !== user.id || room.status !== "playing") throw new Error("فقط میزبانِ عضو اتاق می‌تواند وضعیت بازی را ذخیره کند.");
      const gameState = { ...input.gameState, revision: Number(input.gameState.revision || 0) + 1 };
      await db.updateTable("gameRooms").set({ gameState, updatedAt: new Date() }).where("id", "=", input.roomId).execute();
      await publish(channels.room(input.roomId), { type: "game_state", gameState });
      output = { roomId: input.roomId, role: "host", status: "playing", gameState };
    }
    await publish(channels.lobby(), { type: "rooms_changed" });
    return json(output);
  } catch (error) {
    const message = error instanceof Error ? error.message : "درخواست اتاق انجام نشد.";
    const status = message.includes("Sign in") ? 401 : 400;
    return json({ error: message }, status);
  }
}