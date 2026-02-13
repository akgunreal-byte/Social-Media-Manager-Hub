
import { addDoc, collection, updateDoc, doc } from "firebase/firestore";
import { db } from "./firebase-config";

export async function createWorkspace(ownerId:string){
 const ref = await addDoc(collection(db,"workspaces"),{
  ownerId,
  createdAt:Date.now(),
  members:{ [ownerId]:{role:"admin"} },
  permissions:{
    admin:["dashboard","summarize","hashtags","pricing"],
    member:["dashboard","summarize"]
  },
  subscription:{ tier:"free", active:true }
 });

 await updateDoc(doc(db,"users",ownerId),{
   workspaceId:ref.id
 });

 return ref.id;
}
