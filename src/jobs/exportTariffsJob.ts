// каждые полчаса гоняем данные из базы в гугл-таблицы
import cron from "node-cron";
import { exportTariffsToSheets } from "../sheets/sheetsService";

export function scheduleExportTariffsJob(): void {
  cron.schedule("*/30 * * * *", async () => {
    try {
      console.log("[exportTariffsJob] Старт");
      await exportTariffsToSheets();
      console.log("[exportTariffsJob] Успешно");
    } catch (e) {
      console.error("[exportTariffsJob] Ошибка", e);
    }
  });
}
