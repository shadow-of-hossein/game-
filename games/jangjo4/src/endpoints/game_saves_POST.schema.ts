import {z} from "zod";
import superjson from "superjson";
export const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("save"),title:z.string().trim().min(1).max(80),gameState:z.record(z.string(),z.json())}),
 z.object({action:z.literal("load"),id:z.string().regex(/^[0-9]+$/)}),
 z.object({action:z.literal("delete"),id:z.string().regex(/^[0-9]+$/)})
]);
export type InputType=z.infer<typeof schema>;
export type OutputType={id?:string;title?:string;gameState?:Record<string,unknown>;ok?:boolean};
export const postGameSaves=async(body:InputType,init?:RequestInit):Promise<OutputType>=>{
 const parsed=schema.parse(body);const response=await fetch("/_api/game_saves",{method:"POST",body:superjson.stringify(parsed),...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});
 const text=await response.text();if(!response.ok)throw new Error(superjson.parse<{error:string}>(text).error);return superjson.parse<OutputType>(text);
};