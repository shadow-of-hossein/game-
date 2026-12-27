import { describe, expect, it } from "vitest";
import { channelsForMember } from "./realtimeChannels";

describe("member-scoped realtime channels", () => {
  it("grants only lobby, own-user and rooms the member belongs to", () => {
    const allowed = channelsForMember(["ROOM_A", "ROOM_B", "ROOM_A"], "user-9");
    expect(allowed).toEqual([
      "lobby:rooms",
      "user:user-9",
      "room:ROOM_A",
      "state:ROOM_A",
      "__presence:ROOM_A",
      "room:ROOM_B",
      "state:ROOM_B",
      "__presence:ROOM_B",
    ]);
    expect(allowed.some(channel => channel.includes("*"))).toBe(false);
  });
});
