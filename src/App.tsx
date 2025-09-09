import { useMemo, useState, useEffect } from "react";

/**
 * FeedforwardCorrelationGraph — Pro (sin anillo 3)
 * Nuevo: pantalla previa con botón "Gráfica de correlaciones".
 * Curvas casilla↔casilla y (nuevo) curvas bloque↔casillas.
 * Al resaltar un BLOQUE: solo se muestran sus conexiones con casillas (se ocultan casilla↔casilla).
 * Al resaltar una CASILLA: se muestran sus conexiones con casillas correlacionadas.
 */

export default function FeedforwardCorrelationGraphPro() {
  // ---------- Data Model ----------
  type BlockId = "B1" | "B2" | "B3" | "B4" | "B5" | "B6";
  type CasillaId =
    | "C1"
    | "C2"
    | "C3"
    | "C4"
    | "C5"
    | "C6"
    | "C7"
    | "C8"
    | "C9"
    | "C10"
    | "C11"
    | "C12";

  const [showGraph, setShowGraph] = useState(false);

  const blocks: { id: BlockId; label: string; color: string }[] = [
    { id: "B1", label: "Perfil y Objetivos", color: "#06b6d4" },
    { id: "B2", label: "Operación y Regulación", color: "#8b5cf6" },
    { id: "B3", label: "Relación y Contratos", color: "#22c55e" },
    { id: "B4", label: "Dolencias y Datos", color: "#f43f5e" },
    { id: "B5", label: "Sostenibilidad y Oportunidades", color: "#f59e0b" },
    { id: "B6", label: "Promotor y Expansión", color: "#38bdf8" },
  ];

  const casillas: { id: CasillaId; block: BlockId; title: string }[] = [
    { id: "C1", block: "B1", title: "Perfil operativo" },
    { id: "C2", block: "B1", title: "Objetivos y prioridades" },
    { id: "C3", block: "B2", title: "KPIs críticos" },
    { id: "C4", block: "B2", title: "Regulación y licencias" },
    { id: "C5", block: "B3", title: "Servicios/contratos" },
    { id: "C6", block: "B3", title: "Decisores y proceso" },
    { id: "C7", block: "B4", title: "Dolencias y riesgos" },
    { id: "C8", block: "B4", title: "Datos y digitalización" },
    { id: "C9", block: "B5", title: "Sostenibilidad/ESG" },
    { id: "C10", block: "B5", title: "Oportunidades (triggers)" },
    { id: "C11", block: "B6", title: "Lo que valoran" },
    { id: "C12", block: "B6", title: "Renovación/expansión" },
  ];

  const tips: Record<CasillaId, string> = {
    C1: "Concentra consumos y procesos de mayor impacto.",
    C2: "Norte estratégico y horizonte temporal.",
    C3: "Indicadores que mueven aguja y metas.",
    C4: "Hitos normativos y brechas de cumplimiento.",
    C5: "Servicios esenciales y potencial de upgrade.",
    C6: "Mapa de decisores y criterios de aprobación.",
    C7: "Incidencias recientes y riesgos a prevenir.",
    C8: "Sistemas/mediciones y analítica predictiva.",
    C9: "Compromisos y metas ESG prioritarias.",
    C10: "Quick wins de eficiencia y valorización.",
    C11: "Atributos más valorados de Veolia.",
    C12: "Fechas de renovación y condiciones críticas.",
  } as const;

  const cross: Array<[CasillaId, CasillaId]> = [
    ["C5", "C12"],
    ["C8", "C10"],
    ["C4", "C12"],
    ["C3", "C10"],
    ["C6", "C12"],
    ["C7", "C12"],
    ["C9", "C10"],
    ["C1", "C10"],
    ["C2", "C9"],
    ["C3", "C5"],
    ["C4", "C9"],
  ];

  // ---------- Layout ----------
  const size = 1120;
  const cx = size / 2;
  const cy = size / 2;
  const rCenter = 90;
  const rBlock = 270;
  const rCasilla = 470;

  const blockAngles = useMemo(() => {
    const base = -90;
    const step = 360 / blocks.length;
    const map: Record<BlockId, number> = {
      B1: 0,
      B2: 0,
      B3: 0,
      B4: 0,
      B5: 0,
      B6: 0,
    } as any;
    blocks.forEach((b, i) => (map[b.id] = base + i * step));
    return map;
  }, []);

  const casillaAngles = useMemo(() => {
    const map: Record<CasillaId, number> = {} as any;
    const byBlock: Record<BlockId, CasillaId[]> = {
      B1: [],
      B2: [],
      B3: [],
      B4: [],
      B5: [],
      B6: [],
    };
    casillas.forEach((c) => byBlock[c.block].push(c.id));
    (Object.keys(byBlock) as BlockId[]).forEach((b) => {
      const list = byBlock[b];
      const center = blockAngles[b];
      const spread = 48;
      const start = center - (spread * (list.length - 1)) / 2;
      list.forEach((cid, i) => (map[cid] = start + i * spread));
    });
    return map;
  }, [blockAngles]);

  const toRad = (d: number) => (Math.PI / 180) * d;
  const polar = (r: number, angleDeg: number) => {
    const a = toRad(angleDeg);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };

  const blockPos = useMemo(
    () =>
      Object.fromEntries(
        blocks.map((b) => [
          b.id,
          {
            ...polar(rBlock, blockAngles[b.id]),
            a: blockAngles[b.id],
            color: b.color,
          },
        ])
      ) as Record<BlockId, any>,
    [blockAngles]
  );
  const casillaPos = useMemo(
    () =>
      Object.fromEntries(
        casillas.map((c) => [
          c.id,
          {
            ...polar(rCasilla, casillaAngles[c.id]),
            a: casillaAngles[c.id],
            color: blocks.find((b) => b.id === c.block)!.color,
            block: c.block,
          },
        ])
      ) as Record<CasillaId, any>,
    [casillaAngles]
  );

  // Casillas por bloque (para render de conexiones BLOQUE→CASILLAS)
  const casillasByBlock = useMemo(() => {
    const m: Record<BlockId, CasillaId[]> = {
      B1: [],
      B2: [],
      B3: [],
      B4: [],
      B5: [],
      B6: [],
    };
    casillas.forEach((c) => m[c.block].push(c.id));
    return m;
  }, []);

  // ---------- Path generator ----------
  const curvePath = (ax: number, ay: number, bx: number, by: number) => {
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const vx = cx - mx;
    const vy = cy - my;
    const pull = 0.22;
    const c1x = ax + vx * pull;
    const c1y = ay + vy * pull;
    const c2x = bx + vx * pull;
    const c2y = by + vy * pull;
    return `M ${ax},${ay} C ${c1x},${c1y} ${c2x},${c2y} ${bx},${by}`;
  };

  useEffect(() => {
    const p = curvePath(0, 0, 10, 0);
    console.assert(
      typeof p === "string" && p.startsWith("M "),
      "curvePath: bad SVG path"
    );
  }, []);

  // ----- Hover logic (click no fija) -----
  const [activeId, setActiveId] = useState<string | null>(null);
  const isBlockId = (id: string | null): id is BlockId =>
    !!id && (["B1", "B2", "B3", "B4", "B5", "B6"] as string[]).includes(id);
  const isCasillaId = (id: string | null): id is CasillaId =>
    !!id &&
    (
      [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8",
        "C9",
        "C10",
        "C11",
        "C12",
      ] as string[]
    ).includes(id);

  const activeBlockId: BlockId | null = isBlockId(activeId) ? activeId : null;
  const activeCasillaId: CasillaId | null = isCasillaId(activeId)
    ? activeId
    : null;

  const setEnter = (id: string) => setActiveId(id);
  const setLeave = () => setActiveId(null);

  // Limpia estado cuando el puntero sale del SVG entero (solo cuando la gráfica está visible)
  useEffect(() => {
    if (!showGraph) return;
    const onLeave = () => setActiveId(null);
    const root = document.getElementById("ff-svg-root");
    if (root) root.addEventListener("mouseleave", onLeave);
    return () => {
      if (root) root.removeEventListener("mouseleave", onLeave);
    };
  }, [showGraph]);

  // Adyacencias casilla -> casillas conectadas
  const adjacency = useMemo(() => {
    const m: Record<CasillaId, Set<CasillaId>> = {
      C1: new Set(),
      C2: new Set(),
      C3: new Set(),
      C4: new Set(),
      C5: new Set(),
      C6: new Set(),
      C7: new Set(),
      C8: new Set(),
      C9: new Set(),
      C10: new Set(),
      C11: new Set(),
      C12: new Set(),
    } as Record<CasillaId, Set<CasillaId>>;
    cross.forEach(([a, b]) => {
      m[a].add(b);
      m[b].add(a);
    });
    return m;
  }, []);

  const casillaToBlock = useMemo(() => {
    const m: Record<CasillaId, BlockId> = {} as any;
    casillas.forEach((c) => {
      m[c.id] = c.block;
    });
    return m;
  }, []);

  type CasillaState = "normal" | "blockMatch" | "self" | "neighbor" | "dim";
  const getCasillaState = (cid: CasillaId): CasillaState => {
    if (!activeId) return "normal";
    if (activeBlockId)
      return casillaToBlock[cid] === activeBlockId ? "blockMatch" : "dim";
    if (activeCasillaId) {
      if (cid === activeCasillaId) return "self";
      return adjacency[activeCasillaId].has(cid) ? "neighbor" : "dim";
    }
    return "normal";
  };

  const isLinkActive = (a: CasillaId, b: CasillaId) => {
    if (!activeId) return true;
    if (activeBlockId) return false; // ocultar casilla↔casilla si hay bloque activo
    if (activeCasillaId) return a === activeCasillaId || b === activeCasillaId;
    return true;
  };

  const nodeStyle = (state: CasillaState | "block") => {
    const isNormal = state === "normal";
    const highlight =
      state === "self" ||
      state === "neighbor" ||
      state === "blockMatch" ||
      state === "block";
    return {
      transformBox: "fill-box" as const,
      transformOrigin: "center" as const,
      transform: isNormal
        ? "scale(1)"
        : highlight
        ? "scale(1.08)"
        : "scale(0.9)",
      opacity: isNormal ? 1 : highlight ? 1 : 0.18,
      transition: "transform 220ms ease, opacity 220ms ease",
      cursor: "pointer",
    };
  };

  // ---------- PRE‑PANTALLA (botón) ----------
  if (!showGraph) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(1200px_800px_at_50%_-10%,#1f2937_0%,#0b0f1a_45%,#05070c_85%)] p-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-black tracking-[-0.02em] bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 bg-clip-text text-transparent mb-6">
            Feedforward Canvas — Veolia
          </h1>
          <p className="text-slate-300/80 text-sm mb-8 max-w-xl mx-auto">
            Explora las correlaciones entre bloques y casillas para revelar
            oportunidades de valor.
          </p>
          <button
            onClick={() => setShowGraph(true)}
            aria-label="Mostrar gráfica de correlaciones — Veolia"
            className="px-8 py-4 rounded-full text-white font-semibold tracking-wide
                       bg-gradient-to-r from-sky-500 via-cyan-400 to-fuchsia-500
                       shadow-[0_20px_50px_-12px_rgba(56,189,248,0.45)]
                       hover:shadow-[0_25px_60px_-12px_rgba(217,70,239,0.45)]
                       ring-1 ring-white/20 hover:ring-white/30 transition-transform duration-300
                       hover:scale-[1.04] active:scale-[0.99]"
          >
            Gráfica de correlaciones
          </button>
        </div>
      </div>
    );
  }

  // ---------- Render (gráfica) ----------
  return (
    <div className="min-h-screen p-10 bg-[radial-gradient(1400px_900px_at_50%_-10%,#1f2937_0%,#0b0f1a_45%,#05070c_85%)] font-sans">
      <div className="max-w-[1280px] mx-auto">
        <header className="mb-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black tracking-[-0.02em] bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(59,130,246,0.25)]">
            Feedforward Canvas — Veolia
          </h1>
          <p className="mt-2 text-slate-300/80 text-sm">
            Centro → Bloques → Casillas. Enlaces curvos muestran correlaciones
            (casilla↔casilla) y conexiones de bloque con sus casillas.
          </p>
        </header>

        <div className="rounded-[28px] overflow-hidden shadow-[0_40px_120px_-20px_rgba(0,0,0,0.55)] ring-1 ring-white/10 backdrop-blur-xl bg-white/5 animate-[fadeIn_500ms_ease]">
          <svg
            id="ff-svg-root"
            viewBox={`0 0 ${size} ${size}`}
            className="w-full h-[900px] block"
            shapeRendering="geometricPrecision"
          >
            <defs>
              <pattern
                id="dotGrid"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="1" cy="1" r="1" fill="#94a3b8" opacity="0.15" />
              </pattern>
              <radialGradient id="core" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#c7d2fe" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.35" />
              </radialGradient>
            </defs>

            <rect
              x="0"
              y="0"
              width={size}
              height={size}
              fill="url(#dotGrid)"
              opacity="0.3"
            />

            {/* Órbitas punteadas */}
            <g pointerEvents="none">
              <circle
                cx={cx}
                cy={cy}
                r={rBlock}
                fill="none"
                stroke="#cbd5e1"
                strokeOpacity="0.55"
                strokeWidth="1.25"
                strokeDasharray="1 9"
                strokeLinecap="round"
              />
              <circle
                cx={cx}
                cy={cy}
                r={rCasilla}
                fill="none"
                stroke="#e2e8f0"
                strokeOpacity="0.55"
                strokeWidth="1.25"
                strokeDasharray="1 9"
                strokeLinecap="round"
              />
            </g>

            {/* Gradientes (enlaces casilla↔casilla) */}
            <defs>
              {cross.map(([a, b], i) => {
                const ca = casillaPos[a];
                const cb = casillaPos[b];
                const gradId = `lg-${i}`;
                return (
                  <linearGradient
                    key={gradId}
                    id={gradId}
                    gradientUnits="userSpaceOnUse"
                    x1={ca.x}
                    y1={ca.y}
                    x2={cb.x}
                    y2={cb.y}
                  >
                    <stop offset="0%" stopColor={ca.color} stopOpacity="0.95" />
                    <stop
                      offset="100%"
                      stopColor={cb.color}
                      stopOpacity="0.95"
                    />
                  </linearGradient>
                );
              })}
            </defs>

            {/* Enlaces curvos (casilla↔casilla) — ocultos cuando hay bloque activo */}
            {!activeBlockId &&
              cross.map(([a, b], i) => {
                const pa = casillaPos[a];
                const pb = casillaPos[b];
                const d = curvePath(pa.x, pa.y, pb.x, pb.y);
                const active = isLinkActive(a, b);
                return (
                  <g
                    key={`link-${i}`}
                    style={{
                      opacity: active ? 0.92 : 0.08,
                      transition: "opacity 200ms ease",
                    }}
                    pointerEvents="none"
                  >
                    <path
                      d={d}
                      stroke={`url(#lg-${i})`}
                      fill="none"
                      pathLength={1}
                      style={{
                        strokeWidth: active ? 3.6 : 2.2,
                        strokeOpacity: 0.8,
                        mixBlendMode: "screen",
                        strokeDasharray: 1,
                        strokeDashoffset: 1,
                        transition: "stroke-width 200ms ease",
                      }}
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from={1}
                        to={0}
                        dur="1.1s"
                        fill="freeze"
                      />
                    </path>
                    <path
                      d={d}
                      stroke={`url(#lg-${i})`}
                      strokeWidth={8}
                      strokeOpacity={active ? 0.1 : 0.02}
                      fill="none"
                    />
                  </g>
                );
              })}

            {/* Gradientes dinámicos para enlaces BLOQUE→CASILLAS (solo si hay bloque activo) */}
            {activeBlockId && (
              <defs>
                {casillasByBlock[activeBlockId].map((cid) => (
                  <linearGradient
                    key={`bg-${activeBlockId}-${cid}`}
                    id={`bg-${activeBlockId}-${cid}`}
                    gradientUnits="userSpaceOnUse"
                    x1={blockPos[activeBlockId].x}
                    y1={blockPos[activeBlockId].y}
                    x2={casillaPos[cid].x}
                    y2={casillaPos[cid].y}
                  >
                    <stop
                      offset="0%"
                      stopColor={
                        blocks.find((b) => b.id === activeBlockId)!.color
                      }
                    />
                    <stop offset="100%" stopColor={casillaPos[cid].color} />
                  </linearGradient>
                ))}
              </defs>
            )}

            {/* Enlaces curvos BLOQUE→CASILLAS cuando el bloque está activo */}
            {activeBlockId &&
              casillasByBlock[activeBlockId].map((cid, i) => {
                const pb = blockPos[activeBlockId];
                const pc = casillaPos[cid];
                const d = curvePath(pb.x, pb.y, pc.x, pc.y);
                return (
                  <g
                    key={`bcl-${i}`}
                    style={{ opacity: 0.96 }}
                    pointerEvents="none"
                  >
                    <path
                      d={d}
                      stroke={`url(#bg-${activeBlockId}-${cid})`}
                      strokeWidth={3.2}
                      strokeOpacity={0.9}
                      fill="none"
                    />
                    <path
                      d={d}
                      stroke={`url(#bg-${activeBlockId}-${cid})`}
                      strokeWidth={8}
                      strokeOpacity={0.08}
                      fill="none"
                    />
                  </g>
                );
              })}

            {/* Núcleo (con animación "breathing" y ripple) */}
            <g pointerEvents="none">
              {/* halo/ripple 1 */}
              <circle
                cx={cx}
                cy={cy}
                r={rCenter + 12}
                fill="none"
                stroke="#93c5fd"
                strokeWidth={2}
                opacity={0.3}
              >
                <animate
                  attributeName="r"
                  values={`${rCenter + 12};${rCenter + 44}`}
                  dur="2.6s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.35;0"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
              </circle>
              {/* halo/ripple 2 (desfase) */}
              <circle
                cx={cx}
                cy={cy}
                r={rCenter + 12}
                fill="none"
                stroke="#c7d2fe"
                strokeWidth={1.5}
                opacity={0.25}
              >
                <animate
                  attributeName="r"
                  values={`${rCenter + 12};${rCenter + 44}`}
                  dur="2.6s"
                  begin="1.3s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.3;0"
                  dur="2.6s"
                  begin="1.3s"
                  repeatCount="indefinite"
                />
              </circle>

              {/* círculo central vivo */}
              <circle
                cx={cx}
                cy={cy}
                r={rCenter}
                fill="url(#core)"
                stroke="#e2e8f0"
                strokeOpacity={0.55}
                strokeWidth={1.5}
              >
                <animate
                  attributeName="r"
                  values={`${rCenter};${rCenter + 7};${rCenter}`}
                  dur="3.4s"
                  repeatCount="indefinite"
                />
              </circle>
              <text
                x={cx}
                y={cy - 4}
                textAnchor="middle"
                className="fill-slate-900 font-semibold"
              >
                Feedforward
              </text>
              <text
                x={cx}
                y={cy + 16}
                textAnchor="middle"
                className="fill-slate-700 text-[12px]"
              >
                Canvas
              </text>
            </g>

            {/* Bloques (hover/click) */}
            {blocks.map((b) => (
              <g
                key={`b-${b.id}`}
                onMouseEnter={() => setEnter(b.id)}
                onMouseLeave={setLeave}
                onClick={() => setEnter(b.id)}
                style={nodeStyle("block")}
              >
                <circle
                  cx={blockPos[b.id].x}
                  cy={blockPos[b.id].y}
                  r={24}
                  fill={b.color}
                  opacity={
                    activeBlockId && activeBlockId !== b.id ? 0.15 : 0.12
                  }
                />
                <circle
                  cx={blockPos[b.id].x}
                  cy={blockPos[b.id].y}
                  r={16}
                  fill={b.color}
                  stroke="#ffffff"
                  strokeWidth={3}
                />
                <text
                  x={blockPos[b.id].x}
                  y={blockPos[b.id].y - 26}
                  textAnchor="middle"
                  className="fill-white text-[12px] font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                >
                  {b.label}
                </text>
              </g>
            ))}

            {/* Casillas */}
            {casillas.map((c) => {
              const state = getCasillaState(c.id);
              const isActive =
                state === "self" ||
                state === "neighbor" ||
                state === "blockMatch";

              let strokePaint: string = casillaPos[c.id].color;
              if (activeCasillaId) {
                if (state === "self") strokePaint = `url(#cg-self)`;
                else if (state === "neighbor") strokePaint = `url(#cg-${c.id})`;
              }

              const showHalo = !isActive;
              const showPillRect = !isActive;
              const pillOpacity =
                state === "normal" ? 0.78 : state === "dim" ? 0.65 : 0.0;

              const hbW = 220,
                hbH = 110;

              return (
                <g
                  key={`c-${c.id}`}
                  onMouseEnter={() => setEnter(c.id)}
                  onMouseLeave={setLeave}
                  style={nodeStyle(state)}
                >
                  <rect
                    x={casillaPos[c.id].x - hbW / 2}
                    y={casillaPos[c.id].y - hbH / 2}
                    width={hbW}
                    height={hbH}
                    fill="rgba(255,255,255,0.0001)"
                    stroke="none"
                    pointerEvents="all"
                  />

                  {showHalo && (
                    <circle
                      cx={casillaPos[c.id].x}
                      cy={casillaPos[c.id].y}
                      r={16}
                      fill={casillaPos[c.id].color}
                      opacity={0.12}
                    />
                  )}

                  {/* círculo principal siempre visible */}
                  <circle
                    cx={casillaPos[c.id].x}
                    cy={casillaPos[c.id].y}
                    r={10}
                    fill="#0e1625"
                    stroke={strokePaint}
                    strokeOpacity={1}
                    strokeWidth={3}
                  />

                  {/* título */}
                  <g
                    pointerEvents="none"
                    transform={`translate(${casillaPos[c.id].x}, ${
                      casillaPos[c.id].y - 22
                    })`}
                  >
                    {showPillRect && (
                      <rect
                        x={-88}
                        y={-16}
                        rx={10}
                        ry={10}
                        width={176}
                        height={24}
                        fill="#0f172a"
                        opacity={pillOpacity}
                      />
                    )}
                    <text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      style={{
                        fontSize: isActive ? "12px" : "11px",
                        fill: "#ffffff",
                        paintOrder: "stroke",
                        stroke: "rgba(0,0,0,0.55)",
                        strokeWidth: 2,
                      }}
                    >
                      {c.title}
                    </text>
                  </g>

                  {/* tooltips: casilla/vecina activa o bloque activo */}
                  {((activeCasillaId &&
                    (c.id === activeCasillaId ||
                      adjacency[activeCasillaId].has(c.id))) ||
                    (activeBlockId &&
                      casillaToBlock[c.id] === activeBlockId)) && (
                    <g
                      pointerEvents="none"
                      transform={`translate(${casillaPos[c.id].x}, ${
                        casillaPos[c.id].y + 28
                      })`}
                    >
                      <rect
                        x={-110}
                        y={-14}
                        rx={8}
                        ry={8}
                        width={220}
                        height={26}
                        fill="#111827"
                        opacity={0.9}
                      />
                      <text
                        x={0}
                        y={0}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-white"
                        style={{ fontSize: "11px" }}
                      >
                        {tips[c.id]}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Gradientes dinámicos para casillas activas/vecinas (deben ir tras usar casillaPos) */}
            {activeCasillaId && (
              <defs>
                <linearGradient
                  id="cg-self"
                  gradientUnits="userSpaceOnUse"
                  x1={cx}
                  y1={cy}
                  x2={casillaPos[activeCasillaId].x}
                  y2={casillaPos[activeCasillaId].y}
                >
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop
                    offset="100%"
                    stopColor={casillaPos[activeCasillaId].color}
                    stopOpacity="1"
                  />
                </linearGradient>
                {Array.from(adjacency[activeCasillaId]).map((nc) => (
                  <linearGradient
                    key={`cg-${nc}`}
                    id={`cg-${nc}`}
                    gradientUnits="userSpaceOnUse"
                    x1={casillaPos[activeCasillaId].x}
                    y1={casillaPos[activeCasillaId].y}
                    x2={casillaPos[nc].x}
                    y2={casillaPos[nc].y}
                  >
                    <stop
                      offset="0%"
                      stopColor={casillaPos[activeCasillaId].color}
                    />
                    <stop offset="100%" stopColor={casillaPos[nc].color} />
                  </linearGradient>
                ))}
              </defs>
            )}

            {/* Claim */}
            <text
              x={cx}
              y={60}
              textAnchor="middle"
              className="fill-slate-200/70 text-[12px] tracking-wide"
            >
              Explorando las conexiones que revelan lo que realmente importa
            </text>
          </svg>
        </div>

        {/* Leyenda minimalista */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-slate-300/90 text-[12px]">
          {blocks.map((b) => (
            <span key={b.id} className="inline-flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: b.color }}
              />{" "}
              {b.label}
            </span>
          ))}
          <span className="opacity-70">
            Órbitas punteadas = anillos (Bloques interior, Casillas exterior).
            Enlaces curvos con gradiente = correlaciones. En modo bloque activo
            se muestran solo conexiones de ese bloque a sus casillas.
          </span>
        </div>
      </div>
    </div>
  );
}
