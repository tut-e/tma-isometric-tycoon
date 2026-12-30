export interface Point2D {
  x: number;
  y: number;
}

export class IsoMath {
  // Стандартная изометрическая проекция 2:1
  public static gridToScreen(
    gridX: number,
    gridY: number,
    tileWidth: number,
    tileHeight: number,
    originX: number,
    originY: number,
  ): Point2D {
    return {
      x: originX + (gridX - gridY) * (tileWidth / 2),
      y: originY + (gridX + gridY) * (tileHeight / 2),
    };
  }

  public static screenToGrid(
    screenX: number,
    screenY: number,
    tileWidth: number,
    tileHeight: number,
    originX: number,
    originY: number,
  ): Point2D {
    const dx = screenX - originX;
    const dy = screenY - originY;

    const gridX = Math.floor(
      (dx / (tileWidth / 2) + dy / (tileHeight / 2)) / 2,
    );
    const gridY = Math.floor(
      (dy / (tileHeight / 2) - dx / (tileWidth / 2)) / 2,
    );

    return { x: gridX, y: gridY };
  }
}
