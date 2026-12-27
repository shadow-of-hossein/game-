import {getServerUserSession} from "../../helpers/getServerUserSession";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{
  await getServerUserSession(request);
  return json({error:"Client-side publishing is disabled. Use the authenticated room, chat, and game-action endpoints."},403);
 }catch{
  return json({error:"Sign in is required."},401);
 }
}