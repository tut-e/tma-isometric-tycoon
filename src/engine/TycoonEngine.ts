import { IsoMath } from "./iso/IsoMath";
import { IsoRenderer, type TileModule } from "./iso/IsoRenderer";
import { SoundManager } from "./core/SoundManager";

interface DataPacket {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  color: string;
}

export interface TycoonCallbacks {
  onTapEarn: (amount: number) => void;
  onTileSelect?: (
    gridX: number,
    gridY: number,
    module: TileModule | null,
  ) => void;
}

interface FloatingMoney {
  x: number;
  y: number;
  vy: number;
  text: string;
  alpha: number;
  life: number;
}

export class TycoonEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: TycoonCallbacks;

  private animationId: number | null = null;
  private lastTime = 0;

  private width = 0;
  private height = 0;

  private readonly gridSize = 4;
  private tileWidth = 84;
  private tileHeight = 42;
  private originX = 0;
  private originY = 0;

  private modules: TileModule[] = [];
  private floatingTexts: FloatingMoney[] = [];
  private hoveredTile: { x: number; y: number } | null = null;
  private tapValue = 1;

  private packets: DataPacket[] = [];
  private packetSpawnTimer = 0;
  private sound = new SoundManager();

  constructor(
    canvas: HTMLCanvasElement,
    initialModules: TileModule[],
    callbacks: TycoonCallbacks,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not initialize 2D context");
    this.ctx = context;

    this.modules = initialModules;
    this.callbacks = callbacks;

    this.resize();
    this.bindEvents();
    this.startLoop();
  }

  public setModules(modules: TileModule[]): void {
    // Сохраняем текущую анимацию прыжка при обновлении уровней из React
    const bounceMap = new Map(this.modules.map((m) => [m.id, m.bounceOffset]));
    this.modules = modules.map((m) => ({
      ...m,
      bounceOffset: bounceMap.get(m.id) ?? 0,
    }));
  }

  public setTapValue(value: number): void {
    this.tapValue = value;
  }

  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  public destroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener("resize", this.handleResize);
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
  }

  private handleResize = (): void => {
    this.resize();
  };

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Адаптивный размер тайла под ширину экрана
    this.tileWidth = Math.min(
      96,
      Math.floor((this.width * 0.88) / this.gridSize),
    );
    this.tileHeight = Math.floor(this.tileWidth / 2);

    this.originX = this.width / 2;
    this.originY = this.height * 0.34;
  }

  private bindEvents(): void {
    window.addEventListener("resize", this.handleResize);
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
  }

  private getGridFromEvent(e: PointerEvent): { x: number; y: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const grid = IsoMath.screenToGrid(
      sx,
      sy,
      this.tileWidth,
      this.tileHeight,
      this.originX,
      this.originY,
    );

    if (
      grid.x >= 0 &&
      grid.x < this.gridSize &&
      grid.y >= 0 &&
      grid.y < this.gridSize
    ) {
      return grid;
    }
    return null;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.hoveredTile = this.getGridFromEvent(e);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const grid = this.getGridFromEvent(e);

    // Нативная вибрация в Telegram Mini App (если открыто внутри TG)
    const tg = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            HapticFeedback?: { impactOccurred: (style: string) => void };
          };
        };
      }
    ).Telegram;
    tg?.WebApp?.HapticFeedback?.impactOccurred("light");

    // Подпрыгивают модули (если тапнули по конкретному — он сильнее, остальные слегка)
    let clickedModule: TileModule | null = null;
    for (const mod of this.modules) {
      if (grid && mod.gridX === grid.x && mod.gridY === grid.y) {
        mod.bounceOffset = 14;
        clickedModule = mod;
      } else {
        mod.bounceOffset = Math.max(mod.bounceOffset, 4);
      }
    }

    if (grid && this.callbacks.onTileSelect) {
      this.callbacks.onTileSelect(grid.x, grid.y, clickedModule);
    }

    this.sound.playTap(Boolean(clickedModule));

    // Начисление за тап и всплывающий текст
    const earned = clickedModule ? this.tapValue * 2 : this.tapValue;
    this.callbacks.onTapEarn(earned);

    this.floatingTexts.push({
      x: sx,
      y: sy - 10,
      vy: -55,
      text: `+$${earned}`,
      alpha: 1,
      life: 0.75,
    });
  };

  private startLoop(): void {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.1);
      this.lastTime = now;

      this.update(dt);
      this.render();

      this.animationId = requestAnimationFrame(tick);
    };
    this.animationId = requestAnimationFrame(tick);
  }

  private update(dt: number): void {
    // Спавн потоков данных между модулями
    if (this.modules.length >= 2) {
      this.packetSpawnTimer += dt;
      if (this.packetSpawnTimer >= 0.65) {
        this.packetSpawnTimer = 0;
        const idxA = Math.floor(Math.random() * this.modules.length);
        let idxB = Math.floor(Math.random() * (this.modules.length - 1));
        if (idxB >= idxA) idxB += 1;

        const modA = this.modules[idxA];
        const modB = this.modules[idxB];
        const pA = IsoMath.gridToScreen(
          modA.gridX,
          modA.gridY,
          this.tileWidth,
          this.tileHeight,
          this.originX,
          this.originY,
        );
        const pB = IsoMath.gridToScreen(
          modB.gridX,
          modB.gridY,
          this.tileWidth,
          this.tileHeight,
          this.originX,
          this.originY,
        );

        this.packets.push({
          fromX: pA.x,
          fromY: pA.y - 22,
          toX: pB.x,
          toY: pB.y - 22,
          progress: 0,
          color: "#38bdf8",
        });
      }
    }

    for (let i = this.packets.length - 1; i >= 0; i--) {
      const pkt = this.packets[i];
      pkt.progress += dt * 1.35;
      if (pkt.progress >= 1) {
        this.packets.splice(i, 1);
      }
    }

    // Плавное возвращение блоков после подпрыгивания
    for (const mod of this.modules) {
      if (mod.bounceOffset > 0) {
        mod.bounceOffset = Math.max(0, mod.bounceOffset - 65 * dt);
      }
    }

    // Обновление всплывающих цифр дохода
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const item = this.floatingTexts[i];
      item.life -= dt;
      if (item.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      item.y += item.vy * dt;
      item.alpha = Math.min(1, item.life * 1.5);
    }
  }

  private render(): void {
    // Фон комнаты
    this.ctx.fillStyle = "#090d16";
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 1. Рисуем обычные плитки пола 4x4
    for (let gx = 0; gx < this.gridSize; gx++) {
      for (let gy = 0; gy < this.gridSize; gy++) {
        IsoRenderer.drawFloorTile(
          this.ctx,
          gx,
          gy,
          this.tileWidth,
          this.tileHeight,
          this.originX,
          this.originY,
          false,
        );
      }
    }

    // 1.1. Подсвеченную плитку рисуем поверх сетки, чтобы все 4 грани были видны целиком
    if (this.hoveredTile) {
      IsoRenderer.drawFloorTile(
        this.ctx,
        this.hoveredTile.x,
        this.hoveredTile.y,
        this.tileWidth,
        this.tileHeight,
        this.originX,
        this.originY,
        true,
      );
    }

    // 2. Сортируем модули по глубине (gridX + gridY), чтобы передние перекрывали задние
    const sortedModules = [...this.modules].sort(
      (a, b) => a.gridX + a.gridY - (b.gridX + b.gridY),
    );

    for (const mod of sortedModules) {
      IsoRenderer.drawModuleBox(
        this.ctx,
        mod,
        this.tileWidth,
        this.tileHeight,
        this.originX,
        this.originY,
      );
    }

    // 2.5. Потоки данных между модулями
    for (const pkt of this.packets) {
      const x = pkt.fromX + (pkt.toX - pkt.fromX) * pkt.progress;
      const arcLift = Math.sin(pkt.progress * Math.PI) * 18; // Лёгкая дуга в воздухе
      const y = pkt.fromY + (pkt.toY - pkt.fromY) * pkt.progress - arcLift;

      this.ctx.save();
      this.ctx.fillStyle = pkt.color;
      this.ctx.shadowColor = pkt.color;
      this.ctx.shadowBlur = 8;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // 3. Рисуем всплывающие суммы дохода
    for (const item of this.floatingTexts) {
      this.ctx.save();
      this.ctx.globalAlpha = item.alpha;
      this.ctx.fillStyle = "#34d399";
      this.ctx.font = "bold 16px sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText(item.text, item.x, item.y);
      this.ctx.restore();
    }
  }
}
