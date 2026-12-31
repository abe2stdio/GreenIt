import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronRight,
  Download,
  GitCompare,
  Info,
  LayoutGrid,
  Map as MapIcon,
  Menu,
  Moon,
  Printer,
  SlidersHorizontal,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { AboutModal } from './components/AboutModal';
import {
  AccessComparisonChart,
  CapacityDemandScatter,
  EquityGapChart,
  FacilityMixChart,
  OperatingHoursChart,
} from './components/Charts';
import { ControlRail } from './components/ControlRail';
import { DirectoryTable } from './components/DirectoryTable';
import { KPIRow } from './components/KPIRow';
import { NeighborhoodDrawer } from './components/NeighborhoodDrawer';
import { ScenarioStudio } from './components/ScenarioStudio';
import { WardMap } from './components/WardMap';
import {
  DEFAULT_PARAMS,
  evaluateScenario,
  exportScenarioToCSV,
  PRESET_SCENARIOS,
} from './data/urbanModel';
import {
  DashboardView,
  MapLayer,
  PlanningParams,
  SavedScenario,
} from './types/planning';

const STORAGE_SCENARIOS_KEY = 'canopy_saved_scenarios_v1';
const STORAGE_THEME_KEY = 'canopy_theme_v1';

const NAV_ITEMS: { id: DashboardView; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'map', label: 'Spatial Map', icon: MapIcon },
  { id: 'scenarios', label: 'Scenarios', icon: GitCompare },
  { id: 'directory', label: 'Directory', icon: Table2 },
];

const VIEW_META: Record<DashboardView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Green Infrastructure Access',
    subtitle: 'Track park capacity, recycling drop-offs, operating hours, and neighborhood equity gaps.',
  },
  analytics: {
    title: 'Access & Capacity Analytics',
    subtitle: 'Deep comparison of neighborhood scores, utilization pressure, facility mix, and hourly availability.',
  },
  map: {
    title: 'Spatial Equity Atlas',
    subtitle: 'Inspect ward-level accessibility layers and preview where proposed hubs and plazas deploy.',
  },
  scenarios: {
    title: 'Scenario Comparison Studio',
    subtitle: 'Evaluate baseline performance side by side with policy presets and pinned custom proposals.',
  },
  directory: {
    title: 'Neighborhood Directory',
    subtitle: 'Sortable planning inventory across all 20 urban wards with live scenario recalculations.',
  },
};

function loadInitialScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_SCENARIOS_KEY);
    if (!raw) return PRESET_SCENARIOS;
    const parsed = JSON.parse(raw) as SavedScenario[];
    if (!Array.isArray(parsed)) return PRESET_SCENARIOS;
    const custom = parsed.filter((s) => !s.isPreset);
    return [...PRESET_SCENARIOS, ...custom];
  } catch {
    return PRESET_SCENARIOS;
  }
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return false;
  } catch {
    return false;
  }
}

