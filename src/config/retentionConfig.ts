export interface DailyRewardItem {
  day: number;
  reward: number;
}

export interface QuestItem {
  id: string;
  title: string;
  description: string;
  reward: number;
  icon: string;
  actionUrl?: string;
  requiredModules?: number; // Если квест проверяет игровой прогресс
}

export const DAILY_REWARDS: DailyRewardItem[] = [
  { day: 1, reward: 100 },
  { day: 2, reward: 250 },
  { day: 3, reward: 500 },
  { day: 4, reward: 1000 },
  { day: 5, reward: 2500 },
  { day: 6, reward: 5000 },
  { day: 7, reward: 15000 },
];

export const QUESTS_LIST: QuestItem[] = [
  {
    id: "tg_channel",
    title: "Подписаться на канал студии",
    description: "Следите за обновлениями и промокодами",
    reward: 300,
    icon: "📢",
    actionUrl: "https://t.me",
  },
  {
    id: "build_4_modules",
    title: "Расширить офис до 4 модулей",
    description: "Установите 4 любых блока на сетке комнаты",
    reward: 600,
    icon: "🏗️",
    requiredModules: 4,
  },
  {
    id: "share_story",
    title: "Поделиться игрой в чате",
    description: "Отправьте ссылку на мини-приложение другу",
    reward: 450,
    icon: "🚀",
    actionUrl: "https://t.me",
  },
];
