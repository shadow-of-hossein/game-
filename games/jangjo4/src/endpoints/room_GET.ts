import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{
  const {user}=await getServerUserSession(request);
  const roomId=new URL(request.url).searchParams.get("roomId")||"";
  if(!/^[A-Z0-9]{10,16}$/.test(roomId))return json({error:"کد اتاق معتبر نیست."},400);
  const member=await db.selectFrom("gameRoomMembers").select("id").where("roomId","=",roomId).where("userId","=",user.id).executeTakeFirst();
  if(!member)return json({error:"ابتدا باید عضو این اتاق شوی."},403);
  const room=await db.selectFrom("gameRooms").select(["id","title","status","terrain","maxPlayers","hostUserId","gameState"]).where("id","=",roomId).executeTakeFirst();
  if(!room)return json({error:"اتاق پیدا نشد."},404);
  const members=await db.selectFrom("gameRoomMembers").select(["userId","displayName","role","joinedAt"]).where("roomId","=",roomId).orderBy("joinedAt","asc").execute();
  const messages=await db.selectFrom("gameRoomMessages").innerJoin("users","gameRoomMessages.userId","users.id").select(["gameRoomMessages.id","gameRoomMessages.userId","users.displayName as sender","gameRoomMessages.body","gameRoomMessages.createdAt"]).where("gameRoomMessages.roomId","=",roomId).orderBy("gameRoomMessages.createdAt","desc").limit(50).execute();
  return json({room:{...room,gameState:(room.gameState||{}) as Record<string,unknown>},members,messages:messages.reverse().map(m=>({...m,id:String(m.id)}))});
 }catch(error){return json({error:error instanceof Error?error.message:"بارگذاری اتاق ناموفق بود."},401);}
}