// вытаскиваем из базы тарифы и пишем в гугл-таблицу на лист stocks_coefs, по коэф по возрастанию
import { knex } from "../db/knex";
import { getSheetsClient } from "./sheetsClient";

const SHEET_NAME = "stocks_coefs";

interface TariffRow {
  date: string;
  box_type: string;
  warehouse: string;
  coef: string;
}

async function getTariffsForExport(): Promise<TariffRow[]> {
  const rows = await knex("tariffs_daily")
    .select("date", "box_type", "warehouse", "coef")
    .orderBy("coef", "asc");

  return rows.map(r => ({
    date: String(r.date),
    box_type: String(r.box_type),
    warehouse: String(r.warehouse),
    coef: String(r.coef)
  }));
}

export async function exportTariffsToSheets(): Promise<void> {
  const sheetsIdsEnv = process.env.SHEETS_IDS;
  if (!sheetsIdsEnv || !sheetsIdsEnv.trim()) {
    console.warn("[exportTariffsToSheets] SHEETS_IDS не задан, пропуск экспорта");
    return;
  }

  const sheetsIds = sheetsIdsEnv
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  if (sheetsIds.length === 0) {
    console.warn("[exportTariffsToSheets] Список ID таблиц пуст");
    return;
  }

  const sheets = getSheetsClient();
  const tariffs = await getTariffsForExport();

  const values = [
    ["date", "box_type", "warehouse", "coef"],
    ...tariffs.map(t => [t.date, t.box_type, t.warehouse, t.coef])
  ];

  for (const spreadsheetId of sheetsIds) {
    try {
      await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: SHEET_NAME
      });
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: SHEET_NAME,
        valueInputOption: "RAW",
        requestBody: { values }
      });
      console.log(`[exportTariffsToSheets] Обновлена таблица ${spreadsheetId}`);
    } catch (e) {
      console.error(`[exportTariffsToSheets] Ошибка для ${spreadsheetId}`, e);
    }
  }
}
