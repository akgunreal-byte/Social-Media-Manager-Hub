import { addDataToFirestore } from "@/lib/firebase/firestore";

export async function saveSummary(data: any) {
  return await addDataToFirestore("summaries", data);
}
