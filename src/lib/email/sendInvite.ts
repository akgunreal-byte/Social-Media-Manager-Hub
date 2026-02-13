/**
 * Sends a team invite email (stub for now)
 */

export async function sendTeamInvite(
  email: string,
  inviteLink: string
) {
  console.log("📨 Sending team invite:", {
    email,
    inviteLink,
  });

  // TODO: integrate real email service here

  return true;
}
