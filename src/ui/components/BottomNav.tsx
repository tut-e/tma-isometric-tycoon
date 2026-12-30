export type TabId = "office" | "upgrades" | "quests" | "friends";

interface BottomNavProps {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  canAffordAny: boolean;
}

export function BottomNav({
  activeTab,
  onSelect,
  canAffordAny,
}: BottomNavProps) {
  const tabs: { id: TabId; label: string; icon: string; badge?: boolean }[] = [
    { id: "office", label: "Офис", icon: "🏢" },
    { id: "upgrades", label: "Улучшения", icon: "⚡", badge: canAffordAny },
    { id: "quests", label: "Задания", icon: "🎯" },
    { id: "friends", label: "Друзья", icon: "👥" },
  ];

  return (
    <nav
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        background: "#0f172a",
        borderTop: "1px solid #1e293b",
        padding: "8px 8px max(10px, env(safe-area-inset-bottom))",
        gap: 6,
        zIndex: 20,
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: "8px 4px",
              borderRadius: 12,
              border: "none",
              background: isActive ? "#1e293b" : "transparent",
              color: isActive ? "#38bdf8" : "#94a3b8",
              fontSize: 11,
              fontWeight: isActive ? "bold" : "normal",
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: 18 }}>{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.badge && !isActive && (
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  right: "24%",
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#34d399",
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
