import { google } from "googleapis";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 4 * 1024 * 1024;

type UploadedFile = {
  bytes?: number;
  name: string;
  url: string;
};

type ContactPayload = {
  course: string;
  deadline: string;
  details: string;
  email: string;
  files: UploadedFile[];
  name: string;
  phone: string;
  subject: string;
};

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
  files,
  attachment,
}: {
  name: string;
  email: string;
  phone: string;
  course: string;
  subject: string;
  deadline: string;
  details: string;
  files: UploadedFile[];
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
  const fileLines =
    files.length > 0
      ? files.map((file, index) => {
          const size = file.bytes
            ? ` (${(file.bytes / 1024 / 1024).toFixed(2)} MB)`
            : "";

          return `${index + 1}. ${file.name}${size}: ${file.url}`;
        })
      : [];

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
    files.length > 0
      ? ["Файлове:", ...fileLines].join("\n")
      : attachment
        ? `Файл: ${attachment.filename} е прикачен към този имейл.`
        : "Файлове: няма прикачени файлове.",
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

async function getContactPayload(request: Request): Promise<{
  attachment: {
    filename: string;
    content: Buffer;
    contentType: string;
  } | null;
  payload: ContactPayload;
}> {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    const selectedCourse = String(body.course || "").trim();
    const customCourse = String(body.customCourse || "").trim();

    return {
      attachment: null,
      payload: {
        course: selectedCourse === "Друго" ? customCourse : selectedCourse,
        deadline: String(body.deadline || "").trim(),
        details: String(body.details || "").trim(),
        email: String(body.email || "").trim(),
        files: Array.isArray(body.files)
          ? body.files
              .map((file: Partial<UploadedFile>) => ({
                bytes: Number(file.bytes || 0),
                name: String(file.name || "Файл").trim(),
                url: String(file.url || "").trim(),
              }))
              .filter((file: UploadedFile) => file.url)
          : [],
        name: String(body.name || "").trim(),
        phone: String(body.phone || "").trim(),
        subject: String(body.subject || "").trim(),
      },
    };
  }

  const formData = await request.formData();
  const selectedCourse = getText(formData, "course");
  const customCourse = getText(formData, "customCourse");
  const attachment = formData.get("attachment");
  let emailAttachment: {
    filename: string;
    content: Buffer;
    contentType: string;
  } | null = null;

  if (attachment instanceof File && attachment.size > 0) {
    if (attachment.size > MAX_FILE_SIZE) {
      throw new Error("Файлът е прекалено голям. Максималният размер е 4 MB.");
    }

    emailAttachment = {
      filename: attachment.name || "attachment",
      content: Buffer.from(await attachment.arrayBuffer()),
      contentType: attachment.type || "application/octet-stream",
    };
  }

  return {
    attachment: emailAttachment,
    payload: {
      course: selectedCourse === "Друго" ? customCourse : selectedCourse,
      deadline: getText(formData, "deadline"),
      details: getText(formData, "details"),
      email: getText(formData, "email"),
      files: [],
      name: getText(formData, "name"),
      phone: getText(formData, "phone"),
      subject: getText(formData, "subject"),
    },
  };
}

export async function POST(request: Request) {
  try {
    const { attachment, payload } = await getContactPayload(request);
    const { course, deadline, details, email, files, name, phone, subject } =
      payload;

    if (!name || !email || !course || !subject || !deadline) {
      return NextResponse.json(
        { error: "Моля, попълнете всички задължителни полета." },
        { status: 400 }
      );
    }

    await sendNotificationEmail({
      name,
      email,
      phone,
      course,
      subject,
      deadline,
      details,
      files,
      attachment,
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
