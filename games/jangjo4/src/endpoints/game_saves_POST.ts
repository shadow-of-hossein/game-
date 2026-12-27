import {db} from "../helpers/db";
import {getServerUserSession} from "../helpers/getServerUserSession";
import {schema} from "./game_saves_POST.schema";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{
  const {user}=await getServerUserSession(request);
  const input=schema.parse(superjson.parse(await request.text()));
  if(input.action==="save"){
   const row=await db.insertInto("gameSaves").values({userId:user.id,title:input.title,gameState:input.gameState}).returning("id").executeTakeFirstOrThrow();
   return json({id:String(row.id),ok:true});
  }
  if(input.action==="load"){
   const row=await db.selectFrom("gameSaves").select(["id","title","gameState"]).where("id","=",input.id).where("userId","=",user.id).executeTakeFirst();
   if(!row)return json({error:"Save not found."},404);
   return json({id:String(row.id),title:row.title,gameState:row.gameState as Record<string,unknown>});
  }
  const result=await db.deleteFrom("gameSaves").where("id","=",input.id).where("userId","=",user.id).executeTakeFirst();
  if(Number(result.numDeletedRows)===0)return json({error:"Save not found."},404);
  return json({ok:true});
 }catch(error){return json({error:error instanceof Error?error.message:"Save request failed."},400);}
}