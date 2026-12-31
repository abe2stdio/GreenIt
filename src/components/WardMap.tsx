import { useState } from 'react';
import { MapLayer, NeighborhoodMetrics } from '../types/planning';

interface WardMapProps {
  neighborhoods: NeighborhoodMetrics[];
  allNeighborhoods: NeighborhoodMetrics[];
  selectedDistrict: string;
  selectedWardId: string | null;
  onSelectWard: (id: string) => void;
  layer: MapLayer;
  onLayerChange: (layer: MapLayer) => void;
  threshold: number;
  isDark: boolean;
  compact?: boolean;
}

const LAYER_OPTIONS: { id: MapLayer; label: string }[] = [
  { id: 'access', label: 'Access Score' },
  { id: 'gap', label: 'Equity Gap' },
  { id: 'recycling', label: 'Drop-Off Hubs' },
  { id: 'hours', label: 'Ext. Hours' },
  { id: 'density', label: 'Density' },
];

function getWardFill(
  m: NeighborhoodMetrics,
  layer: MapLayer,
  threshold: number,
  isDark: boolean
): { fill: string; textTone: 'light' | 'dark' } {
  if (layer === 'access') {
    if (m.projectedScore >= threshold + 6) {
      return { fill: isDark ? '#1B6E52' : '#1E7A5A', textTone: 'light' };
    }
    if (m.projectedScore >= threshold) {
      return { fill: isDark ? '#278D69' : '#4EA584', textTone: 'light' };
    }
    if (m.projectedScore >= threshold - 8) {
      return { fill: isDark ? '#9A6F22' : '#E3B866', textTone: isDark ? 'light' : 'dark' };
    }
    if (m.projectedScore >= threshold - 15) {
      return { fill: isDark ? '#A55A22' : '#DC924D', textTone: isDark ? 'light' : 'dark' };
    }
    return { fill: isDark ? '#8F2E2E' : '#C95A52', textTone: 'light' };
  }

  if (layer === 'gap') {
    if (m.equityGap === 0) return { fill: isDark ? '#1E5442' : '#D9EDE5', textTone: isDark ? 'light' : 'dark' };
    if (m.equityGap < 10) return { fill: isDark ? '#8A6B29' : '#F3D8A0', textTone: isDark ? 'light' : 'dark' };
    if (m.equityGap < 20) return { fill: isDark ? '#9F4F24' : '#E7A36B', textTone: isDark ? 'light' : 'dark' };
    return { fill: isDark ? '#8C2929' : '#C95A52', textTone: 'light' };
  }

  if (layer === 'recycling') {
    const per25k = m.projectedDropOffs / Math.max(m.base.population / 25000, 0.5);
    if (per25k >= 1.8) return { fill: isDark ? '#1A5E82' : '#1B6FA0', textTone: 'light' };
    if (per25k >= 1.1) return { fill: isDark ? '#24759F' : '#4E9CC6', textTone: 'light' };
    if (per25k >= 0.6) return { fill: isDark ? '#326378' : '#96C7DE', textTone: isDark ? 'light' : 'dark' };
    return { fill: isDark ? '#783636' : '#E09D97', textTone: isDark ? 'light' : 'dark' };
  }

  if (layer === 'hours') {
    if (m.projectedExtendedShare >= 75) return { fill: isDark ? '#1B6E52' : '#1E7A5A', textTone: 'light' };
    if (m.projectedExtendedShare >= 50) return { fill: isDark ? '#2D7E8A' : '#4FA3AD', textTone: 'light' };
    if (m.projectedExtendedShare >= 25) return { fill: isDark ? '#7B6730' : '#E6CB88', textTone: isDark ? 'light' : 'dark' };
    return { fill: isDark ? '#6E3535' : '#D98E88', textTone: isDark ? 'light' : 'dark' };
  }

  // Density
  if (m.density >= 24000) return { fill: isDark ? '#58376F' : '#6F4A8E', textTone: 'light' };
  if (m.density >= 17000) return { fill: isDark ? '#6D4F85' : '#997AB3', textTone: 'light' };
  if (m.density >= 11000) return { fill: isDark ? '#4F5C6E' : '#C3B6D1', textTone: isDark ? 'light' : 'dark' };
  return { fill: isDark ? '#2C393D' : '#E1DEE8', textTone: isDark ? 'light' : 'dark' };
}