export default function App() {
  const [view, setView] = useState<DashboardView>('overview');
  const [params, setParams] = useState<PlanningParams>({ ...DEFAULT_PARAMS });
  const [mapLayer, setMapLayer] = useState<MapLayer>('access');
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(loadInitialScenarios);
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [controlsOpenDesktop, setControlsOpenDesktop] = useState(true);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement>(null);

  // Apply Tailwind v4 `.dark` class cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  // Persist custom scenarios
  useEffect(() => {
    try {
      const customOnly = savedScenarios.filter((s) => !s.isPreset);
      localStorage.setItem(STORAGE_SCENARIOS_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore storage errors
    }
  }, [savedScenarios]);

  // Close export popover on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    }
    if (exportOpen) {
      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }
  }, [exportOpen]);

  // Transient toast helper
  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Core reactive model recomputation
  const evaluated = useMemo(() => evaluateScenario(params), [params]);

  const hasChanges =
    params.addedDropOffCenters !== 0 ||
    params.extendedHoursBoost !== 0 ||
    params.addedShadedPlazas !== 0 ||
    params.parkCapacityUpgradePct !== 0;

  const selectedWard = selectedWardId
    ? evaluated.allNeighborhoods.find((n) => n.base.id === selectedWardId) ?? null
    : null;

  const priorityWards = useMemo(() => {
    return [...evaluated.filteredNeighborhoods]
      .sort((a, b) => a.projectedScore - b.projectedScore)
      .slice(0, 4);
  }, [evaluated.filteredNeighborhoods]);

  const topImprovedWards = useMemo(() => {
    return [...evaluated.filteredNeighborhoods]
      .filter((w) => w.scoreDelta > 0)
      .sort((a, b) => b.scoreDelta - a.scoreDelta)
      .slice(0, 4);
  }, [evaluated.filteredNeighborhoods]);

  const customCount = savedScenarios.filter((s) => !s.isPreset).length;

  const handleSaveScenario = (name: string) => {
    const newScenario: SavedScenario = {
      id: `custom-${Date.now()}`,
      name,
      description: `Added ${params.addedDropOffCenters} drop-offs, +${params.extendedHoursBoost}h schedule, ${params.addedShadedPlazas} plazas, +${params.parkCapacityUpgradePct}% park capacity.`,
      params: { ...params },
      createdAt: new Date().toISOString().slice(0, 10),
      isPreset: false,
    };
    setSavedScenarios((prev) => [...prev, newScenario]);
    showToast(`Saved snapshot "${name}"`);
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
    showToast('Removed saved scenario');
  };

  const handleReset = () => {
    setParams({
      ...DEFAULT_PARAMS,
      selectedDistrict: params.selectedDistrict,
      equityThreshold: params.equityThreshold,
    });
    showToast('Reset simulation to baseline');
  };

  const handleExportCSV = () => {
    const label = hasChanges
      ? `drop${params.addedDropOffCenters}-hrs${params.extendedHoursBoost}`
      : 'baseline';
    exportScenarioToCSV(evaluated.filteredNeighborhoods, label);
    setExportOpen(false);
    showToast('Downloaded scenario CSV report');
  };

  const handlePrintBrief = () => {
    setExportOpen(false);
    window.setTimeout(() => window.print(), 120);
  };

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[232px] lg:shrink-0 flex-col border-r border-line bg-surface sticky top-0 h-screen no-print">
        <div className="h-14 px-5 flex items-center border-b border-line">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              setView('overview');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="w-6 h-6 rounded-md bg-brand flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21V9" />
                <path d="M12 9C12 5.5 14.8 3 19 3c0 4.2-2.5 7-7 7" />
                <path d="M12 13C12 9.5 9.2 7 5 7c0 4.2 2.5 7 7 7" />
              </svg>
            </span>
            <span className="font-display text-[17px] font-bold tracking-tight text-ink">
              Canopy
            </span>
          </a>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-[13px] font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-brand-soft text-brand-ink'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.id === 'scenarios' && customCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums text-ink-muted">
                    +{customCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-line space-y-1">
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Info className="w-4 h-4 shrink-0" />
            Methodology &amp; Data
          </button>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-ink-secondary hover:text-ink hover:bg-surface-subtle rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 shrink-0" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 shrink-0" />
                Dark Mode
              </>
            )}
          </button>

          <div className="px-3 pt-3 pb-1 text-[11px] text-ink-muted leading-snug">
            <div className="font-medium text-ink-secondary">
              PS074 · Green Access
            </div>
            <div>Synthetic dataset · 20 wards</div>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-[260px] bg-surface border-r border-line h-full flex flex-col">
            <div className="h-14 px-5 flex items-center justify-between border-b border-line">
              <span className="font-display text-[17px] font-bold tracking-tight text-ink">
                Canopy
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-ink-muted hover:text-ink rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setView(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                      active
                        ? 'bg-brand-soft text-brand-ink'
                        : 'text-ink-secondary hover:bg-surface-subtle'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-line space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setAboutOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-secondary hover:bg-surface-subtle rounded-lg cursor-pointer"
              >
                <Info className="w-4 h-4" />
                Methodology &amp; Data
              </button>
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink-secondary hover:bg-surface-subtle rounded-lg cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col print-full">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-surface/92 backdrop-blur-md border-b border-line px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-subtle rounded-md cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="text-ink-muted hidden sm:inline whitespace-nowrap">
                Canopy
              </span>
              <span className="text-ink-muted hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-ink whitespace-nowrap truncate">
                {NAV_ITEMS.find((i) => i.id === view)?.label}
              </span>
              {params.selectedDistrict !== 'All' && (
                <>
                  <span className="text-ink-muted" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs font-medium text-brand-ink whitespace-nowrap truncate">
                    {params.selectedDistrict}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop toggle for right Planning Controls rail */}
            <button
              type="button"
              onClick={() => setControlsOpenDesktop((v) => !v)}
              className={`hidden xl:inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                controlsOpenDesktop
                  ? 'border-line bg-surface-subtle text-ink'
                  : 'border-line bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Controls
            </button>

            {/* Mobile / Laptop Controls drawer button */}
            <button
              type="button"
              onClick={() => setMobileControlsOpen(true)}
              className="xl:hidden inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Controls</span>
            </button>

            {/* Export dropdown */}
            <div className="relative" ref={exportRef}>
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
              {exportOpen && (
                <div className="absolute right-0 mt-1.5 w-48 bg-surface border border-line rounded-lg shadow-lg py-1 z-40">
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-ink-muted" />
                    Download CSV Data
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintBrief}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-ink-muted" />
                    Print Executive Brief
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-ink">
                {VIEW_META[view].title}
              </h1>
              <p className="text-[13px] text-ink-muted mt-1 max-w-2xl">
                {VIEW_META[view].subtitle}
              </p>
            </div>

            {hasChanges && (
              <div className="text-xs font-mono tabular-nums text-ink-secondary shrink-0">
                Active delta:{' '}
                <span className="font-semibold text-brand-ink">
                  +{params.addedDropOffCenters} hubs · +{params.extendedHoursBoost.toFixed(1)}h · +{params.addedShadedPlazas} plazas
                </span>
              </div>
            )}
          </div>

          {/* Persistent KPI Strip on Overview, Analytics, Map */}
          {(view === 'overview' || view === 'analytics' || view === 'map') && (
            <KPIRow
              summary={evaluated.summary}
              threshold={params.equityThreshold}
              hasChanges={hasChanges}
            />
          )}

          {/* VIEW: OVERVIEW */}
          {view === 'overview' && (
            <div className="space-y-6">
              {/* Row 1: Interactive Ward Map + Actionable Priority List */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-8 flex flex-col">
                  <WardMap
                    neighborhoods={evaluated.filteredNeighborhoods}
                    allNeighborhoods={evaluated.allNeighborhoods}
                    selectedDistrict={params.selectedDistrict}
                    selectedWardId={selectedWardId}
                    onSelectWard={setSelectedWardId}
                    layer={mapLayer}
                    onLayerChange={setMapLayer}
                    threshold={params.equityThreshold}
                    isDark={isDark}
                    compact
                  />
                </div>

                {/* Actionable Insights & Priority Queue */}
                <div className="lg:col-span-4 bg-surface border border-line rounded-xl p-5 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-line">
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">
                        Priority Intervention Queue
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Lowest-scoring wards under current settings
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 divide-y divide-line">
                    {priorityWards.map((w) => (
                      <button
                        key={w.base.id}
                        type="button"
                        onClick={() => setSelectedWardId(w.base.id)}
                        className="w-full py-3.5 text-left group hover:bg-surface-subtle/60 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-ink group-hover:text-brand-ink transition-colors">
                            {w.base.name}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-ink">
                            {w.projectedScore.toFixed(1)}
                            <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted font-mono tabular-nums">
                          <span>
                            {w.projectedStatus} · {(w.base.population / 1000).toFixed(1)}k res
                          </span>
                          <span>
                            {w.equityGap > 0
                              ? `-${w.equityGap.toFixed(1)} pts`
                              : 'On target'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-ink-secondary line-clamp-2 leading-relaxed">
                          {w.recommendation}
                        </p>
                      </button>
                    ))}
                  </div>

                  {topImprovedWards.length > 0 ? (
                    <div className="pt-3 mt-2 border-t border-line text-xs text-ink-muted">
                      <span className="font-medium text-ink">Biggest lift: </span>
                      <span className="text-brand-ink font-mono tabular-nums">
                        {topImprovedWards[0].base.name} (+{topImprovedWards[0].scoreDelta.toFixed(1)} pts)
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setParams({
                          ...params,
                          addedDropOffCenters: 12,
                          extendedHoursBoost: 3,
                          addedShadedPlazas: 6,
                        });
                        showToast('Applied Equity Boost preview');
                      }}
                      className="mt-3 w-full h-9 px-3 text-xs font-medium text-brand-ink bg-brand-soft hover:bg-brand-soft/80 rounded-lg transition-colors cursor-pointer"
                    >
                      Try Sample Boost (+12 hubs, +3h)
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Primary Core Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <AccessComparisonChart
                  metrics={evaluated.filteredNeighborhoods}
                  threshold={params.equityThreshold}
                  isDark={isDark}
                  onSelectWard={setSelectedWardId}
                />
                <CapacityDemandScatter
                  metrics={evaluated.filteredNeighborhoods}
                  isDark={isDark}
                  onSelectWard={setSelectedWardId}
                />
              </div>

              {/* Row 3: Facility Mix & Operating Hours */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <FacilityMixChart
                  metrics={evaluated.filteredNeighborhoods}
                  isDark={isDark}
                />
                <OperatingHoursChart
                  metrics={evaluated.filteredNeighborhoods}
                  extendedHoursBoost={params.extendedHoursBoost}
                  isDark={isDark}
                />
              </div>
            </div>
          )}

          {/* VIEW: ANALYTICS */}
          {view === 'analytics' && (
            <div className="space-y-6">
              <AccessComparisonChart
                metrics={evaluated.filteredNeighborhoods}
                threshold={params.equityThreshold}
                isDark={isDark}
                onSelectWard={setSelectedWardId}
              />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <CapacityDemandScatter
                  metrics={evaluated.filteredNeighborhoods}
                  isDark={isDark}
                  onSelectWard={setSelectedWardId}
                />
                <EquityGapChart
                  metrics={evaluated.filteredNeighborhoods}
                  threshold={params.equityThreshold}
                  isDark={isDark}
                  onSelectWard={setSelectedWardId}
                />
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <FacilityMixChart
                  metrics={evaluated.filteredNeighborhoods}
                  isDark={isDark}
                />
                <OperatingHoursChart
                  metrics={evaluated.filteredNeighborhoods}
                  extendedHoursBoost={params.extendedHoursBoost}
                  isDark={isDark}
                />
              </div>
            </div>
          )}

          {/* VIEW: SPATIAL MAP */}
          {view === 'map' && (
            <div className="space-y-6">
              <WardMap
                neighborhoods={evaluated.filteredNeighborhoods}
                allNeighborhoods={evaluated.allNeighborhoods}
                selectedDistrict={params.selectedDistrict}
                selectedWardId={selectedWardId}
                onSelectWard={setSelectedWardId}
                layer={mapLayer}
                onLayerChange={setMapLayer}
                threshold={params.equityThreshold}
                isDark={isDark}
              />
              <DirectoryTable
                neighborhoods={evaluated.filteredNeighborhoods}
                onSelectWard={setSelectedWardId}
              />
            </div>
          )}

          {/* VIEW: SCENARIOS */}
          {view === 'scenarios' && (
            <ScenarioStudio
              currentParams={params}
              activeNeighborhoods={evaluated.allNeighborhoods}
              savedScenarios={savedScenarios}
              onLoadScenario={(next) => {
                setParams(next);
                showToast('Loaded scenario into Planning Controls');
              }}
              onDeleteScenario={handleDeleteScenario}
              onSelectWard={setSelectedWardId}
              isDark={isDark}
            />
          )}

          {/* VIEW: DIRECTORY */}
          {view === 'directory' && (
            <DirectoryTable
              neighborhoods={evaluated.filteredNeighborhoods}
              onSelectWard={setSelectedWardId}
            />
          )}

          {/* Quiet Footer Attribution */}
          <footer className="pt-4 pb-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              Synthetic municipal planning dataset · Zero personal or confidential records
            </span>
            <span>
              SPIRIT 2027 · PS074 · Team VC015 Jolly Roger (Danda Sree Chaitanya, Jandrajupalli Efraim)
            </span>
          </footer>
        </main>
      </div>

      {/* Desktop Right Planning Controls Rail */}
      {controlsOpenDesktop && (
        <aside className="hidden xl:block w-[292px] shrink-0 border-l border-line bg-surface sticky top-0 h-screen no-print">
          <ControlRail
            params={params}
            onChange={setParams}
            onReset={handleReset}
            onSaveScenario={handleSaveScenario}
            summary={evaluated.summary}
            hasChanges={hasChanges}
          />
        </aside>
      )}

      {/* Slide-over Planning Controls Drawer for Tablet / Mobile */}
      {mobileControlsOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end no-print">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileControlsOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[320px] h-full border-l border-line shadow-2xl">
            <ControlRail
              params={params}
              onChange={setParams}
              onReset={handleReset}
              onSaveScenario={handleSaveScenario}
              summary={evaluated.summary}
              hasChanges={hasChanges}
              onCloseMobile={() => setMobileControlsOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Neighborhood Detail Inspector Drawer */}
      <NeighborhoodDrawer
        ward={selectedWard}
        threshold={params.equityThreshold}
        onClose={() => setSelectedWardId(null)}
      />

      {/* Methodology & Dataset Policy Modal */}
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-ink text-surface text-xs font-medium shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
