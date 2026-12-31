import { useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  buildDistrictMixData,
  buildHourlyCoverageProfile,
  FACILITY_COLORS,
} from '../data/urbanModel';
import { NeighborhoodMetrics } from '../types/planning';

interface CommonChartProps {
  metrics: NeighborhoodMetrics[];
  isDark: boolean;
  onSelectWard?: (id: string) => void;
}

const STATUS_HEX: Record<string, string> = {
  Equitable: '#15803D',
  Moderate: '#D97706',
  Underserved: '#DC2626',
};

const TOOLTIP_STYLE_CLASS =
  'bg-surface border border-line rounded-lg shadow-md px-3.5 py-2.5 text-xs text-ink min-w-[180px]';

/* 1. Neighborhood Green Access Score: Baseline vs Proposed */
export function AccessComparisonChart({
  metrics,
  threshold,
  isDark,
  onSelectWard,
}: CommonChartProps & { threshold: number }) {
  const data = [...metrics]
    .sort((a, b) => a.baselineScore - b.baselineScore)
    .map((m) => ({
      id: m.base.id,
      name: m.base.name.replace('District', 'Dist.').replace('Terrace', 'Terr.').replace('Heights', 'Hts.').replace('Crossing', 'Cross.'),
      fullName: m.base.name,
      district: m.base.district,
      baseline: m.baselineScore,
      proposed: m.projectedScore,
      gain: m.scoreDelta,
      status: m.projectedStatus,
    }));

  const brandColor = isDark ? '#2BB686' : '#0D6B4F';
  const baseColor = isDark ? '#465852' : '#B8C4BF';
  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';

  return (
    <div className="bg-surface border border-line rounded-xl p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Neighborhood Green Space Access
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Baseline vs proposed access score (0–100) sorted lowest to highest
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-ink-muted shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: baseColor }} />
            Baseline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: brandColor }} />
            Proposed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-amber-600 dark:bg-amber-400" />
            Target ({threshold})
          </span>
        </div>
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 8, left: -16, bottom: 52 }}
            barGap={2}
            barCategoryGap="24%"
          >
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              interval={0}
              angle={-38}
              textAnchor="end"
              height={60}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(13,25,21,0.04)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className={TOOLTIP_STYLE_CLASS}>
                    <div className="font-semibold text-ink">{d.fullName}</div>
                    <div className="text-[11px] text-ink-muted mb-2">
                      {d.district} · {d.status}
                    </div>
                    <div className="space-y-1 font-mono tabular-nums">
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Baseline</span>
                        <span>{d.baseline.toFixed(1)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Proposed</span>
                        <span className="font-semibold text-brand-ink">{d.proposed.toFixed(1)}</span>
                      </div>
                      {d.gain !== 0 && (
                        <div className="flex justify-between gap-4 pt-1 border-t border-line">
                          <span className="text-ink-muted">Net Change</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {d.gain > 0 ? `+${d.gain.toFixed(1)}` : d.gain.toFixed(1)} pts
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
            />
            <ReferenceLine
              y={threshold}
              stroke={isDark ? '#F59E0B' : '#B45309'}
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <Bar
              dataKey="baseline"
              fill={baseColor}
              radius={[3, 3, 0, 0]}
              maxBarSize={16}
              onClick={(entry) => {
                const id = (entry as { payload?: { id?: string } })?.payload?.id;
                if (onSelectWard && id) onSelectWard(id);
              }}
              className={onSelectWard ? 'cursor-pointer' : ''}
            />
            <Bar
              dataKey="proposed"
              fill={brandColor}
              radius={[3, 3, 0, 0]}
              maxBarSize={16}
              onClick={(entry) => {
                const id = (entry as { payload?: { id?: string } })?.payload?.id;
                if (onSelectWard && id) onSelectWard(id);
              }}
              className={onSelectWard ? 'cursor-pointer' : ''}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* 2. Capacity vs Demand Scatter / Bubble Plot */
export function CapacityDemandScatter({
  metrics,
  isDark,
  onSelectWard,
}: CommonChartProps) {
  const data = metrics.map((m) => ({
    id: m.base.id,
    name: m.base.name,
    district: m.base.district,
    demand: m.base.dailyDemand,
    capacity: m.projectedCapacity,
    baselineCapacity: m.baselineCapacity,
    population: m.base.population,
    utilization: m.projectedUtilization,
    status: m.projectedStatus,
  }));

  const maxVal = Math.max(
    16000,
    ...data.map((d) => Math.max(d.demand, d.capacity))
  );
  const roundedMax = Math.ceil(maxVal / 2000) * 2000;
  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';

  return (
    <div className="bg-surface border border-line rounded-xl p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Capacity vs Community Demand
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Points below the parity line face daily overcrowding · Bubble size = population
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            Equitable
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
            Moderate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
            Underserved
          </span>
        </div>
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 18, left: -4, bottom: 20 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="demand"
              name="Daily Demand"
              domain={[0, roundedMax]}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              label={{
                value: 'Daily Demand (visits & drop-offs)',
                position: 'insideBottom',
                offset: -12,
                fill: axisColor,
                fontSize: 11,
              }}
            />
            <YAxis
              type="number"
              dataKey="capacity"
              name="Projected Capacity"
              domain={[0, roundedMax]}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
              label={{
                value: 'Capacity',
                angle: -90,
                position: 'insideLeft',
                offset: 12,
                fill: axisColor,
                fontSize: 11,
              }}
            />
            <ZAxis type="number" dataKey="population" range={[110, 560]} />
            <ReferenceLine
              segment={[
                { x: 0, y: 0 },
                { x: roundedMax, y: roundedMax },
              ]}
              stroke={isDark ? '#5A6E67' : '#8A9993'}
              strokeDasharray="5 5"
              strokeWidth={1.5}
              label={{
                value: '1:1 Parity',
                position: 'insideTopRight',
                fill: axisColor,
                fontSize: 10,
              }}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: axisColor }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                const surplus = d.capacity - d.demand;
                return (
                  <div className={TOOLTIP_STYLE_CLASS}>
                    <div className="font-semibold text-ink">{d.name}</div>
                    <div className="text-[11px] text-ink-muted mb-2">
                      {d.district} · {(d.population / 1000).toFixed(1)}k pop · {d.status}
                    </div>
                    <div className="space-y-1 font-mono tabular-nums">
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Demand</span>
                        <span>{d.demand.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Capacity</span>
                        <span className="font-semibold">{d.capacity.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Load Ratio</span>
                        <span>{Math.round(d.utilization)}%</span>
                      </div>
                      <div className="flex justify-between gap-4 pt-1 border-t border-line">
                        <span className="text-ink-muted">Balance</span>
                        <span
                          className={
                            surplus >= 0
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : 'text-rose-700 dark:text-rose-400 font-semibold'
                          }
                        >
                          {surplus >= 0 ? `+${surplus.toLocaleString()}` : surplus.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              data={data}
              onClick={(entry) => {
                const id = (entry as { payload?: { id?: string } })?.payload?.id;
                if (onSelectWard && id) onSelectWard(id);
              }}
              className={onSelectWard ? 'cursor-pointer' : ''}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={STATUS_HEX[entry.status]}
                  fillOpacity={0.78}
                  stroke={isDark ? '#0A110E' : '#FFFFFF'}
                  strokeWidth={1.5}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* 3. Facility Mix Breakdown (Stacked District Bar / City Composition Donut) */
export function FacilityMixChart({ metrics, isDark }: CommonChartProps) {
  const [mode, setMode] = useState<'district' | 'share'>('district');
  const districtData = buildDistrictMixData(metrics);

  const totals = [
    {
      name: 'Parks',
      value: metrics.reduce((s, n) => s + n.projectedParkCap, 0),
      count: metrics.reduce((s, n) => s + n.base.parks, 0),
      color: FACILITY_COLORS.parks,
    },
    {
      name: 'Shaded Plazas',
      value: metrics.reduce((s, n) => s + n.projectedShadeCap, 0),
      count: metrics.reduce((s, n) => s + n.projectedShadedPlazas, 0),
      color: FACILITY_COLORS.shadedPlazas,
    },
    {
      name: 'Recycling Hubs',
      value: metrics.reduce((s, n) => s + n.projectedDropOffCap, 0),
      count: metrics.reduce((s, n) => s + n.projectedDropOffs, 0),
      color: FACILITY_COLORS.dropOffCenters,
    },
    {
      name: 'Comm. Gardens',
      value: metrics.reduce((s, n) => s + n.projectedGardenCap, 0),
      count: metrics.reduce((s, n) => s + n.base.communityGardens, 0),
      color: FACILITY_COLORS.communityGardens,
    },
  ];
  const grandTotal = Math.max(1, totals.reduce((s, t) => s + t.value, 0));

  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';

  return (
    <div className="bg-surface border border-line rounded-xl p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Green Facility Mix
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Daily capacity contribution across infrastructure categories
          </p>
        </div>
        <div className="flex items-center gap-0.5 p-0.5 bg-surface-subtle rounded-md shrink-0">
          <button
            type="button"
            onClick={() => setMode('district')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'district'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            By District
          </button>
          <button
            type="button"
            onClick={() => setMode('share')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'share'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Share
          </button>
        </div>
      </div>

      {mode === 'district' ? (
        <>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={districtData}
                margin={{ top: 8, right: 8, left: -12, bottom: 4 }}
                barCategoryGap="28%"
              >
                <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 3" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(13,25,21,0.04)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    const total =
                      row.parks +
                      row.shadedPlazas +
                      row.dropOffCenters +
                      row.communityGardens;
                    return (
                      <div className={TOOLTIP_STYLE_CLASS}>
                        <div className="font-semibold text-ink mb-2">
                          {row.district}
                        </div>
                        <div className="space-y-1 font-mono tabular-nums">
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-muted">Parks</span>
                            <span>{row.parks.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-muted">Shaded Plazas</span>
                            <span>{row.shadedPlazas.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-muted">Recycling Hubs</span>
                            <span>{row.dropOffCenters.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-muted">Comm. Gardens</span>
                            <span>{row.communityGardens.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between gap-4 pt-1 border-t border-line font-semibold">
                            <span>Total</span>
                            <span>{total.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="parks" stackId="a" fill={FACILITY_COLORS.parks} />
                <Bar dataKey="shadedPlazas" stackId="a" fill={FACILITY_COLORS.shadedPlazas} />
                <Bar dataKey="dropOffCenters" stackId="a" fill={FACILITY_COLORS.dropOffCenters} />
                <Bar
                  dataKey="communityGardens"
                  stackId="a"
                  fill={FACILITY_COLORS.communityGardens}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 pt-3 border-t border-line text-xs text-ink-muted">
            {totals.map((t) => (
              <span key={t.name} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: t.color }} />
                <span>{t.name}</span>
                <span className="font-mono tabular-nums text-ink-secondary">
                  {Math.round((t.value / grandTotal) * 100)}%
                </span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 min-h-[294px]">
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={totals}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke={isDark ? '#111A17' : '#FFFFFF'}
                  strokeWidth={2}
                >
                  {totals.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className={TOOLTIP_STYLE_CLASS}>
                        <div className="font-semibold text-ink">{item.name}</div>
                        <div className="font-mono tabular-nums mt-1 space-y-0.5">
                          <div>{item.value.toLocaleString()} slots/day</div>
                          <div className="text-ink-muted">
                            {((item.value / grandTotal) * 100).toFixed(1)}% of capacity · {item.count} sites
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {totals.map((t) => (
              <div key={t.name} className="flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-2 text-ink">
                  <span className="w-2.5 h-2.5 rounded-[2px] shrink-0" style={{ backgroundColor: t.color }} />
                  <span className="font-medium">{t.name}</span>
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-ink font-semibold">
                    {((t.value / grandTotal) * 100).toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    {t.count} sites · {(t.value / 1000).toFixed(1)}k
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 4. Operating Hours & Extended Coverage Profile (Weekend & Evening) */
export function OperatingHoursChart({
  metrics,
  extendedHoursBoost,
  isDark,
}: CommonChartProps & { extendedHoursBoost: number }) {
  const data = buildHourlyCoverageProfile(metrics, extendedHoursBoost);
  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';
  const demandColor = isDark ? '#C98A2B' : '#B47616';
  const baseColor = isDark ? '#5C6F68' : '#8A9993';
  const projColor = isDark ? '#2BB686' : '#0D6B4F';

  return (
    <div className="bg-surface border border-line rounded-xl p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Weekend &amp; Evening Hours Coverage
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Share of facilities open by hour (06:00–22:00) versus community demand wave
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed" style={{ borderColor: baseColor }} />
            Baseline %
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5" style={{ backgroundColor: projColor }} />
            Proposed %
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[2px] opacity-50" style={{ backgroundColor: demandColor }} />
            Demand
          </span>
        </div>
      </div>

      <div className="h-[294px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 4 }}>
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 3" />
            <XAxis
              dataKey="hour"
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              interval={1}
            />
            <YAxis
              yAxisId="pct"
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="demand"
              orientation="right"
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
              axisLine={false}
              tickLine={false}
              hide
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className={TOOLTIP_STYLE_CLASS}>
                    <div className="font-semibold text-ink font-mono mb-2">{label}</div>
                    <div className="space-y-1 font-mono tabular-nums">
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Baseline Open</span>
                        <span>{d.baselineOpenPct}%</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-ink-muted">Proposed Open</span>
                        <span className="font-semibold text-brand-ink">{d.projectedOpenPct}%</span>
                      </div>
                      <div className="flex justify-between gap-4 pt-1 border-t border-line">
                        <span className="text-ink-muted">Hourly Demand</span>
                        <span>{d.demand.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              yAxisId="demand"
              type="monotone"
              dataKey="demand"
              fill={demandColor}
              fillOpacity={isDark ? 0.14 : 0.12}
              stroke={demandColor}
              strokeOpacity={0.55}
              strokeWidth={1.2}
            />
            <Line
              yAxisId="pct"
              type="monotone"
              dataKey="baselineOpenPct"
              stroke={baseColor}
              strokeDasharray="4 4"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="pct"
              type="monotone"
              dataKey="projectedOpenPct"
              stroke={projColor}
              strokeWidth={2.5}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* 5. Equity Gap Priority Ranking */
export function EquityGapChart({
  metrics,
  threshold,
  isDark,
  onSelectWard,
}: CommonChartProps & { threshold: number }) {
  const data = [...metrics]
    .sort((a, b) => b.equityGap - a.equityGap)
    .slice(0, 10)
    .map((m) => ({
      id: m.base.id,
      name: m.base.name,
      gap: m.equityGap,
      score: m.projectedScore,
      status: m.projectedStatus,
      addedDropOffs: m.addedDropOffs,
    }));

  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';

  return (
    <div className="bg-surface border border-line rounded-xl p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink">
            Remaining Equity Gap Priority
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Points below target threshold ({threshold}) across highest-need neighborhoods
          </p>
        </div>
      </div>

      {data.every((d) => d.gap === 0) ? (
        <div className="flex-1 min-h-[260px] flex flex-col items-center justify-center text-center px-6 py-8 bg-canvas/50 rounded-lg">
          <div className="text-sm font-semibold text-brand-ink">
            All visible neighborhoods meet the {threshold}-point target
          </div>
          <p className="text-xs text-ink-muted mt-1 max-w-xs">
            Raise the Equity Target Score slider or reduce capital inputs to test tighter benchmarks.
          </p>
        </div>
      ) : (
        <div className="h-[294px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 16, bottom: 4 }}
            >
              <CartesianGrid horizontal={false} stroke={gridColor} strokeDasharray="3 3" />
              <XAxis
                type="number"
                tick={{ fill: axisColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={118}
                tick={{ fill: axisColor, fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(13,25,21,0.04)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className={TOOLTIP_STYLE_CLASS}>
                      <div className="font-semibold text-ink">{d.name}</div>
                      <div className="space-y-1 font-mono tabular-nums mt-2">
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Score</span>
                          <span>{d.score.toFixed(1)} / 100</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Remaining Gap</span>
                          <span className="font-semibold text-rose-700 dark:text-rose-400">
                            {d.gap > 0 ? `-${d.gap.toFixed(1)} pts` : '0 pts'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Hubs Added</span>
                          <span>+{d.addedDropOffs}</span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="gap"
                radius={[0, 3, 3, 0]}
                barSize={16}
                onClick={(entry) => {
                  const id = (entry as { payload?: { id?: string } })?.payload?.id;
                  if (onSelectWard && id) onSelectWard(id);
                }}
                className={onSelectWard ? 'cursor-pointer' : ''}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={
                      entry.gap === 0
                        ? '#15803D'
                        : entry.gap <= 15
                          ? '#D97706'
                          : '#DC2626'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
