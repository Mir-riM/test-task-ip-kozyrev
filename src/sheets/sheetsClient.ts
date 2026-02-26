// гугл-таблицы через сервисный аккаунт (json-ключ)
import { google } from "googleapis";
import fs from "fs";

export function getSheetsClient() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) {
    throw new Error("Не указан GOOGLE_APPLICATION_CREDENTIALS");
  }

  const credentials = JSON.parse(fs.readFileSync(credPath, "utf8"));
  const auth = new google.auth.JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });

  return google.sheets({ version: "v4", auth });
}
