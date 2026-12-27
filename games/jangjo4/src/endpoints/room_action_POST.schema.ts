import {z} from "zod";
import superjson from "superjson";
import type {RoomState} from "../helpers/gameEngine";
const roomId=z.string().regex(/^[A-Z0-9]{10,16}$/);
export const schema=z.discriminatedUnion("type",[
 z.object({type:z.literal("build"),roomId,kind:z.enum(["house","farm","wood","quarry","mine","ranch","market","barracks","archery","stable","wall","tower","park"]),x:z.number().min(0).max(80),y:z.number().min(0).max(80)}),
 z.object({type:z.literal("train"),roomId,kind:z.enum(["guard","archer","cavalry","engineer"])}),
 z.object({type:z.literal("tax"),roomId,value:z.number().min(-3).max(4)}),
 z.object({type:z.literal("move"),roomId,x:z.number().min(0).max(80),y:z.number().min(0).max(80)}),
 z.object({type:z.literal("trade"),roomId,targetId:z.number().int().min(0).max(7),resource:z.enum(["gold","wood","stone","iron","food","leather"]),amount:z.number().int().min(1).max(500)}),
 z.object({type:z.literal("request"),roomId,targetId:z.number().int().min(0).max(7),resource:z.enum(["gold","wood","stone","iron","food","leather"]),amount:z.number().int().min(1).max(500)}),
 z.object({type:z.literal("respondRequest"),roomId,requestId:z.string().min(5).max(64),accept:z.boolean()}),
 z.object({type:z.literal("letter"),roomId,targetId:z.number().int().min(0).max(7),text:z.string().trim().min(1).max(600)}),
 z.object({type:z.literal("markLetter"),roomId,letterId:z.string().min(5).max(64)}),
 z.object({type:z.literal("siege"),roomId,targetId:z.number().int().min(0).max(7)}),
 z.object({type:z.literal("endDay"),roomId})
]);
export type InputType=z.infer<typeof schema>;
export type OutputType={gameState:RoomState};
export const postRoomAction=async(body:InputType,init?:RequestInit):Promise<OutputType>=>{
 const parsed=schema.parse(body);const response=await fetch("/_api/room_action",{method:"POST",body:superjson.stringify(parsed),...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});
 const text=await response.text();if(!response.ok)throw new Error(superjson.parse<{error:string}>(text).error);return superjson.parse<OutputType>(text);
};