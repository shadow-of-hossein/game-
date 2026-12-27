import React,{createContext,useContext,useState} from "react";
type User={id:number;displayName:string;email:string};
type AuthState={type:"loading"}|{type:"unauthenticated"}|{type:"authenticated";user:User};
type AuthContextValue={authState:AuthState;logout:()=>Promise<void>;loginMock:()=>void};
const Context=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [authState,setAuthState]=useState<AuthState>({type:"unauthenticated"});
 const loginMock=()=>setAuthState({type:"authenticated",user:{id:1,displayName:"بازیکن آزمایشی",email:"player@example.test"}});
 const logout=async()=>setAuthState({type:"unauthenticated"});
 return <Context.Provider value={{authState,logout,loginMock}}>{children}</Context.Provider>;
}
export function useAuth(){const value=useContext(Context);if(!value)throw new Error("AuthProvider is missing");return value;}