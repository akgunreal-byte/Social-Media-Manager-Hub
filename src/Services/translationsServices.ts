import { addDataToFirestore } from "@/lib/firebase/firestore";

export async function saveTranslation(data: any) {
  return await addDataToFirestore("translations", data);
}
