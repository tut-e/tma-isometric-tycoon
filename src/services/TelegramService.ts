export interface TgUserProfile {
  id: number;
  firstName: string;
  username?: string;
  isMock: boolean;
}

interface TelegramWebApp {
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      username?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
  };
  openTelegramLink?: (url: string) => void;
}

export class TelegramService {
  private static getWebApp(): TelegramWebApp | null {
    if (typeof window === "undefined") return null;
    const win = window as unknown as { Telegram?: { WebApp?: TelegramWebApp } };
    return win.Telegram?.WebApp ?? null;
  }

  public static init(): void {
    const wa = this.getWebApp();
    if (!wa) return;
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.("#0f172a");
    wa.setBackgroundColor?.("#090d16");
  }

  public static getUser(): TgUserProfile {
    const wa = this.getWebApp();
    const tgUser = wa?.initDataUnsafe?.user;

    if (tgUser) {
      return {
        id: tgUser.id,
        firstName: tgUser.first_name,
        username: tgUser.username,
        isMock: false,
      };
    }

    // Демо-профиль при запуске в обычном браузере
    return {
      id: 777001,
      firstName: "Alex Founder",
      username: "alex_dev",
      isMock: true,
    };
  }

  public static hapticSuccess(): void {
    this.getWebApp()?.HapticFeedback?.notificationOccurred("success");
  }

  public static shareInviteLink(inviteUrl: string, text: string): void {
    const wa = this.getWebApp();
    const baseShare = ["https://t.me", "share", "url"].join("/");
    const shareUrl = `${baseShare}?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`;

    if (wa?.openTelegramLink) {
      wa.openTelegramLink(shareUrl);
    } else {
      window.open(shareUrl, "_blank", "noopener,noreferrer");
    }
  }
}
