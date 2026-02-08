import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

export async function sendWelcomeEmail(to: string, name: string) {
  const resend = getResend();

  if (!resend) {
    console.log(
      `[Email] RESEND_API_KEY not set. Would send welcome email to ${to}:`,
      `"Welcome to Hoppin, ${name}! Start discovering live creators."`
    );
    return;
  }

  try {
    await resend.emails.send({
      from: "Hoppin <noreply@hoppin.com>",
      to,
      subject: `Welcome to Hoppin, ${name}!`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="color: #FF6B00; font-size: 28px; margin-bottom: 16px;">
            Welcome to Hoppin!
          </h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Hey ${name},
          </p>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Welcome to Hoppin! Start discovering live creators — music, art, gaming, cooking, fitness, and more.
          </p>
          <a href="${process.env.NEXT_PUBLIC_BASE_URL ?? "https://hoppin.com"}"
             style="display: inline-block; margin-top: 24px; padding: 12px 24px; background-color: #FF6B00; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
            Explore Hoppin
          </a>
          <p style="color: #9CA3AF; font-size: 13px; margin-top: 32px;">
            You are receiving this email because you signed up for Hoppin.
          </p>
        </div>
      `,
    });
  } catch (error) {
    console.error("[Email] Failed to send welcome email:", error);
  }
}
