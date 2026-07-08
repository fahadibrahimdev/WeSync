import nodemailer from 'nodemailer';

const transporter =
  process.env.SMTP_HOST && process.env.SMTP_USER
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    : null;

export async function sendInvitationEmail(
  to: string,
  communityName: string,
  inviteToken: string,
  inviterName: string,
): Promise<{ sent: boolean; inviteLink: string }> {
  const inviteLink = `${process.env.FRONTEND_URL}/invite/${inviteToken}`;
  const subject = `You're invited to join ${communityName} on WeSync`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px;">
      <h1 style="color: #6366F1; margin-bottom: 8px;">WeSync</h1>
      <p style="color: #374151; font-size: 16px;">
        <strong>${inviterName}</strong> has invited you to join the community
        <strong>${communityName}</strong>.
      </p>
      <a href="${inviteLink}" style="display: inline-block; background: #6366F1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;">
        Accept Invitation
      </a>
      <p style="color: #9CA3AF; font-size: 13px;">
        This invitation expires in 7 days. If you don't have an account, you'll be able to create one.
      </p>
    </div>
  `;

  if (transporter) {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'WeSync <noreply@wesync.app>',
      to,
      subject,
      html,
    });
    return { sent: true, inviteLink };
  }

  console.log(`[DEV] Invitation email for ${to}: ${inviteLink}`);
  return { sent: false, inviteLink };
}
