import type { TileModule } from "../engine/iso/IsoRenderer";

export type ModuleType = TileModule["type"];

export interface ModuleConfig {
  type: ModuleType;
  name: string;
  description: string;
  baseCost: number;
  incomePerSec: number; // Пассивный доход за каждый уровень
  tapBonus: number; // Бонус к доходу за ручной клик
  accentColor: string;
}

export const MODULE_CONFIGS: Record<ModuleType, ModuleConfig> = {
  desk: {
    type: "desk",
    name: "Рабочее место",
    description: "Разработчики пишут код и приносят стабильный доход",
    baseCost: 25,
    incomePerSec: 2,
    tapBonus: 0,
    accentColor: "#38bdf8",
  },
  coffee: {
    type: "coffee",
    name: "Кофе-поинт",
    description: "Бодрит команду и увеличивает доход с каждого тапа",
    baseCost: 60,
    incomePerSec: 1,
    tapBonus: 2,
    accentColor: "#fbbf24",
  },
  server: {
    type: "server",
    name: "Серверная стойка",
    description: "Облачные мощности для высокой нагрузки",
    baseCost: 150,
    incomePerSec: 12,
    tapBonus: 0,
    accentColor: "#a855f7",
  },
  ai_core: {
    type: "ai_core",
    name: "AI-кластер",
    description: "Нейросети автоматизируют процессы и кратно растят выручку",
    baseCost: 500,
    incomePerSec: 45,
    tapBonus: 5,
    accentColor: "#34d399",
  },
};

export const GRID_SIZE = 4;

// Расчёт цены строительства нового модуля или прокачки
export function getUpgradeCost(type: ModuleType, currentLevel: number): number {
  const base = MODULE_CONFIGS[type].baseCost;
  return Math.floor(base * Math.pow(1.18, currentLevel));
}

// Расчёт суммарного пассивного дохода ($/сек)
export function calculateIncomePerSec(modules: TileModule[]): number {
  return modules.reduce(
    (sum, mod) => sum + MODULE_CONFIGS[mod.type].incomePerSec * mod.level,
    0,
  );
}

// Расчёт силы одного тапа
export function calculateTapValue(modules: TileModule[]): number {
  const bonus = modules.reduce(
    (sum, mod) => sum + MODULE_CONFIGS[mod.type].tapBonus * mod.level,
    0,
  );
  return 1 + bonus;
}
