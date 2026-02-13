import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_KEY!);

export async function sendTeamInvite(email: string, inviteLink: string) {
  await resend.emails.send({
    from: "Your SaaS <no-reply@yoursaas.com>",
    to: email,
    subject: "You’ve been invited to join a team",
    html: `
      <h2>You’re invited 🎉</h2>
      <p>Click below to join the team:</p>
      <a href="${inviteLink}">Accept Invite</a>
    `
  });
}