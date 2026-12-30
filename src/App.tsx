import { useEffect, useRef, useState } from "react";
import {
  GRID_SIZE,
  calculateIncomePerSec,
  calculateTapValue,
  getUpgradeCost,
  type ModuleType,
} from "./config/gameBalance";
import { TycoonEngine } from "./engine/TycoonEngine";
import type { TileModule } from "./engine/iso/IsoRenderer";
import { BottomNav, type TabId } from "./ui/components/BottomNav";
import { OfflineModal } from "./ui/components/OfflineModal";
import { UpgradesTab } from "./ui/components/UpgradesTab";

const STORAGE_KEY = "tma_tycoon_save_v1";

const INITIAL_MODULES: TileModule[] = [
  { id: "desk-1", gridX: 1, gridY: 1, type: "desk", level: 1, bounceOffset: 0 },
];

interface SaveState {
  balance: number;
  modules: TileModule[];
  lastSavedAt: number;
}

function loadInitialSave(): {
  balance: number;
  modules: TileModule[];
  offline: { earned: number; seconds: number } | null;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { balance: 0, modules: INITIAL_MODULES, offline: null };

    const parsed: SaveState = JSON.parse(raw);
    const modules =
      Array.isArray(parsed.modules) && parsed.modules.length > 0
        ? parsed.modules
        : INITIAL_MODULES;
    const balance = typeof parsed.balance === "number" ? parsed.balance : 0;

    // Считаем офлайн-доход (максимум за 4 часа)
    const elapsedSec = Math.floor(
      (Date.now() - (parsed.lastSavedAt || Date.now())) / 1000,
    );
    const incomePerSec = calculateIncomePerSec(modules);

    if (elapsedSec >= 15 && incomePerSec > 0) {
      const cappedSec = Math.min(elapsedSec, 4 * 3600);
      return {
        balance,
        modules,
        offline: { earned: cappedSec * incomePerSec, seconds: cappedSec },
      };
    }

    return { balance, modules, offline: null };
  } catch {
    return { balance: 0, modules: INITIAL_MODULES, offline: null };
  }
}

