
"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { bootstrapWorkspace } from "@/lib/workspace/bootstrapClient";
import { auth } from "@/lib/firebase/firebase-config";

export default function CreatePage(){
  const router = useRouter();

  async function handle(type:string){
    const user = auth.currentUser;
    if (!user) {
      alert("Not logged in");
      return;
    }
    await bootstrapWorkspace(user);
    alert("Workspace created");
    if(type==="post") router.push("/admin/workflow/article");
    if(type==="team") router.push("/admin/workspace/teams");
    if(type==="workspace") router.push("/admin/workspace");
  }

  return (
    <div style={{padding:20}}>
      <button onClick={()=>handle("post")}>Create Post</button>
      <button onClick={()=>handle("team")}>Create Team</button>
      <button onClick={()=>handle("workspace")}>Create Workspace</button>
    </div>
  );
}
