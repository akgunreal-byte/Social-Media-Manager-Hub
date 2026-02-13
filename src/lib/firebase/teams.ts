import { getDocByPath } from "./firestore";

export const getTeam = async (teamId: string) => {
  return getDocByPath(["teams", teamId]);
};