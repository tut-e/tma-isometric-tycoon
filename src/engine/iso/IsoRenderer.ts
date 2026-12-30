import { IsoMath } from "./IsoMath";

export interface TileModule {
  id: string;
  gridX: number;
  gridY: number;
  type: "desk" | "server" | "coffee" | "ai_core";
  level: number;
  bounceOffset: number; // Смещение вверх при тапе
}

const MODULE_PALETTE: Record<
  TileModule["type"],
  { top: string; left: string; right: string; glow: string; baseHeight: number }
> = {
  desk: {
    top: "#38bdf8",
    left: "#0284c7",
    right: "#0369a1",
    glow: "#bae6fd",
    baseHeight: 22,
  },
  server: {
    top: "#a855f7",
    left: "#7e22ce",
    right: "#6b21a8",
    glow: "#e9d5ff",
    baseHeight: 34,
  },
  coffee: {
    top: "#fbbf24",
    left: "#d97706",
    right: "#b45309",
    glow: "#fef08a",
    baseHeight: 20,
  },
  ai_core: {
    top: "#34d399",
    left: "#059669",
    right: "#047857",
    glow: "#a7f3d0",
    baseHeight: 42,
  },
};

export class IsoRenderer {
  public static drawFloorTile(
    ctx: CanvasRenderingContext2D,
    gridX: number,
    gridY: number,
    tileW: number,
    tileH: number,
    originX: number,
    originY: number,
    isHighlighted: boolean,
  ): void {
    const center = IsoMath.gridToScreen(
      gridX,
      gridY,
      tileW,
      tileH,
      originX,
      originY,
    );
    const halfW = tileW / 2;
    const halfH = tileH / 2;

    ctx.beginPath();
    ctx.moveTo(center.x, center.y - halfH);
    ctx.lineTo(center.x + halfW, center.y);
    ctx.lineTo(center.x, center.y + halfH);
    ctx.lineTo(center.x - halfW, center.y);
    ctx.closePath();

    ctx.fillStyle = isHighlighted ? "#1e293b" : "#111827";
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isHighlighted ? "#38bdf8" : "#1f2937";
    ctx.stroke();
  }

  public static drawModuleBox(
    ctx: CanvasRenderingContext2D,
    mod: TileModule,
    tileW: number,
    tileH: number,
    originX: number,
    originY: number,
  ): void {
    const center = IsoMath.gridToScreen(
      mod.gridX,
      mod.gridY,
      tileW,
      tileH,
      originX,
      originY,
    );
    const palette = MODULE_PALETTE[mod.type];

    // Делаем блок чуть уже самой плитки пола для аккуратного отступа
    const w = tileW * 0.68;
    const h = tileH * 0.68;
    const halfW = w / 2;
    const halfH = h / 2;

    // Высота растёт с уровнем прокачки + анимация подпрыгивания при клике
    const boxHeight = palette.baseHeight + Math.min(mod.level * 3, 24);
    const yOffset = -mod.bounceOffset;
    const cy = center.y + yOffset;

    // Мягкая тень на полу (остаётся на месте, когда блок подпрыгивает)
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(center.x, center.y - halfH);
    ctx.lineTo(center.x + halfW, center.y);
    ctx.lineTo(center.x, center.y + halfH);
    ctx.lineTo(center.x - halfW, center.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 1. Левая грань
    ctx.fillStyle = palette.left;
    ctx.beginPath();
    ctx.moveTo(center.x - halfW, cy - boxHeight);
    ctx.lineTo(center.x, cy + halfH - boxHeight);
    ctx.lineTo(center.x, cy + halfH);
    ctx.lineTo(center.x - halfW, cy);
    ctx.closePath();
    ctx.fill();

    // 2. Правая грань
    ctx.fillStyle = palette.right;
    ctx.beginPath();
    ctx.moveTo(center.x + halfW, cy - boxHeight);
    ctx.lineTo(center.x, cy + halfH - boxHeight);
    ctx.lineTo(center.x, cy + halfH);
    ctx.lineTo(center.x + halfW, cy);
    ctx.closePath();
    ctx.fill();

    // 3. Верхняя крышка
    ctx.fillStyle = palette.top;
    ctx.beginPath();
    ctx.moveTo(center.x, cy - halfH - boxHeight);
    ctx.lineTo(center.x + halfW, cy - boxHeight);
    ctx.lineTo(center.x, cy + halfH - boxHeight);
    ctx.lineTo(center.x - halfW, cy - boxHeight);
    ctx.closePath();
    ctx.fill();

    // Светящийся индикатор уровня на верхней грани
    ctx.fillStyle = palette.glow;
    ctx.beginPath();
    ctx.arc(center.x, cy - boxHeight, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
