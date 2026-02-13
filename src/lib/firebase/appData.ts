import { setDocByPath } from "./firestore";
import { serverTimestamp } from "firebase/firestore";

export const saveAppData = async (
  teamId: string,
  type: string,
  docId: string,
  data: any
) => {
  await setDocByPath(["appData", teamId, type, docId], {
    ...data,
    createdAt: serverTimestamp()
  });
};