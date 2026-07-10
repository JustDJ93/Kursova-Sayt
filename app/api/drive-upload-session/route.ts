import { NextResponse } from "next/server";
import { getDriveAuth } from "../drive";

export const runtime = "nodejs";

const DRIVE_UPLOAD_URL =
  "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,webViewLink,webContentLink";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const folderId = String(body.folderId || "").trim();
    const name = String(body.name || "Файл").trim();
    const mimeType = String(body.mimeType || "application/octet-stream").trim();
    const size = Number(body.size || 0);

    if (!folderId || !name || !size) {
      return NextResponse.json(
        { error: "Липсват данни за качване на файла." },
        { status: 400 }
      );
    }

    const auth = getDriveAuth(["https://www.googleapis.com/auth/drive"]);
    const client = "getClient" in auth ? await auth.getClient() : auth;
    const accessToken = await client.getAccessToken();
    const token = accessToken.token;
    const origin = request.headers.get("origin");

    if (!token) {
      throw new Error("Google Drive access token was not returned.");
    }

    const response = await fetch(DRIVE_UPLOAD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json; charset=UTF-8",
        ...(origin ? { Origin: origin } : {}),
        "X-Upload-Content-Length": String(size),
        "X-Upload-Content-Type": mimeType,
      },
      body: JSON.stringify({
        mimeType,
        name,
        parents: [folderId],
      }),
    });

    const uploadUrl = response.headers.get("location");

    if (!response.ok || !uploadUrl) {
      throw new Error(await response.text());
    }

    return NextResponse.json({ uploadUrl });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Файлът не може да бъде подготвен за качване в Google Drive." },
      { status: 500 }
    );
  }
}
