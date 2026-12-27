import {db} from "../helpers/db";
import {getServerUserSession} from "../helpers/getServerUserSession";
import {applyRoomCommand,type RoomCommand,type RoomState} from "../helpers/gameEngine";
import {channels} from "../helpers/realtimeChannels";
import {publish} from "@floot/realtime";
import {schema} from "./room_action_POST.schema";
import type {JsonObject} from "../helpers/schema";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{
  const {user}=await getServerUserSession(request);
  const input=schema.parse(superjson.parse(await request.text()));
  let gameState:RoomState|undefined;
  await db.transaction().execute(async trx=>{
   const member=await trx.selectFrom("gameRoomMembers").select("role").where("roomId","=",input.roomId).where("userId","=",user.id).executeTakeFirst();
   if(!member)throw new Error("عضویت در این اتاق تأیید نشد.");
   if(member.role==="spectator")throw new Error("تماشاگران فقط اجازهٔ مشاهده و گفت‌وگو دارند.");
   const room=await trx.selectFrom("gameRooms").select(["status","gameState","hostUserId"]).where("id","=",input.roomId).forUpdate().executeTakeFirst();
   if(!room||room.status!=="playing")throw new Error("بازی این اتاق هنوز آغاز نشده است.");
   const {roomId,...command}=input;
   gameState=applyRoomCommand(room.gameState as unknown as RoomState,String(user.id),command as RoomCommand,room.hostUserId===user.id);
   await trx.updateTable("gameRooms").set({gameState:gameState as unknown as JsonObject,updatedAt:new Date()}).where("id","=",roomId).execute();
  });
  if(!gameState)throw new Error("وضعیت بازی به‌روزرسانی نشد.");
  await publish(channels.room(input.roomId),{type:"game_state",gameState});
  return json({gameState});
 }catch(error){return json({error:error instanceof Error?error.message:"فرمان بازی انجام نشد."},400);}
}