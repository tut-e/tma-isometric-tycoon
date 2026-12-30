interface OfflineModalProps {
  earned: number;
  secondsAway: number;
  onClaim: (multiplier: number) => void;
}

export function OfflineModal({
  earned,
  secondsAway,
  onClaim,
}: OfflineModalProps) {
  const minutes = Math.floor(secondsAway / 60);
  const timeText =
    minutes >= 60
      ? `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`
      : minutes > 0
        ? `${minutes} мин`
        : `${secondsAway} сек`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(3, 7, 18, 0.88)",
        backdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        zIndex: 40,
      }}
    >
      <div
        style={{
          width: "100%",
          background: "#0f172a",
          border: "1px solid #38bdf855",
          borderRadius: 20,
          padding: 22,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 32 }}>💤</div>
        <h3 style={{ fontSize: 20, marginTop: 8 }}>Офлайн-доход</h3>
        <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>
          Вас не было <strong style={{ color: "#fff" }}>{timeText}</strong>.
          Команда продолжала работу и заработала:
        </p>

        <div
          style={{
            fontSize: 32,
            fontWeight: "bold",
            color: "#34d399",
            margin: "16px 0",
          }}
        >
          +${earned.toLocaleString("en-US")}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            type="button"
            onClick={() => onClaim(2)}
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              border: "none",
              background: "#38bdf8",
              color: "#090d16",
              fontWeight: "bold",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            🚀 Забрать x2 (+${(earned * 2).toLocaleString("en-US")})
          </button>

          <button
            type="button"
            onClick={() => onClaim(1)}
            style={{
              padding: "10px 16px",
              borderRadius: 12,
              border: "1px solid #334155",
              background: "transparent",
              color: "#cbd5e1",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Забрать обычно
          </button>
        </div>
      </div>
    </div>
  );
}
