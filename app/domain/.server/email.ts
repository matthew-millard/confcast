import { Resend } from "resend";
import { ENV } from "@env";
import { APP_NAME } from "@lib/app";

const FROM = `${APP_NAME} <no-reply@notifications.confcast.live>`;

const resend = new Resend(ENV.RESEND_API_KEY);

export async function sendVerificationEmail(to: string, verifyUrl: string): Promise<void> {
  const { error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject: `Confirm your email for ${APP_NAME}`,
    text: `Confirm your email to finish setting up ${APP_NAME}.\n\n${verifyUrl}\n\nThis link expires in 72 hours. If you did not sign up, you can ignore this email.`,
  });

  if (error) {
    throw new Error(`[email#sendVerificationEmail] Resend rejected the send: ${error.message}`);
  }
}
