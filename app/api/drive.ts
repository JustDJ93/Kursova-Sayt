import { google } from "googleapis";

const DEFAULT_DRIVE_FOLDER_ID = "1QuShVefZzWOKkwj3VT9mPxRFCvNhnV3W";

export function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export function getGoogleAuth(scopes: string[]) {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: requiredEnv("GOOGLE_CLIENT_EMAIL"),
      private_key: requiredEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    },
    scopes,
  });
}

export function getParentDriveFolderId() {
  return process.env.GOOGLE_DRIVE_FOLDER_ID || DEFAULT_DRIVE_FOLDER_ID;
}

export function buildDriveFolderUrl(folderId: string) {
  return `https://drive.google.com/drive/folders/${folderId}`;
}
