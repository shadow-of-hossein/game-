import {publish} from "@floot/realtime";
import {schema} from "./send_POST.schema";
import {getServerUserSession} from "../../helpers/getServerUserSession";
import {db} from "../../helpers/db";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 let userId:number,messages:{channel:string;data:unknown}[];
 try{const {user}=await getServerUserSession(request);userId=user.id;const input=schema.parse(superjson.parse(await request.text()));messages="messages" in input?input.messages:[input];}
 catch{return json({error:"Sign in is required."},401);}
 for(const message of messages){
  const match=/^(room|state):([A-Z0-9]{10,16})$/.exec(message.channel);
  if(!match)return json({error:"Unsupported realtime channel."},403);
  const member=await db.selectFrom("gameRoomMembers").select("id").where("roomId","=",match[2]).where("userId","=",userId).executeTakeFirst();
  if(!member)return json({error:"You are not a member of this room."},403);
 }
 try{for(const message of messages)await publish(message.channel,message.data);return json({ok:true});}
 catch{return json({error:"Realtime publish failed."},500);}
}