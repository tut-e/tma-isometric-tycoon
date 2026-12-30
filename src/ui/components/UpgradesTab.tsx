import {
  GRID_SIZE,
  MODULE_CONFIGS,
  getUpgradeCost,
  type ModuleType,
} from "../../config/gameBalance";
import type { TileModule } from "../../engine/iso/IsoRenderer";

interface UpgradesTabProps {
  balance: number;
  modules: TileModule[];
  onUpgradeModule: (moduleId: string, cost: number) => void;
  onBuildModule: (type: ModuleType, cost: number) => void;
}

export function UpgradesTab({
  balance,
  modules,
  onUpgradeModule,
  onBuildModule,
}: UpgradesTabProps) {
  const maxTiles = GRID_SIZE * GRID_SIZE;
  const hasFreeTile = modules.length < maxTiles;

  const types: ModuleType[] = ["desk", "coffee", "server", "ai_core"];

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 16px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h3 style={{ fontSize: 17 }}>Оборудование студии</h3>
        <span style={{ fontSize: 12, color: "#94a3b8" }}>
          Мест занято: {modules.length} / {maxTiles}
        </span>
      </div>

      {types.map((type) => {
        const cfg = MODULE_CONFIGS[type];
        const owned = modules.filter((m) => m.type === type);
        const totalLevel = owned.reduce((acc, m) => acc + m.level, 0);

        // Находим модуль этого типа с минимальным уровнем для равномерной прокачки
        const targetToUpgrade =
          [...owned].sort((a, b) => a.level - b.level)[0] ?? null;

        const upgradeCost = targetToUpgrade
          ? getUpgradeCost(type, targetToUpgrade.level)
          : getUpgradeCost(type, 0);

        // Покупка нового блока на сетку стоит чуть дороже базового уровня
        const buildCost = getUpgradeCost(type, owned.length * 2);

        const canUpgrade = targetToUpgrade !== null && balance >= upgradeCost;
        const canBuild = hasFreeTile && balance >= buildCost;

        return (
          <div
            key={type}
            style={{
              background: "#0f172a",
              border: "1px solid #1e293b",
              borderRadius: 16,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 3,
                      background: cfg.accentColor,
                      display: "inline-block",
                    }}
                  />
                  <strong style={{ fontSize: 15 }}>{cfg.name}</strong>
                  <span
                    style={{
                      fontSize: 11,
                      background: "#1e293b",
                      color: "#cbd5e1",
                      padding: "2px 7px",
                      borderRadius: 999,
                    }}
                  >
                    {owned.length} шт · Ур. {totalLevel}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                  {cfg.description}
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                fontSize: 12,
                color: "#34d399",
              }}
            >
              <span>+${cfg.incomePerSec}/сек за ур.</span>
              {cfg.tapBonus > 0 && (
                <span style={{ color: "#fbbf24" }}>
                  +${cfg.tapBonus} за тап
                </span>
              )}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: targetToUpgrade ? "1fr 1fr" : "1fr",
                gap: 8,
              }}
            >
              {targetToUpgrade && (
                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() =>
                    onUpgradeModule(targetToUpgrade.id, upgradeCost)
                  }
                  style={{
                    padding: "9px 10px",
                    borderRadius: 10,
                    border: "none",
                    background: canUpgrade ? cfg.accentColor : "#1e293b",
                    color: canUpgrade ? "#090d16" : "#64748b",
                    fontWeight: "bold",
                    fontSize: 12,
                    cursor: canUpgrade ? "pointer" : "not-allowed",
                  }}
                >
                  Улучшить (${upgradeCost.toLocaleString("en-US")})
                </button>
              )}

              <button
                type="button"
                disabled={!canBuild}
                onClick={() => onBuildModule(type, buildCost)}
                style={{
                  padding: "9px 10px",
                  borderRadius: 10,
                  border: `1px solid ${canBuild ? cfg.accentColor : "#334155"}`,
                  background: "transparent",
                  color: canBuild ? "#f8fafc" : "#64748b",
                  fontWeight: "bold",
                  fontSize: 12,
                  cursor: canBuild ? "pointer" : "not-allowed",
                }}
              >
                {hasFreeTile
                  ? `+ Новый блок ($${buildCost.toLocaleString("en-US")})`
                  : "Комната заполнена"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
