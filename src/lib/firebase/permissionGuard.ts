import { getMemberPermissions } from "./permissions";

export async function requirePermission(
  userId: string,
  teamId: string,
  key: string
) {
  const member = await getMemberPermissions(userId, teamId);

  if (!member) throw new Error("Not a team member");
  if (!member.permissions?.[key]) throw new Error("Permission denied");

  return true;
}