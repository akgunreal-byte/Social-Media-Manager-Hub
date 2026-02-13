import { getDocByPath } from "./firestore";

export const getTier = async (tierId: string) => {
  return getDocByPath(["tiers", tierId]);
};