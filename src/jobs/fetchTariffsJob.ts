// раз в час дёргаем вб и обновляем тарифы за сегодня в базе
import cron from "node-cron";
import { fetchAndStoreTariffsForToday } from "../wb/wbTariffsService";

export function scheduleFetchTariffsJob(): void {
  cron.schedule("0 * * * *", async () => {
    try {
      console.log("[fetchTariffsJob] Старт");
      await fetchAndStoreTariffsForToday();
      console.log("[fetchTariffsJob] Успешно");
    } catch (e) {
      console.error("[fetchTariffsJob] Ошибка", e);
    }
  });
}
