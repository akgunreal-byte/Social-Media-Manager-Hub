'use client';
import { useState } from "react";
import { signup, googleLogin } from "@/lib/firebase/auth";
import { createWorkspace } from "@/lib/firebase/workspaces";
import { useRouter } from "next/navigation";

export default function SignupPage(){
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const router=useRouter();

 const handleEmail=async()=>{
  const user=await signup(email,password);
  await createWorkspace(user.uid);
  router.push("/dashboard");
 };

 const handleGoogle=async()=>{
  const user=await googleLogin();
  await createWorkspace(user.uid);
  router.push("/dashboard");
 };

 return (
  <div className="min-h-screen flex items-center justify-center">
   <div className="w-96 p-6 border rounded space-y-4">
    <h1 className="text-2xl font-bold">Sign Up</h1>
    <input className="w-full border p-2" placeholder="Email" onChange={e=>setEmail(e.target.value)} />
    <input className="w-full border p-2" type="password" placeholder="Password" onChange={e=>setPassword(e.target.value)} />
    <button className="w-full bg-black text-white p-2" onClick={handleEmail}>Create Account</button>
    <button className="w-full border p-2" onClick={handleGoogle}>Google Signup</button>
   </div>
  </div>
 );
}
