// тянем тарифы из вб и пишем в базу за текущий день
import { knex } from "../db/knex";
import { fetchBoxTariffs, WbBoxTariff } from "./wbClient";

// в апи числа приходят с запятой типа "0,07", бывает ещё "-" — превращаем в нормальное число
function parseCoef(val: unknown): number {
  if (val == null || val === "" || val === "-") return 0;
  const s = String(val).replace(",", ".");
  const n = Number(s);
  return Number.isNaN(n) ? 0 : n;
}

// из элемента warehouseList делаем строку для нашей таблицы (склад, тип короба, коэф)
function mapTariffToDb(date: string, tariff: WbBoxTariff, index: number) {
  const warehouse = String(tariff.warehouseName ?? tariff.warehouse ?? "unknown").slice(0, 255) || `warehouse_${index}`;
  const boxType = "storage";
  const coef = parseCoef(tariff.boxStorageCoefExpr ?? tariff.boxDeliveryCoefExpr ?? tariff.coef ?? tariff.coefficient);

  return {
    date,
    box_type: boxType,
    warehouse,
    coef,
    raw: tariff
  };
}

export async function fetchAndStoreTariffsForToday(): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);

  const tariffs = await fetchBoxTariffs();
  if (tariffs.length === 0) {
    console.log("[fetchAndStoreTariffsForToday] API вернул пустой список тарифов");
    return;
  }

  const mapped = tariffs.map((t, index) => mapTariffToDb(today, t, index));
  console.log(`[fetchAndStoreTariffsForToday] Сохранение ${mapped.length} записей за ${today}`);

  const trx = await knex.transaction();

  try {
    // upsert: если за этот день такой склад уже есть — обновляем
    for (const item of mapped) {
      await trx("tariffs_daily")
        .insert(item)
        .onConflict(["date", "box_type", "warehouse"])
        .merge({
          coef: item.coef,
          raw: item.raw,
          updated_at: knex.fn.now()
        });
    }

    await trx.commit();
  } catch (error) {
    await trx.rollback();
    throw error;
  }
}

