import { useState } from "react";
import {
  TelegramService,
  type TgUserProfile,
} from "../../services/TelegramService";

interface FriendsTabProps {
  user: TgUserProfile;
  referralsCount: number;
  onSimulateReferral: (bonus: number) => void;
}

const REFERRAL_BONUS = 1000;

export function FriendsTab({
  user,
  referralsCount,
  onSimulateReferral,
}: FriendsTabProps) {
  const [copied, setCopied] = useState(false);

  const botUsername = "cyberroast_tycoon_bot";
  const appShortName = "game";

  const baseUrl = ["https://t.me", botUsername, appShortName].join("/");
  const inviteUrl = `${baseUrl}?startapp=ref_${user.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const handleShare = () => {
    TelegramService.shareInviteLink(
      inviteUrl,
      `Запускай свою AI-студию в CyberRoast Tycoon и забирай стартовый бонус $${REFERRAL_BONUS}!`,
    );
  };

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 16px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div
        style={{
          background: "#0f172a",
          border: "1px solid #1e293b",
          borderRadius: 16,
          padding: 18,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 34 }}>🤝</div>
        <h3 style={{ fontSize: 18, marginTop: 6 }}>Приглашайте друзей</h3>
        <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
          Получайте{" "}
          <strong style={{ color: "#34d399" }}>
            +${REFERRAL_BONUS.toLocaleString("en-US")}
          </strong>{" "}
          за каждого приглашённого основателя студии
        </p>

        <div
          style={{
            marginTop: 14,
            background: "#090d16",
            border: "1px solid #1e293b",
            borderRadius: 12,
            padding: 12,
            display: "flex",
            justifyContent: "space-around",
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Приглашено</div>
            <div style={{ fontSize: 18, fontWeight: "bold", marginTop: 2 }}>
              {referralsCount}
            </div>
          </div>
          <div style={{ width: 1, background: "#1e293b" }} />
          <div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Заработано</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#34d399",
                marginTop: 2,
              }}
            >
              ${(referralsCount * REFERRAL_BONUS).toLocaleString("en-US")}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button
            type="button"
            onClick={handleShare}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: 12,
              border: "none",
              background: "#38bdf8",
              color: "#090d16",
              fontWeight: "bold",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Пригласить в Telegram
          </button>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              border: "1px solid #334155",
              background: copied ? "#22c55e" : "#1e293b",
              color: copied ? "#090d16" : "#f8fafc",
              fontWeight: "bold",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {copied ? "✓" : "📋"}
          </button>
        </div>
      </div>

      {/* Кнопка симуляции для демонстрации заказчикам в портфолио */}
      <div
        style={{
          background: "rgba(30, 41, 59, 0.45)",
          border: "1px dashed #334155",
          borderRadius: 14,
          padding: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div style={{ fontSize: 12, color: "#94a3b8" }}>
          Демо-режим портфолио: проверить начисление реферала
        </div>
        <button
          type="button"
          onClick={() => onSimulateReferral(REFERRAL_BONUS)}
          style={{
            padding: "7px 11px",
            borderRadius: 8,
            border: "1px solid #38bdf855",
            background: "#0f172a",
            color: "#38bdf8",
            fontSize: 11,
            fontWeight: "bold",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          +1 друг (Demo)
        </button>
      </div>
    </div>
  );
}
