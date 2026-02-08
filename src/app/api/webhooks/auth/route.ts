import { NextRequest, NextResponse } from "next/server";
import { sendWelcomeEmail } from "@/lib/email/resend";

interface WebhookPayload {
  event: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

export async function POST(request: NextRequest) {
  // Verify webhook secret if configured
  const webhookSecret = process.env.WEBHOOK_SECRET;
  if (webhookSecret) {
    const signature = request.headers.get("x-webhook-secret");
    if (signature !== webhookSecret) {
      return NextResponse.json(
        { error: "Invalid webhook secret" },
        { status: 401 }
      );
    }
  }

  let body: WebhookPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  if (body.event === "user.created") {
    const { user } = body;
    if (user.email) {
      await sendWelcomeEmail(user.email, user.name ?? "there");
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
