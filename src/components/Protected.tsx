'use client';
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase/firebase-config";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function Protected({children}:any){
 const [loading,setLoading]=useState(true);
 const router=useRouter();

 useEffect(()=>{
  return onAuthStateChanged(auth,(user)=>{
   if(!user) router.push("/login");
   setLoading(false);
  });
 },[]);

 if(loading) return null;
 return children;
}
