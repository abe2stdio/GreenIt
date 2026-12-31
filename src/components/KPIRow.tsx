import { SummaryKPIs } from '../types/planning';

interface KPIRowProps {
  summary: SummaryKPIs;
  threshold: number;
  hasChanges: boolean;
}

function fmtNum(n: number): string {
  return n.toLocaleString('en-US');
}

export function KPIRow({ summary, threshold, hasChanges }: KPIRowProps) {
  const underservedDelta =
    summary.projectedUnderservedCount - summary.baselineUnderservedCount;
  const capacityDeltaAbs = summary.projectedCapacity - summary.baselineCapacity;
  const utilizationPct =
    summary.projectedCapacity > 0
      ? Math.round((summary.totalDemand / summary.projectedCapacity) * 100)
      : 0;
  const baselineUtilPct =
    summary.baselineCapacity > 0
      ? Math.round((summary.totalDemand / summary.baselineCapacity) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border border-line bg-surface rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
      {/* KPI 1: Total Green Capacity */}
      <div className="p-5 flex flex-col justify-between gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-medium text-ink-muted">
            Total Green Capacity
          </span>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            slots/day
          </span>
        </div>
        <div>
          <div className="text-[28px] font-display font-semibold tracking-tight text-ink tabular-nums leading-none">
            {fmtNum(summary.projectedCapacity)}
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            {hasChanges && capacityDeltaAbs !== 0 ? (
              <span className="font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                +{summary.capacityDeltaPct.toFixed(1)}% vs baseline
              </span>
            ) : (
              <span className="font-mono tabular-nums text-ink-muted">
                Baseline {fmtNum(summary.baselineCapacity)}
              </span>
            )}
            <span className="text-ink-muted tabular-nums">
              {utilizationPct}% load
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden relative">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.round((summary.projectedCapacity / Math.max(summary.totalDemand * 1.25, 1)) * 100))}%`,
              backgroundColor: 'var(--accent-brand)',
            }}
          />
          <span
            title={`Demand parity line (baseline load: ${baselineUtilPct}%)`}
            className="absolute top-0 bottom-0 w-px bg-ink-secondary/60"
            style={{ left: '80%' }}
          />
        </div>
      </div>

      {/* KPI 2: Underserved Areas Count */}
      <div className="p-5 flex flex-col justify-between gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-medium text-ink-muted">
            Underserved Areas
          </span>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            &lt; {threshold - 15} pts
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] font-display font-semibold tracking-tight text-ink tabular-nums leading-none">
              {summary.projectedUnderservedCount}
            </span>
            <span className="text-sm text-ink-muted tabular-nums">
              of {summary.neighborhoodCount} wards
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            {hasChanges && underservedDelta !== 0 ? (
              <span
                className={`font-mono tabular-nums font-medium ${
                  underservedDelta < 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {underservedDelta > 0 ? `+${underservedDelta}` : underservedDelta} from {summary.baselineUnderservedCount}
              </span>
            ) : (
              <span className="font-mono tabular-nums text-ink-muted">
                {summary.moderateCount} moderate gap
              </span>
            )}
            <span className="text-ink-muted tabular-nums">
              {Math.round(summary.underservedPopulationProjected / 1000)}k res.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 h-1.5">
          {Array.from({ length: summary.neighborhoodCount }).map((_, idx) => {
            const isEquitable = idx < summary.equitableCount;
            const isModerate =
              idx >= summary.equitableCount &&
              idx < summary.equitableCount + summary.moderateCount;
            return (
              <span
                key={idx}
                className={`h-full flex-1 rounded-sm transition-colors duration-200 ${
                  isEquitable
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : isModerate
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-rose-600 dark:bg-rose-500'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* KPI 3: Avg Access Score */}
      <div className="p-5 flex flex-col justify-between gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-medium text-ink-muted">
            Avg Access Score
          </span>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            pop. weighted
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-display font-semibold tracking-tight text-ink tabular-nums leading-none">
              {summary.projectedAvgScore.toFixed(1)}
            </span>
            <span className="text-sm text-ink-muted tabular-nums">/ 100</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            {hasChanges && summary.avgScoreDelta !== 0 ? (
              <span className="font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                +{summary.avgScoreDelta.toFixed(1)} pts vs {summary.baselineAvgScore.toFixed(1)}
              </span>
            ) : (
              <span className="font-mono tabular-nums text-ink-muted">
                Target {threshold.toFixed(0)} pts
              </span>
            )}
            <span className="text-ink-muted tabular-nums">
              {summary.projectedAvgScore >= threshold
                ? 'Target met'
                : `${(threshold - summary.projectedAvgScore).toFixed(1)} to go`}
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden relative">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, summary.projectedAvgScore)}%`,
              backgroundColor:
                summary.projectedAvgScore >= threshold
                  ? '#15803D'
                  : summary.projectedAvgScore >= threshold - 15
                    ? '#D97706'
                    : '#B91C1C',
            }}
          />
          <span
            className="absolute top-0 bottom-0 w-0.5 bg-ink"
            style={{ left: `${threshold}%` }}
            title={`Equity target: ${threshold}`}
          />
        </div>
      </div>

      {/* KPI 4: Extended-Hours Share */}
      <div className="p-5 flex flex-col justify-between gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-medium text-ink-muted">
            Extended-Hours Share
          </span>
          <span className="text-[11px] font-mono tabular-nums text-ink-muted">
            eve &amp; wknd
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-[28px] font-display font-semibold tracking-tight text-ink tabular-nums leading-none">
              {summary.projectedExtendedShare.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            {hasChanges && summary.extendedShareDelta !== 0 ? (
              <span className="font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                +{summary.extendedShareDelta.toFixed(1)} pp vs {summary.baselineExtendedShare.toFixed(1)}%
              </span>
            ) : (
              <span className="font-mono tabular-nums text-ink-muted">
                Baseline {summary.baselineExtendedShare.toFixed(1)}%
              </span>
            )}
            <span className="text-ink-muted tabular-nums">
              {summary.projectedDropOffs} hubs
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300 bg-[#1B6FA0] dark:bg-[#49A6DB]"
            style={{ width: `${Math.min(100, summary.projectedExtendedShare)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
