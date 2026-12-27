import { createToken } from "@floot/realtime";
import { getServerUserSession } from "../../helpers/getServerUserSession";
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{
  const {user}=await getServerUserSession(request);
  const userId=String(user.id);
  const channels=["room:*","state:*","__presence:*","lobby:rooms","user:"+userId];
  const result=await createToken({userId,channels,ttlSeconds:3600});
  if(!result.ok)return json({error:result.error.message},500);
  return json({token:result.token,wssEndpoint:result.wssEndpoint,userId});
 }catch{return json({error:"Sign in to join an online game."},401);}
}