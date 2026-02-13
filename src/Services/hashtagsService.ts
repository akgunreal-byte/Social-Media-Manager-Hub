import { addDataToFirestore } from "@/lib/firebase/firestore";

export async function saveHashtags(data: any) {
  return await addDataToFirestore("hashtags", data);
}
