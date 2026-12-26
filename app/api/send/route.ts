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

function renderContactEmail(email: string, subject: string, message: string) {
  return [
    "<h1>New portfolio contact message</h1>",
    `<p><strong>Visitor email:</strong> ${escapeHtml(email)}</p>`,
    `<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>`,
    "<p><strong>Message:</strong></p>",
    `<p>${escapeHtml(message).replace(/\r\n|\r|\n/g, "<br />")}</p>`,
  ].join("");
}

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 503 },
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
        { status: 400 },
      );
    }

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: `Web Portfolio <${fromEmail}>`,
      to: ["refaldybanggana@gmail.com"],
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      text: [
        "New portfolio contact message",
        `Visitor email: ${email}`,
        `Subject: ${subject}`,
        "Message:",
        message,
        "Click Reply to respond directly to the visitor.",
      ].join("\n\n"),
      html: renderContactEmail(email, subject, message),
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to send email." },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: error instanceof SyntaxError ? 400 : 500 },
    );
  }
}
