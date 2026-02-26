// ходим в апи вб за тарифами коробов
import axios from "axios";

const WB_BOX_TARIFFS_URL = "https://common-api.wildberries.ru/api/v1/tariffs/box";

// объект из warehouseList, поля могут быть разные — храню как есть
export interface WbBoxTariff {
  [key: string]: any;
}

export async function fetchBoxTariffs(date?: string): Promise<WbBoxTariff[]> {
  const token = process.env.WB_TOKEN;

  if (!token) {
    throw new Error("Не указан WB_TOKEN в переменных окружения");
  }

  const queryDate = date ?? new Date().toISOString().slice(0, 10);

  const response = await axios.get(WB_BOX_TARIFFS_URL, {
    params: { date: queryDate },
    headers: {
      Authorization: token
    },
    timeout: 15000
  });

  // у вб ответ вида response.data.warehouseList — достаём оттуда массив
  const data = response.data;
  let list: WbBoxTariff[] = [];
  const inner = data?.response ?? data?.data;
  if (inner && typeof inner === "object") {
    const dataObj = (inner as Record<string, unknown>).data as Record<string, unknown> | undefined;
    const warehouseList = dataObj?.warehouseList;
    if (Array.isArray(warehouseList)) {
      list = warehouseList as WbBoxTariff[];
    } else {
      const arr = (inner as Record<string, unknown>).warehouseList ??
        (inner as Record<string, unknown>).data ??
        Object.values(inner as object).find(v => Array.isArray(v));
      list = Array.isArray(arr) ? (arr as WbBoxTariff[]) : [];
    }
  }
  if (list.length > 0) {
    console.log("[fetchBoxTariffs] Загружено записей:", list.length);
  }
  return list;
}

