import {db} from "../helpers/db";
import {getServerUserSession} from "../helpers/getServerUserSession";
import superjson from "superjson";
const json=(data:unknown,status=200)=>new Response(superjson.stringify(data),{status,headers:{"Content-Type":"application/json"}});
export async function handle(request:Request){
 try{const {user}=await getServerUserSession(request);const rows=await db.selectFrom("gameSaves").select(["id","title","createdAt","updatedAt"]).where("userId","=",user.id).orderBy("updatedAt","desc").limit(30).execute();return json({saves:rows.map(r=>({...r,id:String(r.id)}))});}
 catch{return json({error:"Sign in to view your saves."},401);}
}