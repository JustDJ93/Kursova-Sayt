import { google } from "googleapis";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 15 * 1024 * 1024;

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getGoogleAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: requiredEnv("GOOGLE_CLIENT_EMAIL"),
      private_key: requiredEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function appendContactToSheet(name: string, email: string, phone: string) {
  const auth = getGoogleAuth();
  const sheets = google.sheets({ version: "v4", auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId: requiredEnv("GOOGLE_SHEET_ID"),
    range: "A:D",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[new Date().toISOString(), name, email, phone]],
    },
  });
}

async function sendNotificationEmail({
  name,
  email,
  phone,
  course,
  subject,
  deadline,
  details,
  attachment,
}: {
  name: string;
  email: string;
  phone: string;
  course: string;
  subject: string;
  deadline: string;
  details: string;
  attachment: {
    filename: string;
    content: Buffer;
    contentType: string;
  } | null;
}) {
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: requiredEnv("SMTP_HOST"),
    port,
    secure: port === 465,
    auth: {
      user: requiredEnv("SMTP_USER"),
      pass: requiredEnv("SMTP_APP_PASSWORD"),
    },
  });

  const to = process.env.CONTACT_TO_EMAIL || requiredEnv("SMTP_USER");
  const from = process.env.SMTP_FROM || requiredEnv("SMTP_USER");
  const text = [
    "Ново запитване от сайта",
    "",
    `Две имена: ${name}`,
    `Имейл: ${email}`,
    `Тел. номер: ${phone || "Не е посочен"}`,
    `Курс: ${course}`,
    `Дисциплина: ${subject}`,
    `Краен срок: ${deadline}`,
    "",
    "Кратко описание:",
    details || "Не е попълнено.",
    "",
    attachment
      ? `Файл: ${attachment.filename} е прикачен към този имейл.`
      : "Файл: няма прикачен файл.",
  ].join("\n");

  await transporter.sendMail({
    from,
    to,
    replyTo: email,
    subject: `Ново запитване: ${subject}`,
    text,
    attachments: attachment ? [attachment] : [],
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = getText(formData, "name");
    const email = getText(formData, "email");
    const phone = getText(formData, "phone");
    const selectedCourse = getText(formData, "course");
    const customCourse = getText(formData, "customCourse");
    const course = selectedCourse === "Друго" ? customCourse : selectedCourse;
    const subject = getText(formData, "subject");
    const deadline = getText(formData, "deadline");
    const details = getText(formData, "details");
    const attachment = formData.get("attachment");

    if (!name || !email || !course || !subject || !deadline) {
      return NextResponse.json(
        { error: "Моля, попълнете всички задължителни полета." },
        { status: 400 }
      );
    }

    let emailAttachment: {
      filename: string;
      content: Buffer;
      contentType: string;
    } | null = null;

    if (attachment instanceof File && attachment.size > 0) {
      if (attachment.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "Файлът е прекалено голям. Максималният размер е 15 MB." },
          { status: 400 }
        );
      }

      emailAttachment = {
        filename: attachment.name || "attachment",
        content: Buffer.from(await attachment.arrayBuffer()),
        contentType: attachment.type || "application/octet-stream",
      };
    }

    await sendNotificationEmail({
      name,
      email,
      phone,
      course,
      subject,
      deadline,
      details,
      attachment: emailAttachment,
    });

    try {
      await appendContactToSheet(name, email, phone);
    } catch (sheetError) {
      console.warn("Contact form email was sent, but Google Sheets append failed:", sheetError);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Запитването не беше изпратено. Моля, опитайте отново." },
      { status: 500 }
    );
  }
}
