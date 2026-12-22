import { useState } from 'react';
import { ProjectDeviceId } from '../data/portfolioData';

export function ProjectVisual({ id }: { id: ProjectDeviceId }) {
  if (id === 'soja') return <SojaVisual />;
  if (id === 'house-prices') return <HousePricesVisual />;
  return <TentacleVisual />;
}

/**
 * 01 — Machine Learning Soja: High-contrast SVG probabilistic time-series forecast (D+1..D+4)
 */
function SojaVisual() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between border border-white/20 bg-[#09090C] p-5 md:p-7 overflow-hidden">
      {/* Top telemetry bar */}
      <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[10px] tracking-[0.18em] text-white/60">
        <span>PIPELINE // CBOT ZS=F · BRL=X · OPEN-METEO</span>
        <span className="flex items-center gap-2 text-white">
          <span className="h-1.5 w-1.5 bg-white hud-pulse" />
          XGBOOST ×4
        </span>
      </div>

      {/* Interactive crisp SVG Forecast Chart */}
      <div className="relative my-4 flex-1 min-h-[210px] flex items-center">
        <svg viewBox="0 0 640 280" className="h-full w-full" fill="none">
          {/* Background grid */}
          {[40, 100, 160, 220].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="640"
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          ))}
          {[120, 240, 360, 480].map((x) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="260"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}

          {/* Split line between historical & forecast */}
          <line
            x1="390"
            y1="12"
            x2="390"
            y2="255"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1"
            strokeDasharray="5 5"
          />
          <text x="275" y="26" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="JetBrains Mono">
            HISTÓRICO CEPEA
          </text>
          <text x="404" y="26" fill="#FFFFFF" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">
            PREVISÃO D+1 → D+4
          </text>

          {/* P10 - P90 Confidence Band */}
          <polygon
            points="390,126 450,96 510,72 570,54 622,32 622,124 570,132 510,134 450,132"
            fill="rgba(255,255,255,0.14)"
          />
          <polyline
            points="390,126 450,96 510,72 570,54 622,32"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polyline
            points="390,126 450,132 510,134 570,132 622,124"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Historical Curve */}
          <polyline
            points="18,224 62,210 106,216 150,192 194,176 238,186 282,162 326,144 358,150 390,126"
            stroke="rgba(255,255,255,0.58)"
            strokeWidth="2.2"
          />

          {/* Forecast Curve (Crisp White) */}
          <polyline
            points="390,126 450,114 510,102 570,92 622,76"
            stroke="#FFFFFF"
            strokeWidth="3.2"
          />

          {/* Forecast Horizon Nodes */}
          {[
            { x: 450, y: 114, label: 'D+1' },
            { x: 510, y: 102, label: 'D+2' },
            { x: 570, y: 92, label: 'D+3' },
            { x: 622, y: 76, label: 'D+4' },
          ].map((pt) => (
            <g key={pt.label}>
              <rect x={pt.x - 4.5} y={pt.y - 4.5} width="9" height="9" fill="#09090C" stroke="#FFFFFF" strokeWidth="2" />
              <text x={pt.x - 10} y="272" fill="#FFFFFF" fontSize="10" fontFamily="JetBrains Mono">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom pipeline status strip */}
      <div className="grid grid-cols-3 border-t border-white/15 pt-3 font-mono text-[10px] tracking-[0.14em]">
        <div>
          <span className="text-white/45 block">FEATURES</span>
          <span className="text-white font-semibold">72 VARIÁVEIS</span>
        </div>
        <div>
          <span className="text-white/45 block">CONFIANÇA</span>
          <span className="text-white font-semibold">90% (P10–P90)</span>
        </div>
        <div className="text-right">
          <span className="text-white/45 block">VALIDAÇÃO</span>
          <span className="text-white font-semibold">TESTE CEGO OK</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 02 — House Prices ML (#58 Kaggle Global): Brutalist Leaderboard + Ensemble Breakdown
 */
function HousePricesVisual() {
  const models = [
    { name: 'XGBOOST', pct: 25 },
    { name: 'HUBER GBR', pct: 25 },
    { name: 'LASSO', pct: 20 },
    { name: 'ELASTICNET', pct: 15 },
    { name: 'RIDGE', pct: 15 },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between border border-white/20 bg-[#09090C] p-5 md:p-7 overflow-hidden">
      <div className="flex items-start justify-between border-b border-white/15 pb-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.2em] text-white/50">
            KAGGLE LEADERBOARD · 1ª SUBMISSÃO
          </div>
          <div className="mt-1 font-[family-name:var(--font-display)] text-6xl md:text-7xl font-bold leading-none tracking-tighter text-white">
            #58
          </div>
        </div>
        <div className="border border-white bg-white px-3 py-2 text-right text-black">
          <div className="font-mono text-[9px] tracking-[0.16em] opacity-65">CV 5-FOLD RMSLE</div>
          <div className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight">
            0.1096
          </div>
        </div>
      </div>

      {/* Ensemble committee bars */}
      <div className="my-4 space-y-2.5">
        <div className="flex justify-between font-mono text-[10px] tracking-[0.16em] text-white/50">
          <span>COMITÊ DE ELITE (5 MODELOS)</span>
          <span>FASE 1: 0.1292 → FASE 2: 0.1096</span>
        </div>
        {models.map((m) => (
          <div key={m.name} className="flex items-center gap-3 font-mono text-[11px]">
            <span className="w-24 text-white/75">{m.name}</span>
            <div className="h-3.5 flex-1 border border-white/15 bg-white/[0.03]">
              <div
                className="h-full bg-white transition-all duration-500"
                style={{ width: `${m.pct * 3.4}%` }}
              />
            </div>
            <span className="w-9 text-right text-white font-semibold">{m.pct}%</span>
          </div>
        ))}
      </div>

      {/* Case Study Anomaly Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-white/25 bg-white/[0.04] px-4 py-3 font-mono text-[10px] tracking-[0.14em]">
        <span className="text-white/60">ESTUDO ANOMALIA · MANSÃO ID 2550</span>
        <span className="font-semibold text-white">US$ 368K → US$ 752K (+US$ 384K)</span>
      </div>
    </div>
  );
}

/**
 * 03 — Tentacle (Dynamic Island): Live Interactive Dynamic Island Simulation right inside the slide!
 */
function TentacleVisual() {
  const [expanded, setExpanded] = useState(true);

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between border border-white/20 bg-[#09090C] p-5 md:p-7 overflow-hidden"
      onMouseEnter={() => setExpanded(true)}
      onClick={(e) => {
        e.stopPropagation();
        setExpanded((v) => !v);
      }}
    >
      {/* Simulated macOS / Windows top bar */}
      <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[10px] tracking-[0.18em] text-white/55">
        <span>TENTACLE // DYNAMIC ISLAND DEMO</span>
        <button
          type="button"
          className="border border-white/25 px-2 py-0.5 text-[9px] text-white hover:bg-white hover:text-black transition-colors"
        >
          {expanded ? 'RECOLHER ILHA' : 'EXPANDIR ILHA'}
        </button>
      </div>

      {/* Interactive Dynamic Island Stage */}
      <div className="my-4 flex flex-1 flex-col items-center justify-center border border-white/10 bg-[#050507] p-6 relative min-h-[210px]">
        {/* Top Dynamic Island Pill/Box (0px brutalist aesthetic) */}
        <div
          className={`border border-white bg-black transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden ${
            expanded ? 'w-full max-w-[390px] p-4' : 'w-[220px] px-4 py-2.5'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Minimalist Geometric Octopus SVG */}
              <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0 text-white" fill="none">
                <circle cx="18" cy="14" r="8.5" fill="currentColor" />
                <rect x="14" y="12" width="2.5" height="2.5" fill="#000" />
                <rect x="19.5" y="12" width="2.5" height="2.5" fill="#000" />
                <path
                  d="M11 21L9 29M15 22L14 30M18 22.5V31M21 22L22 30M25 21L27 29"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
              <div>
                <div className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.14em] text-white">
                  TENTACLE AGY
                </div>
                <div className="font-mono text-[9px] tracking-[0.14em] text-white/55">
                  {expanded ? 'PROCESSANDO AGENTE EM TEMPO REAL' : 'ONLINE · 60FPS'}
                </div>
              </div>
            </div>
            <span className="h-2 w-2 bg-white hud-pulse" />
          </div>

          {/* Expanded quick command bar */}
          <div
            className={`transition-all duration-300 ${
              expanded ? 'mt-4 max-h-24 opacity-100' : 'mt-0 max-h-0 opacity-0'
            }`}
          >
            <div className="border border-white/25 bg-white/[0.04] px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-white/85">
              &gt; enviar tarefa rápida sem sair da tela atual_
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-white/50">
              <span>RUST WIN32 + APPLE SILICON</span>
              <span className="text-white">v0.1.1 READY</span>
            </div>
          </div>
        </div>

        <div className="mt-5 font-mono text-[9px] tracking-[0.2em] text-white/40">
          CLIQUE NA ILHA PARA TESTAR A TRANSIÇÃO
        </div>
      </div>

      {/* Bottom platform strip */}
      <div className="grid grid-cols-3 border-t border-white/15 pt-3 font-mono text-[10px] tracking-[0.14em]">
        <div>
          <span className="text-white/45 block">CORE</span>
          <span className="text-white font-semibold">TAURI v2 + RUST</span>
        </div>
        <div>
          <span className="text-white/45 block">UI</span>
          <span className="text-white font-semibold">REACT 19 · 60FPS</span>
        </div>
        <div className="text-right">
          <span className="text-white/45 block">BINÁRIOS</span>
          <span className="text-white font-semibold">.EXE &amp; .DMG</span>
        </div>
      </div>
    </div>
  );
}
