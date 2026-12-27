import React,{useEffect} from "react";
export function FlootRealtimeProvider({children}:{children:React.ReactNode}){return <>{children}</>;}
export function useRealtimeChannel(_channel:string|null,_handler:(message:any)=>void){useEffect(()=>{},[_channel]);}
export function useRealtimePresence(_channel:string|null){return [] as string[];}
export function useRealtimeReconnect(_handler:()=>void){}
export function useRealtimeConnectionStatus(){return "connected";}