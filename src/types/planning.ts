export type DistrictName =
  | 'North Hills'
  | 'Central Core'
  | 'Riverfront Belt'
  | 'South Docklands';

export type AllocationStrategy = 'equity-first' | 'demand-weighted' | 'balanced';

export type EquityStatus = 'Equitable' | 'Moderate' | 'Underserved';

export type DashboardView =
  | 'overview'
  | 'analytics'
  | 'map'
  | 'scenarios'
  | 'directory';

export type MapLayer =
  | 'access'
  | 'gap'
  | 'recycling'
  | 'hours'
  | 'density';

export interface NeighborhoodBase {
  id: string;
  code: string;
  name: string;
  district: DistrictName;
  population: number;
  areaKm2: number;
  /** Relative heat-island intensity multiplier (0.8 to 1.4) */
  heatExposure: number;
  /** Share of households without private green space (0.2 to 0.92) */
  publicDependency: number;
  /** Baseline daily demand index in visits/drop-offs per day */
  dailyDemand: number;
  /** Baseline facility counts */
  parks: number;
  shadedPlazas: number;
  dropOffCenters: number;
  communityGardens: number;
  /** Baseline daily capacity contribution per facility type */
  parkCapacity: number;
  shadeCapacity: number;
  dropOffCapacity: number;
  gardenCapacity: number;
  /** Operating hours */
  weekdayHours: number;
  weekendHours: number;
  /** Count of facilities operating past 18:00 or >=10h weekends */
  extendedHoursFacilities: number;
  /** Schematic GIS map polygon & label center (960 x 580 viewBox) */
  polygon: string;
  center: [number, number];
  /** Planning notes for qualitative insight drawer */
  character: string;
}

export interface PlanningParams {
  addedDropOffCenters: number;
  extendedHoursBoost: number; // +0 to +6 extra hours (weekend + evening)
  addedShadedPlazas: number;
  parkCapacityUpgradePct: number; // 0 to 40 (%)
  allocationStrategy: AllocationStrategy;
  equityThreshold: number; // 55 to 85
  selectedDistrict: DistrictName | 'All';
}

export interface NeighborhoodMetrics {
  base: NeighborhoodBase;
  density: number;
  // Allocations from the current plan
  addedDropOffs: number;
  addedPlazas: number;
  // Facility counts
  totalBaselineFacilities: number;
  totalProjectedFacilities: number;
  projectedDropOffs: number;
  projectedShadedPlazas: number;
  // Operating hours
  projectedWeekdayHours: number;
  projectedWeekendHours: number;
  baselineExtendedShare: number; // 0 - 100
  projectedExtendedShare: number; // 0 - 100
  // Capacities (daily visits/drop-off slots)
  baselineCapacity: number;
  projectedCapacity: number;
  projectedParkCap: number;
  projectedShadeCap: number;
  projectedDropOffCap: number;
  projectedGardenCap: number;
  // Ratios & Scores
  baselineUtilization: number; // demand / capacity (%)
  projectedUtilization: number; // demand / capacity (%)
  baselineScore: number; // 0 - 100
  projectedScore: number; // 0 - 100
  scoreDelta: number;
  equityGap: number; // max(0, threshold - projectedScore)
  baselineStatus: EquityStatus;
  projectedStatus: EquityStatus;
  statusImproved: boolean;
  // Component scores (for deep breakdown)
  capacitySubscore: number;
  mixSubscore: number;
  hoursSubscore: number;
  accessSubscore: number;
  // Actionable ward recommendation
  recommendation: string;
}

export interface SummaryKPIs {
  neighborhoodCount: number;
  totalPopulation: number;
  totalDemand: number;
  baselineCapacity: number;
  projectedCapacity: number;
  capacityDeltaPct: number;
  baselineUnderservedCount: number;
  projectedUnderservedCount: number;
  underservedPopulationBaseline: number;
  underservedPopulationProjected: number;
  residentsLiftedOutOfGap: number;
  baselineAvgScore: number;
  projectedAvgScore: number;
  avgScoreDelta: number;
  baselineExtendedShare: number;
  projectedExtendedShare: number;
  extendedShareDelta: number;
  baselineDropOffs: number;
  projectedDropOffs: number;
  baselineShadedPlazas: number;
  projectedShadedPlazas: number;
  equitableCount: number;
  moderateCount: number;
  // Indicative planning economics
  estimatedCapexM: number; // $M
  estimatedAnnualOpexM: number; // $M/yr
  annualRecyclingLiftTons: number;
  costPerNewlyServedResident: number | null;
}

export interface SavedScenario {
  id: string;
  name: string;
  description: string;
  params: PlanningParams;
  createdAt: string;
  isPreset?: boolean;
}
