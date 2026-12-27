import superjson from "superjson";
export type OutputType = { room: { id:string; title:string; status:string; terrain:string; maxPlayers:number; hostUserId:number; gameState:Record<string,unknown> }; members: { userId:number; displayName:string; role:string; joinedAt:Date }[]; messages: { id:string; userId:number; sender:string; body:string; createdAt:Date }[] };
export const getRoom = async (roomId:string, init?:RequestInit):Promise<OutputType> => {
 const response=await fetch("/_api/room?roomId="+encodeURIComponent(roomId),{method:"GET",...init});
 const text=await response.text();
 if(!response.ok) throw new Error(superjson.parse<{error:string}>(text).error);
 return superjson.parse<OutputType>(text);
};