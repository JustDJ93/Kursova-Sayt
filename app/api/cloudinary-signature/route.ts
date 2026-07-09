import crypto from "crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export async function POST() {
  try {
    const cloudName = requiredEnv("CLOUDINARY_CLOUD_NAME");
    const apiKey = requiredEnv("CLOUDINARY_API_KEY");
    const apiSecret = requiredEnv("CLOUDINARY_API_SECRET");
    const folder = "contact-attachments";
    const timestamp = Math.round(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(paramsToSign)
      .digest("hex");

    return NextResponse.json({
      apiKey,
      cloudName,
      folder,
      signature,
      timestamp,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Файловете не могат да бъдат подготвени за качване." },
      { status: 500 }
    );
  }
}
