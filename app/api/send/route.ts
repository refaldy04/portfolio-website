import { NextResponse } from "next/server";
import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderContactEmail(subject: string, message: string) {
  return [
    `<h1>${escapeHtml(subject)}</h1>`,
    "<p>Thank you for contacting us!</p>",
    "<p>New message submitted:</p>",
    `<p>${escapeHtml(message)}</p>`,
  ].join("");
}

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 503 }
    );
  }

  try {
    const { email, subject, message } = (await req.json()) ?? {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid contact form data." },
        { status: 400 }
      );
    }

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: `Web Portfolio <${fromEmail}>`,
      to: ["refaldybanggana@gmail.com"],
      replyTo: email,
      subject: subject,
      text: `${subject}\n\nThank you for contacting us!\n\nNew message submitted:\n${message}`,
      html: renderContactEmail(subject, message),
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to send email." },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: error instanceof SyntaxError ? 400 : 500 }
    );
  }
}
