import { useState } from 'react';
import { BookmarkPlus, RotateCcw, X } from 'lucide-react';
import {
  DISTRICTS,
  PRESET_SCENARIOS,
} from '../data/urbanModel';
import {
  AllocationStrategy,
  DistrictName,
  PlanningParams,
  SummaryKPIs,
} from '../types/planning';

interface ControlRailProps {
  params: PlanningParams;
  onChange: (next: PlanningParams) => void;
  onReset: () => void;
  onSaveScenario: (name: string) => void;
  summary: SummaryKPIs;
  hasChanges: boolean;
  onCloseMobile?: () => void;
}

const STRATEGIES: { id: AllocationStrategy; label: string; hint: string }[] = [
  { id: 'equity-first', label: 'Equity', hint: 'Prioritizes highest-gap & heat-exposed wards' },
  { id: 'demand-weighted', label: 'Demand', hint: 'Prioritizes highest total daily visitor load' },
  { id: 'balanced', label: 'Balanced', hint: 'Spreads investments evenly across districts' },
];

export function ControlRail({
  params,
  onChange,
  onReset,
  onSaveScenario,
  summary,
  hasChanges,
  onCloseMobile,
}: ControlRailProps) {
  const [savingOpen, setSavingOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState('');

  const update = <K extends keyof PlanningParams>(key: K, value: PlanningParams[K]) => {
    onChange({ ...params, [key]: value });
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = scenarioName.trim();
    if (!trimmed) return;
    onSaveScenario(trimmed);
    setScenarioName('');
    setSavingOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-14 border-b border-line shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-ink leading-tight">
            Planning Controls
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasChanges}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-ink-muted hover:text-ink disabled:opacity-35 disabled:cursor-not-allowed rounded-md hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Reset all sliders to baseline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close controls"
              className="p-1.5 text-ink-muted hover:text-ink rounded-md hover:bg-surface-subtle cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable controls */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* Preset Selector */}
        <section>
          <div className="text-xs font-medium text-ink-muted mb-2.5">
            Policy Presets
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_SCENARIOS.map((preset) => {
              const isActive =
                preset.params.addedDropOffCenters === params.addedDropOffCenters &&
                preset.params.extendedHoursBoost === params.extendedHoursBoost &&
                preset.params.addedShadedPlazas === params.addedShadedPlazas &&
                preset.params.parkCapacityUpgradePct === params.parkCapacityUpgradePct &&
                preset.params.allocationStrategy === params.allocationStrategy;
              const shortLabel = preset.name
                .replace('Current Baseline', 'Baseline')
                .replace('Rapid Drop-Off Rollout', 'Drop-Offs')
                .replace('Evening & Weekend Access', 'Ext. Hours')
                .replace('Balanced Equity 2030', 'Balanced 2030');
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...preset.params,
                      selectedDistrict: params.selectedDistrict,
                      equityThreshold: params.equityThreshold,
                    })
                  }
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate cursor-pointer ${
                    isActive
                      ? 'border-brand bg-brand-soft text-brand-ink'
                      : 'border-line bg-canvas text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </section>

        <div className="h-px bg-line" />

        {/* Core Parameters */}
        <section className="space-y-5">
          <div className="text-xs font-medium text-ink-muted">
            Infrastructure &amp; Hours
          </div>

          {/* Slider 1: Added Drop-Off Centers */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="slider-dropoffs"
                className="text-[13px] font-medium text-ink"
              >
                Added Drop-off Centers
              </label>
              <span className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                +{params.addedDropOffCenters} hubs
              </span>
            </div>
            <input
              id="slider-dropoffs"
              type="range"
              min={0}
              max={24}
              step={1}
              value={params.addedDropOffCenters}
              onChange={(e) => update('addedDropOffCenters', Number(e.target.value))}
              className="planning-slider"
            />
            <div className="flex justify-between mt-1.5 text-[11px] font-mono text-ink-muted tabular-nums">
              <span>0</span>
              <span>+1,350 slots / hub</span>
              <span>24</span>
            </div>
          </div>

          {/* Slider 2: Extended Weekend / Evening Hours */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="slider-hours"
                className="text-[13px] font-medium text-ink"
              >
                Extended Evening/Wknd Hrs
              </label>
              <span className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                +{params.extendedHoursBoost.toFixed(1)} hrs
              </span>
            </div>
            <input
              id="slider-hours"
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={params.extendedHoursBoost}
              onChange={(e) => update('extendedHoursBoost', Number(e.target.value))}
              className="planning-slider"
            />
            <div className="flex justify-between mt-1.5 text-[11px] font-mono text-ink-muted tabular-nums">
              <span>0h</span>
              <span>per day boost</span>
              <span>+6h</span>
            </div>
          </div>

          {/* Slider 3: Shaded Plazas */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="slider-plazas"
                className="text-[13px] font-medium text-ink"
              >
                Added Shaded Plazas
              </label>
              <span className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                +{params.addedShadedPlazas} sites
              </span>
            </div>
            <input
              id="slider-plazas"
              type="range"
              min={0}
              max={20}
              step={1}
              value={params.addedShadedPlazas}
              onChange={(e) => update('addedShadedPlazas', Number(e.target.value))}
              className="planning-slider"
            />
            <div className="flex justify-between mt-1.5 text-[11px] font-mono text-ink-muted tabular-nums">
              <span>0</span>
              <span>heat relief nodes</span>
              <span>20</span>
            </div>
          </div>

          {/* Slider 4: Park Capacity Upgrade */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="slider-parks"
                className="text-[13px] font-medium text-ink"
              >
                Park Capacity Upgrade
              </label>
              <span className="font-mono text-xs font-semibold text-brand-ink tabular-nums">
                +{params.parkCapacityUpgradePct}%
              </span>
            </div>
            <input
              id="slider-parks"
              type="range"
              min={0}
              max={40}
              step={5}
              value={params.parkCapacityUpgradePct}
              onChange={(e) => update('parkCapacityUpgradePct', Number(e.target.value))}
              className="planning-slider"
            />
            <div className="flex justify-between mt-1.5 text-[11px] font-mono text-ink-muted tabular-nums">
              <span>0%</span>
              <span>lighting &amp; trails</span>
              <span>+40%</span>
            </div>
          </div>
        </section>

        <div className="h-px bg-line" />

        {/* Allocation Strategy */}
        <section className="space-y-3">
          <div className="text-xs font-medium text-ink-muted">
            Allocation Strategy
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-surface-subtle rounded-lg">
            {STRATEGIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => update('allocationStrategy', s.id)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  params.allocationStrategy === s.id
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            {STRATEGIES.find((s) => s.id === params.allocationStrategy)?.hint}
          </p>
        </section>

        <div className="h-px bg-line" />

        {/* Scope & Equity Threshold */}
        <section className="space-y-4">
          <div>
            <label
              htmlFor="select-district"
              className="block text-xs font-medium text-ink-muted mb-2"
            >
              District Filter
            </label>
            <select
              id="select-district"
              value={params.selectedDistrict}
              onChange={(e) =>
                update('selectedDistrict', e.target.value as DistrictName | 'All')
              }
              className="w-full h-9 px-3 text-xs font-medium text-ink bg-canvas border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand cursor-pointer"
            >
              <option value="All">All Districts (20 wards)</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d} (5 wards)
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="slider-threshold"
                className="text-[13px] font-medium text-ink"
              >
                Equity Target Score
              </label>
              <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                {params.equityThreshold} / 100
              </span>
            </div>
            <input
              id="slider-threshold"
              type="range"
              min={55}
              max={85}
              step={1}
              value={params.equityThreshold}
              onChange={(e) => update('equityThreshold', Number(e.target.value))}
              className="planning-slider"
            />
          </div>
        </section>

        <div className="h-px bg-line" />

        {/* Indicative Plan Economics */}
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-ink-muted">
              Indicative Estimate
            </span>
            <span className="text-[11px] text-ink-muted">planning model</span>
          </div>
          <div className="grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs">
            <div>
              <div className="text-ink-muted">Capital Outlay</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                ${summary.estimatedCapexM.toFixed(2)}M
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Annual Operating</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                ${summary.estimatedAnnualOpexM.toFixed(2)}M/yr
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Recycling Lift</div>
              <div className="font-mono font-semibold text-ink tabular-nums mt-0.5">
                +{summary.annualRecyclingLiftTons.toLocaleString()} t/yr
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Residents Lifted</div>
              <div className="font-mono font-semibold text-brand-ink tabular-nums mt-0.5">
                {summary.residentsLiftedOutOfGap > 0
                  ? `+${(summary.residentsLiftedOutOfGap / 1000).toFixed(1)}k`
                  : '0'}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Save Scenario Action */}
      <div className="p-4 border-t border-line shrink-0">
        {!savingOpen ? (
          <button
            type="button"
            onClick={() => setSavingOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 h-9 px-4 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            Pin Scenario Snapshot
          </button>
        ) : (
          <form onSubmit={handleSaveSubmit} className="space-y-2">
            <input
              type="text"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder="e.g., Phase 1 Core Boost"
              maxLength={36}
              autoFocus
              className="w-full h-9 px-3 text-xs bg-canvas border border-line-strong rounded-lg text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!scenarioName.trim()}
                className="flex-1 h-8 text-xs font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-40 rounded-md transition-colors cursor-pointer"
              >
                Save Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  setSavingOpen(false);
                  setScenarioName('');
                }}
                className="px-3 h-8 text-xs font-medium text-ink-secondary bg-surface-subtle hover:bg-surface-hover rounded-md transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
