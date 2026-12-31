import { ArrowUpRight, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { evaluateScenario } from '../data/urbanModel';
import {
  NeighborhoodMetrics,
  PlanningParams,
  SavedScenario,
} from '../types/planning';

interface ScenarioStudioProps {
  currentParams: PlanningParams;
  activeNeighborhoods: NeighborhoodMetrics[];
  savedScenarios: SavedScenario[];
  onLoadScenario: (params: PlanningParams) => void;
  onDeleteScenario: (id: string) => void;
  onSelectWard: (id: string) => void;
  isDark: boolean;
}

export function ScenarioStudio({
  currentParams,
  activeNeighborhoods,
  savedScenarios,
  onLoadScenario,
  onDeleteScenario,
  onSelectWard,
  isDark,
}: ScenarioStudioProps) {
  // Always compare city-wide using current equity threshold for apples-to-apples clarity
  const workingEval = evaluateScenario({
    ...currentParams,
    selectedDistrict: 'All',
  });

  const rows = [
    ...savedScenarios.map((sc) => {
      const ev = evaluateScenario({
        ...sc.params,
        selectedDistrict: 'All',
        equityThreshold: currentParams.equityThreshold,
      });
      return {
        id: sc.id,
        name: sc.name,
        shortName: sc.name
          .replace('Current Baseline', 'Baseline')
          .replace('Rapid Drop-Off Rollout', 'Drop-Offs')
          .replace('Evening & Weekend Access', 'Ext. Hours')
          .replace('Balanced Equity 2030', 'Balanced 2030')
          .slice(0, 16),
        description: sc.description,
        isPreset: Boolean(sc.isPreset),
        isCurrent: false,
        params: sc.params,
        summary: ev.citySummary,
      };
    }),
    {
      id: 'active-working-plan',
      name: 'Active Proposal',
      shortName: 'Active Plan',
      description: 'Live configuration currently set in the Planning Controls panel.',
      isPreset: false,
      isCurrent: true,
      params: currentParams,
      summary: workingEval.citySummary,
    },
  ];

  const chartData = rows.map((r) => ({
    name: r.shortName,
    fullName: r.name,
    avgScore: r.summary.projectedAvgScore,
    extShare: r.summary.projectedExtendedShare,
    underserved: r.summary.projectedUnderservedCount,
    capex: r.summary.estimatedCapexM,
  }));

  const gridColor = isDark ? '#1E2C27' : '#E6ECE9';
  const axisColor = isDark ? '#7F938B' : '#5F716A';
  const brandColor = isDark ? '#2BB686' : '#0D6B4F';
  const secondaryColor = isDark ? '#49A6DB' : '#1B6FA0';

  return (
    <div className="space-y-6">
      {/* Side-by-Side Comparison Chart */}
      <div className="bg-surface border border-line rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-[15px] font-semibold text-ink">
              Plan Comparison: Access Score &amp; Extended Hours
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              City-wide performance across saved proposals evaluated against the {currentParams.equityThreshold}-point equity target
            </p>
          </div>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
              barGap={4}
              barCategoryGap="24%"
            >
              <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tick={{ fill: axisColor, fontSize: 11.5 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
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
                    <div className="bg-surface border border-line rounded-lg shadow-md px-3.5 py-2.5 text-xs text-ink min-w-[190px]">
                      <div className="font-semibold mb-2">{d.fullName}</div>
                      <div className="space-y-1 font-mono tabular-nums">
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Avg Access</span>
                          <span className="font-semibold text-brand-ink">{d.avgScore.toFixed(1)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Ext. Hours</span>
                          <span>{d.extShare.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-muted">Underserved</span>
                          <span>{d.underserved} wards</span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1 border-t border-line">
                          <span className="text-ink-muted">Est. Capex</span>
                          <span>${d.capex.toFixed(2)}M</span>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
              <Legend
                iconType="square"
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              />
              <ReferenceLine
                y={currentParams.equityThreshold}
                stroke={isDark ? '#F59E0B' : '#B45309'}
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Bar
                dataKey="avgScore"
                name="Avg Access Score"
                fill={brandColor}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="extShare"
                name="Extended-Hours Share (%)"
                fill={secondaryColor}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scenario Comparison Matrix */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-ink">
              Scenario Comparison Matrix
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Compare total capacity, equity lift, operating hours, and indicative costs. Pin custom plans from the Controls rail.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-line text-[11px] font-medium text-ink-muted bg-canvas/50">
                <th className="py-2.5 px-5">Scenario</th>
                <th className="py-2.5 px-3 text-right">Drop-Offs</th>
                <th className="py-2.5 px-3 text-right">Ext. Hrs</th>
                <th className="py-2.5 px-3 text-right">Capacity</th>
                <th className="py-2.5 px-3 text-right">Avg Score</th>
                <th className="py-2.5 px-3 text-right">Underserved</th>
                <th className="py-2.5 px-3 text-right">Lifted Pop.</th>
                <th className="py-2.5 px-3 text-right">Est. Capex</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13px]">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className={`transition-colors ${
                    r.isCurrent
                      ? 'bg-brand-soft/45'
                      : 'hover:bg-surface-subtle/60'
                  }`}
                >
                  <td className="py-3 px-5">
                    <div className="font-semibold text-ink whitespace-nowrap">
                      {r.name}
                    </div>
                    <div className="text-[11px] text-ink-muted line-clamp-1 max-w-[260px]">
                      {r.isCurrent ? 'Current live settings' : r.isPreset ? 'Policy preset' : 'Saved snapshot'} · {r.params.allocationStrategy.replace('-', ' ')}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    +{r.params.addedDropOffCenters}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    +{r.params.extendedHoursBoost.toFixed(1)}h
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {r.summary.projectedCapacity.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    <span className="font-semibold text-ink">
                      {r.summary.projectedAvgScore.toFixed(1)}
                    </span>
                    {r.summary.avgScoreDelta > 0 && (
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 ml-1">
                        (+{r.summary.avgScoreDelta.toFixed(1)})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums">
                    <span
                      className={
                        r.summary.projectedUnderservedCount === 0
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : r.summary.projectedUnderservedCount <= 2
                            ? 'text-amber-700 dark:text-amber-400 font-semibold'
                            : 'text-rose-700 dark:text-rose-400 font-semibold'
                      }
                    >
                      {r.summary.projectedUnderservedCount} / 20
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    {r.summary.residentsLiftedOutOfGap > 0
                      ? `+${(r.summary.residentsLiftedOutOfGap / 1000).toFixed(1)}k`
                      : '—'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-ink">
                    ${r.summary.estimatedCapexM.toFixed(2)}M
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    {r.isCurrent ? (
                      <span className="text-xs font-medium text-brand-ink">
                        Active
                      </span>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onLoadScenario({
                              ...r.params,
                              selectedDistrict: currentParams.selectedDistrict,
                              equityThreshold: currentParams.equityThreshold,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-ink bg-canvas border border-line hover:border-line-strong rounded-md transition-colors cursor-pointer"
                        >
                          Load
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                        {!r.isPreset && (
                          <button
                            type="button"
                            onClick={() => onDeleteScenario(r.id)}
                            aria-label={`Delete scenario ${r.name}`}
                            className="p-1 text-ink-muted hover:text-rose-600 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ward-by-Ward Baseline vs Active Plan Delta Grid */}
      <div className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line">
          <h3 className="text-[15px] font-semibold text-ink">
            Ward-Level Improvement Impact (Baseline vs Active Plan)
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Ranked by net access score lift · Click any neighborhood to inspect full details
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px bg-line">
          {[...activeNeighborhoods]
            .sort((a, b) => b.scoreDelta - a.scoreDelta || a.projectedScore - b.projectedScore)
            .map((m) => (
              <button
                key={m.base.id}
                type="button"
                onClick={() => onSelectWard(m.base.id)}
                className="bg-surface hover:bg-surface-subtle p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink truncate">
                    {m.base.name}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      m.scoreDelta > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-ink-muted'
                    }`}
                  >
                    {m.scoreDelta > 0 ? `+${m.scoreDelta.toFixed(1)}` : '0.0'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-ink-muted">
                  <span>
                    {m.baselineScore.toFixed(1)} → <strong className="text-ink">{m.projectedScore.toFixed(1)}</strong>
                  </span>
                  <span>
                    {m.baselineStatus !== m.projectedStatus
                      ? `${m.baselineStatus.slice(0, 3)}→${m.projectedStatus.slice(0, 3)}`
                      : m.projectedStatus}
                  </span>
                </div>
                {(m.addedDropOffs > 0 || m.addedPlazas > 0) && (
                  <div className="text-[11px] text-brand-ink font-medium">
                    {[
                      m.addedDropOffs > 0 ? `+${m.addedDropOffs} drop-off${m.addedDropOffs > 1 ? 's' : ''}` : '',
                      m.addedPlazas > 0 ? `+${m.addedPlazas} plaza${m.addedPlazas > 1 ? 's' : ''}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
