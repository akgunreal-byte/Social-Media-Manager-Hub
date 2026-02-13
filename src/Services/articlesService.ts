import { addDataToFirestore } from "@/lib/firebase/firestore";

export async function createArticle(data: any) {
  return await addDataToFirestore("articles", data);
}