function formatWardMetric(m: NeighborhoodMetrics, layer: MapLayer): string {
  switch (layer) {
    case 'access':
      return `${m.projectedScore.toFixed(1)}`;
    case 'gap':
      return m.equityGap === 0 ? 'On target' : `-${m.equityGap.toFixed(1)}`;
    case 'recycling':
      return `${m.projectedDropOffs} hub${m.projectedDropOffs === 1 ? '' : 's'}`;
    case 'hours':
      return `${Math.round(m.projectedExtendedShare)}%`;
    case 'density':
      return `${(m.density / 1000).toFixed(1)}k/km²`;
  }
}

export function WardMap({
  allNeighborhoods,
  selectedDistrict,
  selectedWardId,
  onSelectWard,
  layer,
  onLayerChange,
  threshold,
  isDark,
  compact = false,
}: WardMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoveredWard = hoveredId
    ? allNeighborhoods.find((n) => n.base.id === hoveredId) ?? null
    : null;

  return (
    <div className="bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
      {/* Header + Layer Switcher */}
      <div className="px-5 py-4 border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Neighborhood Accessibility Atlas
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Schematic ward map · Click any neighborhood to inspect capacity, hours, and gaps
          </p>
        </div>

        <div className="flex items-center gap-0.5 p-1 bg-surface-subtle rounded-lg overflow-x-auto max-w-full">
          {LAYER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onLayerChange(opt.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                layer === opt.id
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative bg-canvas/50 px-3 py-2 sm:px-5 sm:py-4">
        <svg
          viewBox="0 0 960 580"
          className={`w-full h-auto select-none ${compact ? 'max-h-[390px]' : 'max-h-[540px]'}`}
          role="img"
          aria-label="Schematic urban neighborhood map showing green infrastructure accessibility"
        >
          {/* Subtle grid backdrop */}
          <defs>
            <pattern
              id="gis-grid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="var(--chart-grid)"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect x="0" y="0" width="960" height="580" fill="url(#gis-grid)" />

          {/* Winding River Corridor between Row 2 and Row 3 */}
          <path
            d="M 0,322 C 130,308 240,328 360,316 C 500,302 615,326 745,332 C 835,336 905,350 960,362 L 960,384 C 895,370 825,356 735,350 C 605,342 495,324 360,336 C 240,348 125,328 0,342 Z"
            fill="var(--water-fill)"
            stroke="var(--water-stroke)"
            strokeWidth="1.2"
          />
          <text
            x="40"
            y="335"
            fontSize="10"
            fontWeight="500"
            fill="var(--text-muted)"
            letterSpacing="0.12em"
          >
            RIVER CORRIDOR
          </text>

          {/* Harbor Bay on East edge */}
          <path
            d="M 918,16 C 898,90 896,170 906,240 C 916,320 900,415 868,525 C 860,552 848,570 838,580 L 960,580 L 960,0 L 922,0 Z"
            fill="var(--water-fill)"
            stroke="var(--water-stroke)"
            strokeWidth="1.2"
          />
          <text
            x="928"
            y="290"
            fontSize="10"
            fontWeight="500"
            fill="var(--text-muted)"
            letterSpacing="0.14em"
            transform="rotate(90 928 290)"
            textAnchor="middle"
          >
            EAST HARBOR BAY
          </text>

          {/* Ward Polygons */}
          {allNeighborhoods.map((m) => {
            const { fill, textTone } = getWardFill(m, layer, threshold, isDark);
            const inFilter =
              selectedDistrict === 'All' || m.base.district === selectedDistrict;
            const isSelected = selectedWardId === m.base.id;
            const isHovered = hoveredId === m.base.id;
            const [cx, cy] = m.base.center;
            const fillText =
              textTone === 'light'
                ? '#F8FBFA'
                : '#12221D';
            const fillSubtext =
              textTone === 'light'
                ? 'rgba(248, 251, 250, 0.85)'
                : 'rgba(18, 34, 29, 0.78)';

            return (
              <g
                key={m.base.id}
                onClick={() => onSelectWard(m.base.id)}
                onMouseEnter={() => setHoveredId(m.base.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer transition-opacity duration-200"
                style={{ opacity: inFilter ? 1 : 0.28 }}
              >
                <polygon
                  points={m.base.polygon}
                  fill={fill}
                  stroke={
                    isSelected
                      ? 'var(--text-primary)'
                      : isHovered
                        ? 'var(--text-primary)'
                        : 'var(--bg-surface)'
                  }
                  strokeWidth={isSelected ? 3 : isHovered ? 2.2 : 1.5}
                  className="transition-all duration-200"
                />

                {/* Ward Name */}
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill={fillText}
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {m.base.name}
                </text>

                {/* Primary Value */}
                <text
                  x={cx}
                  y={cy + 15}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="500"
                  fill={fillSubtext}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {formatWardMetric(m, layer)}
                  {layer === 'access' && m.scoreDelta > 0
                    ? ` (+${m.scoreDelta.toFixed(0)})`
                    : ''}
                </text>

                {/* Live indicator for newly allocated Drop-Off Hubs */}
                {m.addedDropOffs > 0 && (
                  <g transform={`translate(${cx + 42}, ${cy - 32})`}>
                    <rect
                      x="-18"
                      y="-9.5"
                      width="36"
                      height="19"
                      rx="4"
                      fill="#0D1915"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#FFFFFF"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      +{m.addedDropOffs}H
                    </text>
                  </g>
                )}

                {/* Live indicator for newly allocated Shaded Plazas */}
                {m.addedPlazas > 0 && (
                  <g transform={`translate(${cx - 42}, ${cy - 32})`}>
                    <rect
                      x="-17"
                      y="-9.5"
                      width="34"
                      height="19"
                      rx="4"
                      fill="#0D6B4F"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#FFFFFF"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      +{m.addedPlazas}P
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Subtle District Labels on West Edge */}
          <text x="16" y="114" fontSize="9.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.1em">
            N. HILLS
          </text>
          <text x="16" y="240" fontSize="9.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.1em">
            CENTRAL
          </text>
          <text x="16" y="398" fontSize="9.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.1em">
            RIVER
          </text>
          <text x="16" y="506" fontSize="9.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.1em">
            DOCKS
          </text>

          {/* Minimal Compass */}
          <g transform="translate(892, 46)">
            <line x1="0" y1="14" x2="0" y2="-8" stroke="var(--text-muted)" strokeWidth="1.4" />
            <polygon points="0,-13 -4,-5 4,-5" fill="var(--text-muted)" />
            <text x="0" y="-17" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--text-muted)">
              N
            </text>
          </g>
        </svg>

        {/* Live Hover Readout Strip (clean bottom-aligned overlay inside canvas area) */}
        {hoveredWard && (
          <div className="hidden md:flex items-center justify-between gap-4 absolute bottom-4 left-6 right-6 px-4 py-2.5 bg-surface/95 backdrop-blur-sm border border-line rounded-lg shadow-sm pointer-events-none">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-sm font-semibold text-ink whitespace-nowrap">
                {hoveredWard.base.name}
              </span>
              <span className="text-xs text-ink-muted whitespace-nowrap">
                {hoveredWard.base.district} · {(hoveredWard.base.population / 1000).toFixed(1)}k residents · {hoveredWard.projectedStatus}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums shrink-0">
              <span className="text-ink-secondary">
                Score {hoveredWard.baselineScore.toFixed(1)} → <strong className="text-ink">{hoveredWard.projectedScore.toFixed(1)}</strong>
              </span>
              <span className="text-ink-secondary">
                Load <strong className="text-ink">{Math.round(hoveredWard.projectedUtilization)}%</strong>
              </span>
              <span className="text-ink-secondary">
                Drop-offs <strong className="text-ink">{hoveredWard.projectedDropOffs}</strong>
                {hoveredWard.addedDropOffs > 0 && (
                  <span className="text-emerald-700 dark:text-emerald-400"> (+{hoveredWard.addedDropOffs})</span>
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend Bar */}
      <div className="px-5 py-3 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
        <div className="flex flex-wrap items-center gap-4">
          {layer === 'access' && (
            <>
              <LegendSwatch color={isDark ? '#8F2E2E' : '#C95A52'} label={`Underserved (< ${threshold - 15})`} />
              <LegendSwatch color={isDark ? '#A55A22' : '#DC924D'} label={`Moderate (${threshold - 15}–${threshold - 1})`} />
              <LegendSwatch color={isDark ? '#278D69' : '#4EA584'} label={`Equitable (${threshold}+)`} />
              <LegendSwatch color={isDark ? '#1B6E52' : '#1E7A5A'} label={`Strong (${threshold + 6}+)`} />
            </>
          )}
          {layer === 'gap' && (
            <>
              <LegendSwatch color={isDark ? '#1E5442' : '#D9EDE5'} label="No gap (on target)" />
              <LegendSwatch color={isDark ? '#8A6B29' : '#F3D8A0'} label="Minor (1–9 pts)" />
              <LegendSwatch color={isDark ? '#9F4F24' : '#E7A36B'} label="Notable (10–19 pts)" />
              <LegendSwatch color={isDark ? '#8C2929' : '#C95A52'} label="Severe (20+ pts)" />
            </>
          )}
          {layer === 'recycling' && (
            <>
              <LegendSwatch color={isDark ? '#783636' : '#E09D97'} label="Scarce (< 0.6/25k)" />
              <LegendSwatch color={isDark ? '#326378' : '#96C7DE'} label="Low (0.6–1.0)" />
              <LegendSwatch color={isDark ? '#24759F' : '#4E9CC6'} label="Good (1.1–1.7)" />
              <LegendSwatch color={isDark ? '#1A5E82' : '#1B6FA0'} label="High (1.8+/25k)" />
            </>
          )}
          {layer === 'hours' && (
            <>
              <LegendSwatch color={isDark ? '#6E3535' : '#D98E88'} label="< 25% extended" />
              <LegendSwatch color={isDark ? '#7B6730' : '#E6CB88'} label="25–49%" />
              <LegendSwatch color={isDark ? '#2D7E8A' : '#4FA3AD'} label="50–74%" />
              <LegendSwatch color={isDark ? '#1B6E52' : '#1E7A5A'} label="75%+ extended" />
            </>
          )}
          {layer === 'density' && (
            <>
              <LegendSwatch color={isDark ? '#2C393D' : '#E1DEE8'} label="< 11k/km²" />
              <LegendSwatch color={isDark ? '#4F5C6E' : '#C3B6D1'} label="11–17k/km²" />
              <LegendSwatch color={isDark ? '#6D4F85' : '#997AB3'} label="17–24k/km²" />
              <LegendSwatch color={isDark ? '#58376F' : '#6F4A8E'} label="24k+/km²" />
            </>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
          <span>+H = Added drop-off hub</span>
          <span>·</span>
          <span>+P = Added shaded plaza</span>
        </div>
      </div>
    </div>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span
        className="w-2.5 h-2.5 rounded-[2px] inline-block shrink-0"
        style={{ backgroundColor: color }}
      />
      <span>{label}</span>
    </span>
  );
}
