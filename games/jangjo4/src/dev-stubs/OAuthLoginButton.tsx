import React from "react";
import {useAuth} from "./useAuth";
export function OAuthLoginButton({children,className}:{provider:string;children:React.ReactNode;className?:string}){
 const {loginMock}=useAuth();
 return <button type="button" className={className} onClick={loginMock}>{children}</button>;
}