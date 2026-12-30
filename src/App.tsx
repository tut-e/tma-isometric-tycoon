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
import { TelegramService } from "./services/TelegramService";
import { BottomNav, type TabId } from "./ui/components/BottomNav";
import { FriendsTab } from "./ui/components/FriendsTab";
import { OfflineModal } from "./ui/components/OfflineModal";
import { QuestsTab } from "./ui/components/QuestsTab";
import { UpgradesTab } from "./ui/components/UpgradesTab";

const STORAGE_KEY = "tma_tycoon_save_v2";

const INITIAL_MODULES: TileModule[] = [
  { id: "desk-1", gridX: 1, gridY: 1, type: "desk", level: 1, bounceOffset: 0 },
];

interface SaveState {
  balance: number;
  modules: TileModule[];
  lastSavedAt: number;
  streakDay: number;
  lastDailyClaimDate: string | null;
  completedQuests: string[];
  referralsCount: number;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialSave() {
  const today = getTodayKey();
  const fallback = {
    balance: 0,
    modules: INITIAL_MODULES,
    offline: null as { earned: number; seconds: number } | null,
    streakDay: 1,
    canClaimDaily: true,
    lastDailyClaimDate: null as string | null,
    completedQuests: [] as string[],
    referralsCount: 0,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: SaveState = JSON.parse(raw);
    const modules =
      Array.isArray(parsed.modules) && parsed.modules.length > 0
        ? parsed.modules
        : INITIAL_MODULES;
    const balance = typeof parsed.balance === "number" ? parsed.balance : 0;

    const elapsedSec = Math.floor(
      (Date.now() - (parsed.lastSavedAt || Date.now())) / 1000,
    );
    const incomePerSec = calculateIncomePerSec(modules);
    let offline = null;

    if (elapsedSec >= 15 && incomePerSec > 0) {
      const cappedSec = Math.min(elapsedSec, 4 * 3600);
      offline = { earned: cappedSec * incomePerSec, seconds: cappedSec };
    }

    const lastClaim = parsed.lastDailyClaimDate ?? null;
    const canClaimDaily = lastClaim !== today;
    let streakDay = parsed.streakDay || 1;
    if (lastClaim && lastClaim !== today) {
      const yesterday = new Date(Date.now() - 86400000)
        .toISOString()
        .slice(0, 10);
      streakDay =
        lastClaim === yesterday ? (streakDay >= 7 ? 1 : streakDay + 1) : 1;
    }

    return {
      balance,
      modules,
      offline,
      streakDay,
      canClaimDaily,
      lastDailyClaimDate: lastClaim,
      completedQuests: Array.isArray(parsed.completedQuests)
        ? parsed.completedQuests
        : [],
      referralsCount:
        typeof parsed.referralsCount === "number" ? parsed.referralsCount : 0,
    };
  } catch {
    return fallback;
  }
}

export function App() {
  const initial = useRef(loadInitialSave()).current;
  const tgUser = useRef(TelegramService.getUser()).current;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TycoonEngine | null>(null);

  const [balance, setBalance] = useState(initial.balance);
  const [modules, setModules] = useState<TileModule[]>(initial.modules);
  const [activeTab, setActiveTab] = useState<TabId>("office");
  const [offlineReward, setOfflineReward] = useState(initial.offline);

  const [streakDay] = useState(initial.streakDay);
  const [canClaimDaily, setCanClaimDaily] = useState(initial.canClaimDaily);
  const [lastDailyClaimDate, setLastDailyClaimDate] = useState(
    initial.lastDailyClaimDate,
  );
  const [completedQuests, setCompletedQuests] = useState<string[]>(
    initial.completedQuests,
  );
  const [referralsCount, setReferralsCount] = useState(initial.referralsCount);

  const incomePerSec = calculateIncomePerSec(modules);
  const tapValue = calculateTapValue(modules);

  useEffect(() => {
    TelegramService.init();
  }, []);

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

  useEffect(() => {
    engineRef.current?.setModules(modules);
    engineRef.current?.setTapValue(tapValue);
  }, [modules, tapValue]);

  useEffect(() => {
    if (incomePerSec <= 0) return;
    const timer = window.setInterval(() => {
      setBalance((prev) => prev + incomePerSec);
    }, 1000);
    return () => clearInterval(timer);
  }, [incomePerSec]);

  useEffect(() => {
    const payload: SaveState = {
      balance,
      modules,
      lastSavedAt: Date.now(),
      streakDay,
      lastDailyClaimDate,
      completedQuests,
      referralsCount,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [
    balance,
    modules,
    streakDay,
    lastDailyClaimDate,
    completedQuests,
    referralsCount,
  ]);
  const handleUpgradeModule = (moduleId: string, cost: number) => {
    if (balance < cost) return;
    TelegramService.hapticSuccess();
    setBalance((prev) => prev - cost);
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, level: m.level + 1, bounceOffset: 12 } : m,
      ),
    );
  };

  const handleBuildModule = (type: ModuleType, cost: number) => {
    if (balance < cost) return;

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

    TelegramService.hapticSuccess();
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
    setActiveTab("office");
  };

  const handleClaimOffline = (multiplier: number) => {
    if (!offlineReward) return;
    TelegramService.hapticSuccess();
    setBalance((prev) => prev + offlineReward.earned * multiplier);
    setOfflineReward(null);
  };

  const handleClaimDaily = (reward: number) => {
    if (!canClaimDaily) return;
    TelegramService.hapticSuccess();
    setBalance((prev) => prev + reward);
    setCanClaimDaily(false);
    setLastDailyClaimDate(getTodayKey());
  };

  const handleCompleteQuest = (questId: string, reward: number) => {
    if (completedQuests.includes(questId)) return;
    TelegramService.hapticSuccess();
    setBalance((prev) => prev + reward);
    setCompletedQuests((prev) => [...prev, questId]);
  };

  const handleSimulateReferral = (bonus: number) => {
    TelegramService.hapticSuccess();
    setReferralsCount((prev) => prev + 1);
    setBalance((prev) => prev + bonus);
  };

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
        <header
          style={{
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #1e293b",
            background: "#0f172a",
            zIndex: 10,
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: "#94a3b8",
              }}
            >
              <span>👤 {tgUser.firstName}</span>
              <span>·</span>
              <span style={{ color: "#fbbf24" }}>+${tapValue}/тап</span>
            </div>
            <div
              style={{
                fontSize: 23,
                fontWeight: "bold",
                color: "#f8fafc",
                marginTop: 2,
              }}
            >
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

        {activeTab === "quests" && (
          <QuestsTab
            streakDay={streakDay}
            canClaimDaily={canClaimDaily}
            completedQuests={completedQuests}
            modulesCount={modules.length}
            onClaimDaily={handleClaimDaily}
            onCompleteQuest={handleCompleteQuest}
          />
        )}

        {activeTab === "friends" && (
          <FriendsTab
            user={tgUser}
            referralsCount={referralsCount}
            onSimulateReferral={handleSimulateReferral}
          />
        )}

        <BottomNav
          activeTab={activeTab}
          onSelect={setActiveTab}
          canAffordAny={canAffordAny || canClaimDaily}
        />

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
