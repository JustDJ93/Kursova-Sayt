import { google } from "googleapis";
import { NextResponse } from "next/server";
import {
  buildDriveFolderUrl,
  getGoogleAuth,
  getParentDriveFolderId,
} from "../drive";

export const runtime = "nodejs";

function cleanFolderPart(value: unknown) {
  return String(value || "")
    .trim()
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 70);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const auth = getGoogleAuth(["https://www.googleapis.com/auth/drive.file"]);
    const drive = google.drive({ version: "v3", auth });
    const timestamp = new Date()
      .toISOString()
      .replace("T", " ")
      .replace(/\.\d+Z$/, "");
    const name = cleanFolderPart(body.name) || "Клиент";
    const subject = cleanFolderPart(body.subject) || "Запитване";
    const folderName = `${timestamp} - ${name} - ${subject}`;

    const folder = await drive.files.create({
      fields: "id, webViewLink",
      requestBody: {
        mimeType: "application/vnd.google-apps.folder",
        name: folderName,
        parents: [getParentDriveFolderId()],
      },
    });

    if (!folder.data.id) {
      throw new Error("Google Drive did not return a folder id.");
    }

    return NextResponse.json({
      folderId: folder.data.id,
      folderName,
      folderUrl: folder.data.webViewLink || buildDriveFolderUrl(folder.data.id),
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Папката за файловете не може да бъде създадена." },
      { status: 500 }
    );
  }
}
