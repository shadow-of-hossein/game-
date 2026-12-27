import superjson from "superjson";
export type OutputType={saves:{id:string;title:string;createdAt:Date;updatedAt:Date}[]};
export const getGameSaves=async(init?:RequestInit):Promise<OutputType>=>{
 const response=await fetch("/_api/game_saves",{method:"GET",...init});
 const text=await response.text();
 if(!response.ok)throw new Error(superjson.parse<{error:string}>(text).error);
 return superjson.parse<OutputType>(text);
};