# CyberRoast Tycoon — Isometric Telegram Mini App (TMA)

An isometric 2.5D idle-tycoon web game built with **TypeScript**, **HTML5 Canvas**, and **React** for **Telegram Mini Apps**. Designed for high D1/D7 user retention, viral referral growth, and interactive economy progression.

**[Live Demo](https://vercel.app)** _(replace with your Vercel/Netlify link after deploy)_

---

## Key Features & Growth Mechanics

- **Custom 2.5D Isometric Canvas Engine:** Depth-sorted (Painter's Algorithm) isometric grid renderer with hover highlights, tap bounce physics, animated inter-module data packets, and floating income popups.
- **Idle Economy & Offline Earnings:** Exponential upgrade cost curves, passive per-second revenue, persistent `localStorage` state, and an **Offline Earnings Modal** with a `2x` boost option upon return.
- **Retention & Viral Loop:** 7-day Daily Streak reward calendar, progress & social quests, and a referral system with Telegram share integration.
- **Telegram WebApp SDK Ready:** Native `HapticFeedback` vibrations, user profile detection (`initDataUnsafe`), and seamless browser fallback mode for instant testing without a bot wrapper.

---

## Architecture

```text
src/
├── config/
│   ├── gameBalance.ts      # Module stats, exponential cost formulas & income math
│   └── retentionConfig.ts  # 7-day streak rewards & quest definitions
├── engine/
│   ├── core/
│   │   └── SoundManager.ts # Procedural Web Audio API sound effects
│   ├── iso/
│   │   ├── IsoMath.ts      # 2:1 isometric grid-to-screen & hit-testing math
│   │   └── IsoRenderer.ts  # 2.5D volumetric block & shadow Canvas renderer
│   └── TycoonEngine.ts     # 60+ FPS game loop, depth sorting & data packet FX
├── services/
│   └── TelegramService.ts  # Safe Telegram WebApp API wrapper + browser mock
└── ui/
    ├── components/
    │   ├── BottomNav.tsx   # Native TMA bottom navigation bar
    │   ├── UpgradesTab.tsx # Module upgrades & grid expansion shop
    │   ├── QuestsTab.tsx   # Daily streak calendar & quest list
    │   ├── FriendsTab.tsx  # Referral link sharing & demo simulator
    │   └── OfflineModal.tsx# Welcome-back idle income modal
    └── App.tsx             # Game state, passive tick loop & auto-save
```

---

## Quick Start

```bash
npm install
npm run dev
```
