import { X } from 'lucide-react';
import { FACILITY_COLORS } from '../data/urbanModel';
import { NeighborhoodMetrics } from '../types/planning';

interface NeighborhoodDrawerProps {
  ward: NeighborhoodMetrics | null;
  threshold: number;
  onClose: () => void;
}

export function NeighborhoodDrawer({
  ward,
  threshold,
  onClose,
}: NeighborhoodDrawerProps) {
  if (!ward) return null;

  const capDeltaPct =
    ward.baselineCapacity > 0
      ? Math.round(
          ((ward.projectedCapacity - ward.baselineCapacity) / ward.baselineCapacity) * 100
        )
      : 0;

  const statusColor =
    ward.projectedStatus === 'Equitable'
      ? 'text-emerald-700 dark:text-emerald-400'
      : ward.projectedStatus === 'Moderate'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  const pillars = [
    { label: 'Capacity vs Demand', weight: '40%', score: ward.capacitySubscore },
    { label: 'Facility Mix Diversity', weight: '22%', score: ward.mixSubscore },
    { label: 'Operating Hours', weight: '22%', score: ward.hoursSubscore },
    { label: 'Proximity & Shade', weight: '16%', score: ward.accessSubscore },
  ];

  const facilityRows = [
    {
      label: 'Parks',
      count: ward.base.parks,
      added: 0,
      capacity: ward.projectedParkCap,
      color: FACILITY_COLORS.parks,
    },
    {
      label: 'Shaded Plazas',
      count: ward.projectedShadedPlazas,
      added: ward.addedPlazas,
      capacity: ward.projectedShadeCap,
      color: FACILITY_COLORS.shadedPlazas,
    },
    {
      label: 'Recycling Drop-Offs',
      count: ward.projectedDropOffs,
      added: ward.addedDropOffs,
      capacity: ward.projectedDropOffCap,
      color: FACILITY_COLORS.dropOffCenters,
    },
    {
      label: 'Community Gardens',
      count: ward.base.communityGardens,
      added: 0,
      capacity: ward.projectedGardenCap,
      color: FACILITY_COLORS.communityGardens,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label={`${ward.base.name} neighborhood details`}
    >
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[440px] bg-surface border-l border-line h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-line flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-ink-muted">
              {ward.base.code} · {ward.base.district}
            </div>
            <h2 className="text-xl font-semibold text-ink mt-1 tracking-tight">
              {ward.base.name}
            </h2>
            <div className="text-xs text-ink-muted mt-1">
              {ward.base.population.toLocaleString()} residents · {ward.base.areaKm2} km² · {ward.density.toLocaleString()}/km²
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <p className="text-[13px] text-ink-secondary leading-relaxed">
            {ward.base.character}
          </p>

          {/* Headline Score Comparison */}
          <div className="grid grid-cols-3 gap-3 py-4 border-y border-line">
            <div>
              <div className="text-[11px] text-ink-muted">Access Score</div>
              <div className="font-mono text-2xl font-semibold text-ink tabular-nums mt-1">
                {ward.projectedScore.toFixed(1)}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-ink-muted mt-0.5">
                was {ward.baselineScore.toFixed(1)}
                {ward.scoreDelta > 0 && (
                  <span className="text-emerald-700 dark:text-emerald-400"> (+{ward.scoreDelta.toFixed(1)})</span>
                )}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Equity Status</div>
              <div className={`text-sm font-semibold mt-2 ${statusColor}`}>
                {ward.projectedStatus}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-ink-muted mt-1">
                {ward.equityGap === 0
                  ? `Meets ${threshold} target`
                  : `${ward.equityGap.toFixed(1)} below target`}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Daily Load</div>
              <div className="font-mono text-2xl font-semibold text-ink tabular-nums mt-1">
                {Math.round(ward.projectedUtilization)}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-ink-muted mt-0.5">
                {ward.base.dailyDemand.toLocaleString()} demand
              </div>
            </div>
          </div>

          {/* Actionable Guidance */}
          <div className="p-4 rounded-lg bg-canvas border border-line">
            <div className="text-xs font-semibold text-ink mb-1">
              Recommended Action
            </div>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              {ward.recommendation}
            </p>
          </div>

          {/* 4-Pillar Score Breakdown */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-semibold text-ink">
                Score Breakdown
              </h3>
              <span className="text-[11px] text-ink-muted">Weighted index</span>
            </div>
            <div className="space-y-3">
              {pillars.map((p) => (
                <div key={p.label}>
                  <div className="flex items-baseline justify-between text-xs mb-1">
                    <span className="text-ink-secondary">
                      {p.label} <span className="text-ink-muted font-mono">({p.weight})</span>
                    </span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      {p.score} / 100
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, p.score)}%`,
                        backgroundColor:
                          p.score >= threshold
                            ? '#15803D'
                            : p.score >= threshold - 15
                              ? '#D97706'
                              : '#DC2626',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Facility Inventory */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-xs font-semibold text-ink">
                Facility Inventory
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-ink-muted">
                {ward.projectedCapacity.toLocaleString()} slots/day
                {capDeltaPct > 0 ? ` (+${capDeltaPct}%)` : ''}
              </span>
            </div>
            <div className="border-t border-line divide-y divide-line">
              {facilityRows.map((row) => (
                <div
                  key={row.label}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-ink">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px]"
                      style={{ backgroundColor: row.color }}
                    />
                    {row.label}
                  </span>
                  <div className="flex items-center gap-4 font-mono tabular-nums">
                    <span className="text-ink-muted">
                      {row.count} site{row.count === 1 ? '' : 's'}
                      {row.added > 0 && (
                        <span className="text-emerald-700 dark:text-emerald-400"> (+{row.added})</span>
                      )}
                    </span>
                    <span className="text-ink font-medium w-16 text-right">
                      {row.capacity.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Operating Hours & Risk Factors */}
          <section className="grid grid-cols-2 gap-4 pt-3 border-t border-line text-xs">
            <div>
              <div className="text-ink-muted">Weekday Hours</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                {ward.projectedWeekdayHours.toFixed(1)} hrs/day
              </div>
              <div className="text-[11px] text-ink-muted font-mono">
                was {ward.base.weekdayHours.toFixed(1)} hrs
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Weekend Hours</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                {ward.projectedWeekendHours.toFixed(1)} hrs/day
              </div>
              <div className="text-[11px] text-ink-muted font-mono">
                was {ward.base.weekendHours.toFixed(1)} hrs
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Extended-Hours Share</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                {ward.projectedExtendedShare.toFixed(1)}%
              </div>
              <div className="text-[11px] text-ink-muted font-mono">
                was {ward.baselineExtendedShare.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Heat Island Index</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                {ward.base.heatExposure.toFixed(2)}× city mean
              </div>
              <div className="text-[11px] text-ink-muted font-mono">
                {Math.round(ward.base.publicDependency * 100)}% public-reliant
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
