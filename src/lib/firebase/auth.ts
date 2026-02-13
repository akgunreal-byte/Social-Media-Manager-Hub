
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth, db } from "./firebase-config";
import { doc, setDoc } from "firebase/firestore";

const provider = new GoogleAuthProvider();

export async function signup(email:string,password:string){
 const res = await createUserWithEmailAndPassword(auth,email,password);
 await setDoc(doc(db,"users",res.user.uid),{
   email,
   role:"admin",
   createdAt:Date.now()
 });
 return res.user;
}

export function login(email:string,password:string){
 return signInWithEmailAndPassword(auth,email,password);
}

export async function googleLogin(){
 const res = await signInWithPopup(auth,provider);
 await setDoc(doc(db,"users",res.user.uid),{
   email:res.user.email,
   role:"admin",
   createdAt:Date.now()
 },{merge:true});
 return res.user;
}

export function logout(){
 return signOut(auth);
}
