// Тут всё и начинается: ждём пока постгрес проснётся, тянем тарифы, при старте один раз выгружаем в гугл, вешаем крон
import { knex } from "./db/knex";
import { scheduleFetchTariffsJob } from "./jobs/fetchTariffsJob";
import { scheduleExportTariffsJob } from "./jobs/exportTariffsJob";
import { fetchAndStoreTariffsForToday } from "./wb/wbTariffsService";
import { exportTariffsToSheets } from "./sheets/sheetsService";

const DB_RETRY_MS = 2000;
const DB_RETRY_ATTEMPTS = 30;

// постгрес в докере не сразу готов, поэтому тупо держим попытки
async function waitForDb(): Promise<void> {
  for (let i = 0; i < DB_RETRY_ATTEMPTS; i++) {
    try {
      await knex.raw("select 1");
      return;
    } catch (_e) {
      if (i === DB_RETRY_ATTEMPTS - 1) throw _e;
      console.log(`Ожидание готовности БД (попытка ${i + 1}/${DB_RETRY_ATTEMPTS})...`);
      await new Promise(r => setTimeout(r, DB_RETRY_MS));
    }
  }
}

async function main() {
  try {
    await waitForDb();
    console.log("Подключение к БД установлено");
  } catch (e) {
    console.error("Не удалось подключиться к БД", e);
    process.exit(1);
  }

  // при старте один раз подтягиваем тарифы за сегодня
  try {
    console.log("Первичная загрузка тарифов WB за сегодня");
    await fetchAndStoreTariffsForToday();
    console.log("Первичная загрузка завершена");
  } catch (e) {
    console.error("Ошибка первичной загрузки тарифов (cron продолжит работу)", e);
  }

  // и сразу же выгружаем в гугл-таблицы, если всё настроено
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && process.env.SHEETS_IDS?.trim()) {
    try {
      console.log("Выгрузка тарифов в Google Таблицы при старте");
      await exportTariffsToSheets();
      console.log("Выгрузка в Google Таблицы завершена");
    } catch (e) {
      console.error("Ошибка выгрузки в Google Таблицы при старте (cron продолжит работу)", e);
    }
  }

  scheduleFetchTariffsJob();

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && process.env.SHEETS_IDS?.trim()) {
    scheduleExportTariffsJob();
    console.log("Планировщик задач запущен (каждый час WB, каждые 30 мин экспорт в Sheets)");
  } else {
    console.log("Планировщик задач запущен (каждый час WB). Экспорт в Sheets отключен (нет GOOGLE_APPLICATION_CREDENTIALS или SHEETS_IDS)");
  }
}

main();