export function App() {
  const initial = useRef(loadInitialSave()).current;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TycoonEngine | null>(null);

  const [balance, setBalance] = useState(initial.balance);
  const [modules, setModules] = useState<TileModule[]>(initial.modules);
  const [activeTab, setActiveTab] = useState<TabId>("office");
  const [offlineReward, setOfflineReward] = useState(initial.offline);

  const incomePerSec = calculateIncomePerSec(modules);
  const tapValue = calculateTapValue(modules);

  // Инициализация изометрического движка (пересоздаётся при возврате на вкладку Офис)
  useEffect(() => {
    if (activeTab !== "office" || !canvasRef.current) return;

    const engine = new TycoonEngine(canvasRef.current, modules, {
      onTapEarn: (amount) => setBalance((prev) => prev + amount),
    });
    engine.setTapValue(tapValue);
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [activeTab]);

  // Синхронизация модулей и силы тапа с движком
  useEffect(() => {
    engineRef.current?.setModules(modules);
    engineRef.current?.setTapValue(tapValue);
  }, [modules, tapValue]);

  // Тик пассивного дохода раз в секунду
  useEffect(() => {
    if (incomePerSec <= 0) return;
    const timer = window.setInterval(() => {
      setBalance((prev) => prev + incomePerSec);
    }, 1000);
    return () => clearInterval(timer);
  }, [incomePerSec]);

  // Автосохранение прогресса
  useEffect(() => {
    const payload: SaveState = {
      balance,
      modules,
      lastSavedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [balance, modules]);

  const handleUpgradeModule = (moduleId: string, cost: number) => {
    if (balance < cost) return;
    setBalance((prev) => prev - cost);
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, level: m.level + 1, bounceOffset: 12 } : m,
      ),
    );
  };

  const handleBuildModule = (type: ModuleType, cost: number) => {
    if (balance < cost) return;

    // Ищем первую свободную клетку на сетке 4x4
    const occupied = new Set(modules.map((m) => `${m.gridX},${m.gridY}`));
    let freeCell: { x: number; y: number } | null = null;

    for (let y = 0; y < GRID_SIZE && !freeCell; y++) {
      for (let x = 0; x < GRID_SIZE && !freeCell; x++) {
        if (!occupied.has(`${x},${y}`)) {
          freeCell = { x, y };
        }
      }
    }

    if (!freeCell) return;

    setBalance((prev) => prev - cost);
    const newMod: TileModule = {
      id: `${type}-${Date.now()}`,
      gridX: freeCell.x,
      gridY: freeCell.y,
      type,
      level: 1,
      bounceOffset: 16,
    };
    setModules((prev) => [...prev, newMod]);
    setActiveTab("office"); // Сразу показываем новый блок в комнате!
  };

  const handleClaimOffline = (multiplier: number) => {
    if (!offlineReward) return;
    setBalance((prev) => prev + offlineReward.earned * multiplier);
    setOfflineReward(null);
  };

  // Проверяем, хватает ли денег хотя бы на один апгрейд (для зелёной точки на вкладке)
  const canAffordAny = (
    ["desk", "coffee", "server", "ai_core"] as ModuleType[]
  ).some((type) => {
    const owned = modules.filter((m) => m.type === type);
    const minLvl =
      owned.length > 0 ? Math.min(...owned.map((m) => m.level)) : 0;
    return balance >= getUpgradeCost(type, minLvl);
  });

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        height: "100dvh",
        background: "#030712",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          height: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          background: "#090d16",
        }}
      >
        {/* Верхняя шапка TMA */}
        <header
          style={{
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #1e293b",
            background: "#0f172a",
            zIndex: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              CyberRoast Studio · +${tapValue}/тап
            </div>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#f8fafc" }}>
              ${balance.toLocaleString("en-US")}
            </div>
          </div>
          <div
            style={{
              background: "#1e293b",
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 13,
              color: "#34d399",
              fontWeight: "bold",
            }}
          >
            +${incomePerSec.toLocaleString("en-US")} / сек
          </div>
        </header>

        {/* Контент активной вкладки */}
        {activeTab === "office" && (
          <div style={{ flex: 1, position: "relative" }}>
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: "100%", display: "block" }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 20,
                left: 0,
                right: 0,
                padding: "0 24px",
                textAlign: "center",
                pointerEvents: "none",
                color: "#64748b",
                fontSize: 13,
                lineHeight: 1.4,
              }}
            >
              Тапайте по модулям в комнате (x2 за точный клик)
            </div>
          </div>
        )}

        {activeTab === "upgrades" && (
          <UpgradesTab
            balance={balance}
            modules={modules}
            onUpgradeModule={handleUpgradeModule}
            onBuildModule={handleBuildModule}
          />
        )}

        {(activeTab === "quests" || activeTab === "friends") && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: 24,
              textAlign: "center",
              color: "#94a3b8",
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 10 }}>
              {activeTab === "quests" ? "🎯" : "👥"}
            </div>
            <h3 style={{ color: "#f8fafc", fontSize: 18 }}>
              {activeTab === "quests"
                ? "Ежедневные задания"
                : "Реферальная программа"}
            </h3>
            <p style={{ fontSize: 13, marginTop: 6 }}>
              Подключим в Спринте 3: 7-дневный стрик наград, подписки и
              приглашение друзей.
            </p>
          </div>
        )}

        {/* Нижняя навигация TMA */}
        <BottomNav
          activeTab={activeTab}
          onSelect={setActiveTab}
          canAffordAny={canAffordAny}
        />

        {/* Модалка офлайн-дохода */}
        {offlineReward && (
          <OfflineModal
            earned={offlineReward.earned}
            secondsAway={offlineReward.seconds}
            onClaim={handleClaimOffline}
          />
        )}
      </div>
    </div>
  );
}

export default App;
