import { useEffect, useRef, useState } from "react";
import { TycoonEngine } from "./engine/TycoonEngine";
import type { TileModule } from "./engine/iso/IsoRenderer";

const INITIAL_MODULES: TileModule[] = [
  { id: "desk-1", gridX: 1, gridY: 1, type: "desk", level: 1, bounceOffset: 0 },
  {
    id: "server-1",
    gridX: 2,
    gridY: 1,
    type: "server",
    level: 1,
    bounceOffset: 0,
  },
  {
    id: "coffee-1",
    gridX: 1,
    gridY: 2,
    type: "coffee",
    level: 1,
    bounceOffset: 0,
  },
];

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TycoonEngine | null>(null);

  const [balance, setBalance] = useState(0);
  const [modules] = useState<TileModule[]>(INITIAL_MODULES);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new TycoonEngine(canvasRef.current, modules, {
      onTapEarn: (amount) => setBalance((prev) => prev + amount),
    });

    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        height: "100dvh",
        background: "#030712",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          height: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          background: "#090d16",
        }}
      >
        {/* Верхняя шапка в стиле Telegram Mini App */}
        <header
          style={{
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #1e293b",
            zIndex: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              CyberRoast Studio
            </div>
            <div style={{ fontSize: 24, fontWeight: "bold", color: "#f8fafc" }}>
              ${balance.toLocaleString("en-US")}
            </div>
          </div>
          <div
            style={{
              background: "#1e293b",
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 13,
              color: "#34d399",
              fontWeight: "bold",
            }}
          >
            +$0 / сек
          </div>
        </header>

        {/* Изометрическая комната */}
        <div style={{ flex: 1, position: "relative" }}>
          <canvas
            ref={canvasRef}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: 0,
              right: 0,
              padding: "0 24px",
              textAlign: "center",
              pointerEvents: "none",
              color: "#64748b",
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            Тапайте по модулям в комнате, чтобы зарабатывать (x2 за точный клик)
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
