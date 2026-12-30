import { DAILY_REWARDS, QUESTS_LIST } from "../../config/retentionConfig";

interface QuestsTabProps {
  streakDay: number; // Текущий день стрика (1..7)
  canClaimDaily: boolean; // Доступна ли награда сегодня
  completedQuests: string[];
  modulesCount: number;
  onClaimDaily: (reward: number) => void;
  onCompleteQuest: (questId: string, reward: number) => void;
}

export function QuestsTab({
  streakDay,
  canClaimDaily,
  completedQuests,
  modulesCount,
  onClaimDaily,
  onCompleteQuest,
}: QuestsTabProps) {
  const currentRewardObj =
    DAILY_REWARDS.find((d) => d.day === streakDay) ?? DAILY_REWARDS[0];

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 16px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Блок ежедневных наград (Daily Streak) */}
      <section
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: 16,
          padding: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <div>
            <h3 style={{ fontSize: 16 }}>Ежедневный бонус</h3>
            <p style={{ fontSize: 12, color: "#94a3b8" }}>
              Заходите каждый день ради x150 награды
            </p>
          </div>
          <span
            style={{
              background: "#1e293b",
              color: "#fbbf24",
              padding: "3px 9px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: "bold",
            }}
          >
            День {streakDay}/7
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 6,
            marginBottom: 12,
          }}
        >
          {DAILY_REWARDS.map((item) => {
            const isPast =
              item.day < streakDay ||
              (item.day === streakDay && !canClaimDaily);
            const isToday = item.day === streakDay && canClaimDaily;

            return (
              <div
                key={item.day}
                style={{
                  background: isToday ? "#1e293b" : "#090d16",
                  border: isToday
                    ? "1.5px solid #38bdf8"
                    : isPast
                      ? "1px solid #34d39955"
                      : "1px solid #1e293b",
                  borderRadius: 10,
                  padding: "8px 4px",
                  textAlign: "center",
                  opacity: isPast ? 0.65 : 1,
                }}
              >
                <div style={{ fontSize: 11, color: "#94a3b8" }}>
                  День {item.day}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: "bold",
                    color: isPast ? "#34d399" : "#f8fafc",
                    marginTop: 3,
                  }}
                >
                  {isPast ? "✓" : `$${item.reward}`}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!canClaimDaily}
          onClick={() => onClaimDaily(currentRewardObj.reward)}
          style={{
            width: "100%",
            padding: "11px",
            borderRadius: 12,
            border: "none",
            background: canClaimDaily ? "#38bdf8" : "#1e293b",
            color: canClaimDaily ? "#090d16" : "#64748b",
            fontWeight: "bold",
            fontSize: 13,
            cursor: canClaimDaily ? "pointer" : "not-allowed",
          }}
        >
          {canClaimDaily
            ? `Забрать +$${currentRewardObj.reward.toLocaleString("en-US")}`
            : "Награда на сегодня получена"}
        </button>
      </section>

      {/* Список квестов */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h3 style={{ fontSize: 16 }}>Задания партнёров и студии</h3>

        {QUESTS_LIST.map((quest) => {
          const isDone = completedQuests.includes(quest.id);
          const isProgressMet =
            quest.requiredModules === undefined ||
            modulesCount >= quest.requiredModules;

          const handleAction = () => {
            if (isDone || !isProgressMet) return;
            if (quest.actionUrl) {
              window.open(quest.actionUrl, "_blank", "noopener,noreferrer");
            }
            onCompleteQuest(quest.id, quest.reward);
          };

          return (
            <div
              key={quest.id}
              style={{
                background: "#0f172a",
                border: "1px solid #1e293b",
                borderRadius: 14,
                padding: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: "#1e293b",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  {quest.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: "bold" }}>
                    {quest.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                    {quest.requiredModules
                      ? `Прогресс: ${Math.min(modulesCount, quest.requiredModules)}/${quest.requiredModules}`
                      : quest.description}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isDone || !isProgressMet}
                onClick={handleAction}
                style={{
                  padding: "8px 12px",
                  borderRadius: 10,
                  border: "none",
                  background: isDone
                    ? "#1e293b"
                    : isProgressMet
                      ? "#34d399"
                      : "#1e293b",
                  color: isDone
                    ? "#34d399"
                    : isProgressMet
                      ? "#090d16"
                      : "#64748b",
                  fontWeight: "bold",
                  fontSize: 12,
                  cursor: isDone || !isProgressMet ? "default" : "pointer",
                  flexShrink: 0,
                }}
              >
                {isDone ? "Выполнено" : `+$${quest.reward}`}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
