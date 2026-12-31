import {
  DistrictName,
  EquityStatus,
  NeighborhoodBase,
  NeighborhoodMetrics,
  PlanningParams,
  SavedScenario,
  SummaryKPIs,
} from '../types/planning';

export const DISTRICTS: DistrictName[] = [
  'North Hills',
  'Central Core',
  'Riverfront Belt',
  'South Docklands',
];

export const FACILITY_COLORS = {
  parks: '#0D6B4F',
  shadedPlazas: '#2D9B78',
  dropOffCenters: '#1B6FA0',
  communityGardens: '#C98A2B',
} as const;

export const DEFAULT_PARAMS: PlanningParams = {
  addedDropOffCenters: 0,
  extendedHoursBoost: 0,
  addedShadedPlazas: 0,
  parkCapacityUpgradePct: 0,
  allocationStrategy: 'equity-first',
  equityThreshold: 68,
  selectedDistrict: 'All',
};

export const PRESET_SCENARIOS: SavedScenario[] = [
  {
    id: 'preset-baseline',
    name: 'Current Baseline',
    description: 'Existing municipal capacity, facilities, and operating schedules with no planned additions.',
    isPreset: true,
    createdAt: '2026-01-15',
    params: { ...DEFAULT_PARAMS },
  },
  {
    id: 'preset-rapid-recycling',
    name: 'Rapid Drop-Off Rollout',
    description: 'Targeted installation of 12 modular recycling and green micro-hubs in high-gap neighborhoods.',
    isPreset: true,
    createdAt: '2026-03-01',
    params: {
      addedDropOffCenters: 12,
      extendedHoursBoost: 1.5,
      addedShadedPlazas: 2,
      parkCapacityUpgradePct: 5,
      allocationStrategy: 'equity-first',
      equityThreshold: 68,
      selectedDistrict: 'All',
    },
  },
  {
    id: 'preset-evening-weekend',
    name: 'Evening & Weekend Access',
    description: 'Operational reform extending weekday evening and weekend schedules across all municipal facilities.',
    isPreset: true,
    createdAt: '2026-03-10',
    params: {
      addedDropOffCenters: 4,
      extendedHoursBoost: 4.5,
      addedShadedPlazas: 4,
      parkCapacityUpgradePct: 10,
      allocationStrategy: 'demand-weighted',
      equityThreshold: 68,
      selectedDistrict: 'All',
    },
  },
  {
    id: 'preset-balanced-equity',
    name: 'Balanced Equity 2030',
    description: 'Comprehensive capital and staffing plan uniting new drop-offs, shaded cooling plazas, park upgrades, and extended hours.',
    isPreset: true,
    createdAt: '2026-04-02',
    params: {
      addedDropOffCenters: 16,
      extendedHoursBoost: 4,
      addedShadedPlazas: 12,
      parkCapacityUpgradePct: 25,
      allocationStrategy: 'equity-first',
      equityThreshold: 68,
      selectedDistrict: 'All',
    },
  },
];

/**
 * Synthetic Municipal Green Infrastructure Dataset (20 Wards, ~877,200 residents)
 * Mirrors backend/data/neighbourhoods.csv identically. Contains zero confidential or personal data.
 */
export const NEIGHBORHOODS: NeighborhoodBase[] = [
  // NORTH HILLS (5 wards — lower density, stronger baseline canopy & parks)
  {
    id: 'pinehill',
    code: 'NH-01',
    name: 'Pinehill',
    district: 'North Hills',
    population: 28400,
    areaKm2: 4.8,
    heatExposure: 0.84,
    publicDependency: 0.28,
    dailyDemand: 5200,
    parks: 4,
    shadedPlazas: 3,
    dropOffCenters: 2,
    communityGardens: 3,
    parkCapacity: 4400,
    shadeCapacity: 1100,
    dropOffCapacity: 1200,
    gardenCapacity: 620,
    weekdayHours: 12,
    weekendHours: 11,
    extendedHoursFacilities: 7,
    polygon: '58,54 214,44 220,158 64,164',
    center: [140, 106],
    character: 'Low-density hillside residential ward with connected trail corridors and mature tree canopy.',
  },
  {
    id: 'highland-park',
    code: 'NH-02',
    name: 'Highland Park',
    district: 'North Hills',
    population: 31200,
    areaKm2: 4.2,
    heatExposure: 0.82,
    publicDependency: 0.31,
    dailyDemand: 6100,
    parks: 5,
    shadedPlazas: 4,
    dropOffCenters: 3,
    communityGardens: 2,
    parkCapacity: 5600,
    shadeCapacity: 1550,
    dropOffCapacity: 1950,
    gardenCapacity: 520,
    weekdayHours: 13,
    weekendHours: 12,
    extendedHoursFacilities: 10,
    polygon: '222,44 378,42 376,156 228,158',
    center: [302, 100],
    character: 'Flagship regional parkland anchor serving surrounding neighborhoods on weekends.',
  },
  {
    id: 'garden-district',
    code: 'NH-03',
    name: 'Garden District',
    district: 'North Hills',
    population: 35600,
    areaKm2: 3.9,
    heatExposure: 0.88,
    publicDependency: 0.38,
    dailyDemand: 6900,
    parks: 4,
    shadedPlazas: 3,
    dropOffCenters: 2,
    communityGardens: 4,
    parkCapacity: 4200,
    shadeCapacity: 1250,
    dropOffCapacity: 1550,
    gardenCapacity: 980,
    weekdayHours: 12,
    weekendHours: 10,
    extendedHoursFacilities: 8,
    polygon: '386,42 544,44 538,160 384,156',
    center: [464, 102],
    character: 'Mixed-density botanical neighborhoods with strong volunteer-managed community garden networks.',
  },
  {
    id: 'brookside',
    code: 'NH-04',
    name: 'Brookside',
    district: 'North Hills',
    population: 29400,
    areaKm2: 3.7,
    heatExposure: 0.89,
    publicDependency: 0.36,
    dailyDemand: 5600,
    parks: 3,
    shadedPlazas: 3,
    dropOffCenters: 2,
    communityGardens: 2,
    parkCapacity: 3700,
    shadeCapacity: 1180,
    dropOffCapacity: 1320,
    gardenCapacity: 560,
    weekdayHours: 11.5,
    weekendHours: 10,
    extendedHoursFacilities: 6,
    polygon: '552,44 708,52 698,164 546,160',
    center: [626, 106],
    character: 'Quiet creek-adjacent residential ward with reliable shaded walking paths and steady recycling access.',
  },
  {
    id: 'bayside-heights',
    code: 'NH-05',
    name: 'Bayside Heights',
    district: 'North Hills',
    population: 26800,
    areaKm2: 3.6,
    heatExposure: 0.9,
    publicDependency: 0.34,
    dailyDemand: 5400,
    parks: 3,
    shadedPlazas: 3,
    dropOffCenters: 2,
    communityGardens: 2,
    parkCapacity: 3500,
    shadeCapacity: 1300,
    dropOffCapacity: 1450,
    gardenCapacity: 480,
    weekdayHours: 11.5,
    weekendHours: 9.5,
    extendedHoursFacilities: 5,
    polygon: '716,54 880,76 864,178 706,166',
    center: [792, 119],
    character: 'Coastal bluff district with breezy promenades but limited evening drop-off staffing.',
  },

  // CENTRAL CORE (5 wards — high daytime density, mixed access)
  {
    id: 'westfield',
    code: 'CC-01',
    name: 'Westfield',
    district: 'Central Core',
    population: 44800,
    areaKm2: 2.8,
    heatExposure: 1.04,
    publicDependency: 0.56,
    dailyDemand: 8800,
    parks: 3,
    shadedPlazas: 2,
    dropOffCenters: 2,
    communityGardens: 2,
    parkCapacity: 3800,
    shadeCapacity: 1050,
    dropOffCapacity: 1350,
    gardenCapacity: 460,
    weekdayHours: 11,
    weekendHours: 8,
    extendedHoursFacilities: 4,
    polygon: '64,172 222,166 228,292 74,298',
    center: [148, 232],
    character: 'Mid-rise apartment corridor with aging pocket parks facing steady afternoon crowding.',
  },
  {
    id: 'university-row',
    code: 'CC-02',
    name: 'University Row',
    district: 'Central Core',
    population: 48200,
    areaKm2: 2.6,
    heatExposure: 1.02,
    publicDependency: 0.64,
    dailyDemand: 9400,
    parks: 3,
    shadedPlazas: 4,
    dropOffCenters: 2,
    communityGardens: 2,
    parkCapacity: 4100,
    shadeCapacity: 1950,
    dropOffCapacity: 1650,
    gardenCapacity: 540,
    weekdayHours: 12.5,
    weekendHours: 9.5,
    extendedHoursFacilities: 6,
    polygon: '230,166 380,164 378,288 236,292',
    center: [306, 228],
    character: 'Campus-adjacent ward with active shaded quads and high foot-traffic recycling demand.',
  },
  {
    id: 'civic-plaza',
    code: 'CC-03',
    name: 'Civic Plaza',
    district: 'Central Core',
    population: 41500,
    areaKm2: 2.4,
    heatExposure: 1.1,
    publicDependency: 0.6,
    dailyDemand: 8600,
    parks: 2,
    shadedPlazas: 3,
    dropOffCenters: 2,
    communityGardens: 1,
    parkCapacity: 3200,
    shadeCapacity: 1600,
    dropOffCapacity: 1500,
    gardenCapacity: 260,
    weekdayHours: 12,
    weekendHours: 8.5,
    extendedHoursFacilities: 5,
    polygon: '388,164 536,168 532,290 386,288',
    center: [461, 228],
    character: 'Municipal office and library core with strong daytime shade but lighter evening staffing.',
  },
  {
    id: 'old-market-core',
    code: 'CC-04',
    name: 'Old Market Core',
    district: 'Central Core',
    population: 58600,
    areaKm2: 2.1,
    heatExposure: 1.24,
    publicDependency: 0.78,
    dailyDemand: 12400,
    parks: 1,
    shadedPlazas: 3,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2450,
    shadeCapacity: 1450,
    dropOffCapacity: 1050,
    gardenCapacity: 240,
    weekdayHours: 10,
    weekendHours: 6,
    extendedHoursFacilities: 1,
    polygon: '544,168 696,174 686,298 540,290',
    center: [617, 232],
    character: 'Historic commercial core with severe pavement heat and only one central drop-off center.',
  },
  {
    id: 'station-north',
    code: 'CC-05',
    name: 'Station North',
    district: 'Central Core',
    population: 52400,
    areaKm2: 2.3,
    heatExposure: 1.18,
    publicDependency: 0.72,
    dailyDemand: 10900,
    parks: 2,
    shadedPlazas: 2,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2900,
    shadeCapacity: 1150,
    dropOffCapacity: 1150,
    gardenCapacity: 280,
    weekdayHours: 10.5,
    weekendHours: 6.5,
    extendedHoursFacilities: 2,
    polygon: '704,174 868,188 852,310 694,298',
    center: [780, 242],
    character: 'Major commuter rail interchange where shift workers miss short daytime drop-off windows.',
  },

  // RIVERFRONT BELT (5 wards — rapid residential infill, acute equity gaps)
  {
    id: 'riverbend',
    code: 'RB-01',
    name: 'Riverbend',
    district: 'Riverfront Belt',
    population: 39200,
    areaKm2: 3.1,
    heatExposure: 1.06,
    publicDependency: 0.58,
    dailyDemand: 7600,
    parks: 2,
    shadedPlazas: 2,
    dropOffCenters: 1,
    communityGardens: 2,
    parkCapacity: 3150,
    shadeCapacity: 980,
    dropOffCapacity: 960,
    gardenCapacity: 460,
    weekdayHours: 10.5,
    weekendHours: 7.5,
    extendedHoursFacilities: 2,
    polygon: '82,348 232,338 228,448 92,456',
    center: [158, 398],
    character: 'Former warehouse lofts transitioning into family housing along the west river levee.',
  },
  {
    id: 'cedar-crossing',
    code: 'RB-02',
    name: 'Cedar Crossing',
    district: 'Riverfront Belt',
    population: 51800,
    areaKm2: 2.2,
    heatExposure: 1.22,
    publicDependency: 0.76,
    dailyDemand: 10600,
    parks: 1,
    shadedPlazas: 1,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2150,
    shadeCapacity: 680,
    dropOffCapacity: 880,
    gardenCapacity: 260,
    weekdayHours: 9.5,
    weekendHours: 5.5,
    extendedHoursFacilities: 1,
    polygon: '240,338 386,334 382,444 236,448',
    center: [311, 392],
    character: 'Dense workforce housing bounded by arterial highways with minimal shade cover.',
  },
  {
    id: 'eastgate-flats',
    code: 'RB-03',
    name: 'Eastgate Flats',
    district: 'Riverfront Belt',
    population: 68400,
    areaKm2: 2.0,
    heatExposure: 1.34,
    publicDependency: 0.88,
    dailyDemand: 14600,
    parks: 1,
    shadedPlazas: 1,
    dropOffCenters: 1,
    communityGardens: 0,
    parkCapacity: 2200,
    shadeCapacity: 580,
    dropOffCapacity: 840,
    gardenCapacity: 0,
    weekdayHours: 9,
    weekendHours: 5,
    extendedHoursFacilities: 0,
    polygon: '394,334 542,338 536,448 390,444',
    center: [466, 392],
    character: 'Highest-density apartment ward in the city with acute canopy deficit and frequent drop-off overflow.',
  },
  {
    id: 'canal-ward',
    code: 'RB-04',
    name: 'Canal Ward',
    district: 'Riverfront Belt',
    population: 46500,
    areaKm2: 2.3,
    heatExposure: 1.2,
    publicDependency: 0.75,
    dailyDemand: 9800,
    parks: 1,
    shadedPlazas: 1,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2350,
    shadeCapacity: 640,
    dropOffCapacity: 920,
    gardenCapacity: 250,
    weekdayHours: 9.5,
    weekendHours: 5.5,
    extendedHoursFacilities: 1,
    polygon: '550,338 696,348 686,456 544,448',
    center: [619, 398],
    character: 'Narrow canal-side blocks lacking shaded seating and accessible weekend recycling windows.',
  },
  {
    id: 'transit-quarter',
    code: 'RB-05',
    name: 'Transit Quarter',
    district: 'Riverfront Belt',
    population: 49600,
    areaKm2: 2.4,
    heatExposure: 1.19,
    publicDependency: 0.74,
    dailyDemand: 10200,
    parks: 2,
    shadedPlazas: 1,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2650,
    shadeCapacity: 690,
    dropOffCapacity: 960,
    gardenCapacity: 240,
    weekdayHours: 10,
    weekendHours: 6,
    extendedHoursFacilities: 1,
    polygon: '704,350 864,366 848,468 694,456',
    center: [778, 410],
    character: 'Bus depot and light-rail corridor heavily used by multi-generational households without private yards.',
  },

  // SOUTH DOCKLANDS (5 wards — industrial edge, severe heat & drop-off deficit)
  {
    id: 'millbrook',
    code: 'SD-01',
    name: 'Millbrook',
    district: 'South Docklands',
    population: 38600,
    areaKm2: 3.3,
    heatExposure: 1.12,
    publicDependency: 0.62,
    dailyDemand: 7800,
    parks: 2,
    shadedPlazas: 2,
    dropOffCenters: 1,
    communityGardens: 2,
    parkCapacity: 3000,
    shadeCapacity: 960,
    dropOffCapacity: 940,
    gardenCapacity: 480,
    weekdayHours: 10,
    weekendHours: 7,
    extendedHoursFacilities: 2,
    polygon: '98,464 248,456 256,546 118,550',
    center: [180, 504],
    character: 'Suburban-edge townhome community with potential greenway linkages along Mill Creek.',
  },
  {
    id: 'oakwood-terrace',
    code: 'SD-02',
    name: 'Oakwood Terrace',
    district: 'South Docklands',
    population: 44200,
    areaKm2: 2.7,
    heatExposure: 1.16,
    publicDependency: 0.69,
    dailyDemand: 9100,
    parks: 2,
    shadedPlazas: 1,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 2650,
    shadeCapacity: 620,
    dropOffCapacity: 880,
    gardenCapacity: 290,
    weekdayHours: 9.5,
    weekendHours: 6,
    extendedHoursFacilities: 1,
    polygon: '256,456 400,452 396,546 264,546',
    center: [329, 500],
    character: 'Growing residential district lacking weekend recycling hours and shaded playgrounds.',
  },
  {
    id: 'harbor-foundry',
    code: 'SD-03',
    name: 'Harbor Foundry',
    district: 'South Docklands',
    population: 63200,
    areaKm2: 2.2,
    heatExposure: 1.36,
    publicDependency: 0.86,
    dailyDemand: 13800,
    parks: 1,
    shadedPlazas: 0,
    dropOffCenters: 1,
    communityGardens: 1,
    parkCapacity: 1900,
    shadeCapacity: 0,
    dropOffCapacity: 780,
    gardenCapacity: 210,
    weekdayHours: 8.5,
    weekendHours: 4.5,
    extendedHoursFacilities: 0,
    polygon: '408,452 552,456 546,548 404,546',
    center: [478, 500],
    character: 'Former industrial corridor with zero shaded plazas, high summer heat stress, and overcrowded drop-offs.',
  },
  {
    id: 'south-docklands',
    code: 'SD-04',
    name: 'South Docklands',
    district: 'South Docklands',
    population: 57400,
    areaKm2: 2.5,
    heatExposure: 1.29,
    publicDependency: 0.82,
    dailyDemand: 12100,
    parks: 1,
    shadedPlazas: 1,
    dropOffCenters: 0,
    communityGardens: 1,
    parkCapacity: 2100,
    shadeCapacity: 520,
    dropOffCapacity: 0,
    gardenCapacity: 240,
    weekdayHours: 9,
    weekendHours: 5,
    extendedHoursFacilities: 0,
    polygon: '560,456 700,466 688,552 554,548',
    center: [626, 506],
    character: 'Port-adjacent community completely lacking a dedicated recycling drop-off center within walking range.',
  },
  {
    id: 'seaport-east',
    code: 'SD-05',
    name: 'Seaport East',
    district: 'South Docklands',
    population: 53800,
    areaKm2: 2.1,
    heatExposure: 1.31,
    publicDependency: 0.84,
    dailyDemand: 11600,
    parks: 1,
    shadedPlazas: 0,
    dropOffCenters: 0,
    communityGardens: 1,
    parkCapacity: 1850,
    shadeCapacity: 0,
    dropOffCapacity: 0,
    gardenCapacity: 220,
    weekdayHours: 8.5,
    weekendHours: 4.5,
    extendedHoursFacilities: 0,
    polygon: '708,466 846,478 820,556 696,552',
    center: [768, 512],
    character: 'High-density logistics edge ward with neither shaded plazas nor local recycling drop-off facilities.',
  },
];

// Capacity benchmarks per newly added modular intervention
const CAPACITY_PER_DROP_OFF = 1350; // daily drop-off & eco-hub slots
const CAPACITY_PER_SHADED_PLAZA = 720; // daily shaded visitor capacity

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getStatus(score: number, threshold: number): EquityStatus {
  if (score >= threshold) return 'Equitable';
  if (score >= threshold - 15) return 'Moderate';
  return 'Underserved';
}

function computeRawScoreComponents(
  base: NeighborhoodBase,
  effectiveCapacity: number,
  parks: number,
  plazas: number,
  dropOffs: number,
  gardens: number,
  weekdayHours: number,
  weekendHours: number,
  extendedSharePct: number
) {
  // 1. Capacity vs Demand Adequacy (40%)
  const ratio = effectiveCapacity / Math.max(base.dailyDemand, 1);
  const capacitySubscore = clamp((ratio / 1.18) * 100, 12, 100);

  // 2. Facility Mix Diversity (22%) - rewards having all 4 infrastructure pillars
  const presentTypes =
    (parks > 0 ? 1 : 0) +
    (plazas > 0 ? 1 : 0) +
    (dropOffs > 0 ? 1 : 0) +
    (gardens > 0 ? 1 : 0);
  const densityBonus = clamp(((parks + plazas + dropOffs + gardens) / Math.max(base.population / 5800, 1)) * 32, 0, 36);
  const mixSubscore = clamp(presentTypes * 16 + densityBonus, 10, 100);

  // 3. Operating Hours Coverage (22%)
  const avgWeeklyHours = (weekdayHours * 5 + weekendHours * 2) / 7;
  const hourLevelScore = clamp(((avgWeeklyHours - 5) / 10) * 100, 10, 100);
  const hoursSubscore = clamp(hourLevelScore * 0.6 + extendedSharePct * 0.4, 8, 100);

  // 4. Drop-off Proximity & Heat Resilience Access (16%)
  const dropOffPer20k = dropOffs / Math.max(base.population / 20000, 0.5);
  const plazaPer20k = plazas / Math.max(base.population / 20000, 0.5);
  const rawAccess = dropOffPer20k * 42 + plazaPer20k * 24;
  // Penalize slightly for extreme heat exposure when shade is scarce
  const heatFactor = plazas === 0 ? 0.72 : 1 / Math.pow(base.heatExposure, 0.35);
  const accessSubscore = clamp(rawAccess * heatFactor + 16, 8, 100);

  const score =
    capacitySubscore * 0.4 +
    mixSubscore * 0.22 +
    hoursSubscore * 0.22 +
    accessSubscore * 0.16;

  return {
    score: Math.round(clamp(score, 0, 100) * 10) / 10,
    capacitySubscore: Math.round(capacitySubscore),
    mixSubscore: Math.round(mixSubscore),
    hoursSubscore: Math.round(hoursSubscore),
    accessSubscore: Math.round(accessSubscore),
  };
}

/**
 * Deterministic allocation of discrete new drop-off centers and shaded plazas
 * across neighborhoods according to the selected policy strategy.
 */
function allocateDiscreteUnits(
  units: number,
  strategy: PlanningParams['allocationStrategy'],
  kind: 'dropOff' | 'plaza'
): Record<string, number> {
  const counts: Record<string, number> = {};
  NEIGHBORHOODS.forEach((n) => {
    counts[n.id] = 0;
  });

  if (units <= 0) return counts;

  for (let i = 0; i < units; i++) {
    let bestId = NEIGHBORHOODS[0].id;
    let bestPriority = -Infinity;

    for (const n of NEIGHBORHOODS) {
      const current = kind === 'dropOff' ? n.dropOffCenters + counts[n.id] : n.shadedPlazas + counts[n.id];
      const baseCap = n.parkCapacity + n.shadeCapacity + n.dropOffCapacity + n.gardenCapacity;
      const addedCap = counts[n.id] * (kind === 'dropOff' ? CAPACITY_PER_DROP_OFF : CAPACITY_PER_SHADED_PLAZA);
      const gapRatio = Math.max(0.05, 1.15 - (baseCap + addedCap) / n.dailyDemand);

      let priority = 0;
      if (strategy === 'equity-first') {
        const zeroBonus = current === 0 ? 1.8 : 1.0;
        const heatWeight = kind === 'plaza' ? Math.pow(n.heatExposure, 2.2) : n.heatExposure * 0.9;
        priority =
          (gapRatio * 4.2 * n.publicDependency * heatWeight * zeroBonus) /
          (1 + current * 0.72);
      } else if (strategy === 'demand-weighted') {
        priority =
          (n.dailyDemand / 10000) * (kind === 'dropOff' ? 1.1 : n.heatExposure) /
          (1 + current * 0.68);
      } else {
        // balanced across districts & wards
        const districtLoad = NEIGHBORHOODS.filter((m) => m.district === n.district).reduce(
          (acc, m) => acc + counts[m.id],
          0
        );
        priority =
          (1.25 + gapRatio * 1.1) /
          (1 + counts[n.id] * 1.45 + districtLoad * 0.42);
      }

      if (priority > bestPriority) {
        bestPriority = priority;
        bestId = n.id;
      }
    }

    counts[bestId] += 1;
  }

  return counts;
}

function buildRecommendation(
  base: NeighborhoodBase,
  projectedScore: number,
  threshold: number,
  projectedDropOffs: number,
  projectedPlazas: number,
  projectedWeekendHours: number,
  projectedUtilization: number
): string {
  const gap = Math.round((threshold - projectedScore) * 10) / 10;

  if (projectedDropOffs === 0) {
    return `Install a dedicated neighborhood drop-off hub immediately to serve ${(base.population / 1000).toFixed(1)}k residents currently without walking-range recycling.`;
  }
  if (projectedPlazas === 0 && base.heatExposure >= 1.2) {
    return `Prioritize shaded cooling plazas along arterial stops to mitigate high heat exposure (${base.heatExposure.toFixed(2)}x city mean).`;
  }
  if (projectedWeekendHours < 8 && gap > 0) {
    return `Extend weekend staffing by +${Math.ceil(8.5 - projectedWeekendHours)} hrs/day to unlock underutilized capacity for working households.`;
  }
  if (projectedUtilization > 105) {
    return `Daily demand exceeds capacity by ${Math.round(projectedUtilization - 100)}%. Pair park expansion with a micro-hub to relieve peak crowding.`;
  }
  if (gap > 0) {
    return `${gap.toFixed(1)} pts below target equity threshold. Adding 1 drop-off hub or shaded plaza will close most of the remaining deficit.`;
  }
  if (projectedScore >= threshold + 8) {
    return `Exceeds target equity benchmark. Maintain schedules and share maintenance staffing with adjacent high-gap wards.`;
  }
  return `Meets equity threshold. Monitor seasonal peak demand and preserve extended weekend operating windows.`;
}

export function evaluateScenario(params: PlanningParams): {
  allNeighborhoods: NeighborhoodMetrics[];
  filteredNeighborhoods: NeighborhoodMetrics[];
  summary: SummaryKPIs;
  citySummary: SummaryKPIs;
} {
  const dropOffAlloc = allocateDiscreteUnits(
    params.addedDropOffCenters,
    params.allocationStrategy,
    'dropOff'
  );
  const plazaAlloc = allocateDiscreteUnits(
    params.addedShadedPlazas,
    params.allocationStrategy,
    'plaza'
  );

  const allNeighborhoods: NeighborhoodMetrics[] = NEIGHBORHOODS.map((base) => {
    const density = Math.round(base.population / base.areaKm2);
    const totalBaselineFacilities =
      base.parks + base.shadedPlazas + base.dropOffCenters + base.communityGardens;

    const baselineCapacity =
      base.parkCapacity + base.shadeCapacity + base.dropOffCapacity + base.gardenCapacity;

    const baselineExtendedShare =
      totalBaselineFacilities > 0
        ? Math.round((base.extendedHoursFacilities / totalBaselineFacilities) * 1000) / 10
        : 0;

    // Projected additions
    const addedDropOffs = dropOffAlloc[base.id] || 0;
    const addedPlazas = plazaAlloc[base.id] || 0;
    const projectedDropOffs = base.dropOffCenters + addedDropOffs;
    const projectedShadedPlazas = base.shadedPlazas + addedPlazas;
    const totalProjectedFacilities = totalBaselineFacilities + addedDropOffs + addedPlazas;

    // Operating hours boost (evenings + stronger weekend uplift)
    const projectedWeekdayHours = Math.min(
      18,
      Math.round((base.weekdayHours + params.extendedHoursBoost * 0.65) * 10) / 10
    );
    const projectedWeekendHours = Math.min(
      16,
      Math.round((base.weekendHours + params.extendedHoursBoost) * 10) / 10
    );

    // Extending hours increases effective throughput of existing & new facilities
    const baselineWeeklyAvg = (base.weekdayHours * 5 + base.weekendHours * 2) / 7;
    const projectedWeeklyAvg = (projectedWeekdayHours * 5 + projectedWeekendHours * 2) / 7;
    const hoursThroughputMultiplier = 1 + Math.max(0, projectedWeeklyAvg - baselineWeeklyAvg) * 0.048;

    // Newly added facilities come online equipped for extended schedules when boost >= 1.5
    const newlyExtendedFromExisting =
      totalBaselineFacilities - base.extendedHoursFacilities > 0
        ? Math.round(
            (totalBaselineFacilities - base.extendedHoursFacilities) *
              clamp(params.extendedHoursBoost / 4.2, 0, 1)
          )
        : 0;
    const newlyExtendedFromAdded = Math.round(
      (addedDropOffs + addedPlazas) * clamp(0.45 + params.extendedHoursBoost / 5.5, 0.45, 1)
    );
    const projectedExtendedCount = Math.min(
      totalProjectedFacilities,
      base.extendedHoursFacilities + newlyExtendedFromExisting + newlyExtendedFromAdded
    );
    const projectedExtendedShare =
      totalProjectedFacilities > 0
        ? Math.round((projectedExtendedCount / totalProjectedFacilities) * 1000) / 10
        : 0;

    // Capacities
    const parkMultiplier = 1 + params.parkCapacityUpgradePct / 100;
    const projectedParkCap = Math.round(base.parkCapacity * parkMultiplier * hoursThroughputMultiplier);
    const projectedShadeCap = Math.round(
      (base.shadeCapacity + addedPlazas * CAPACITY_PER_SHADED_PLAZA) * hoursThroughputMultiplier
    );
    const projectedDropOffCap = Math.round(
      (base.dropOffCapacity + addedDropOffs * CAPACITY_PER_DROP_OFF) * hoursThroughputMultiplier
    );
    const projectedGardenCap = Math.round(base.gardenCapacity * (1 + (hoursThroughputMultiplier - 1) * 0.7));
    const projectedCapacity =
      projectedParkCap + projectedShadeCap + projectedDropOffCap + projectedGardenCap;

    const baselineUtilization = Math.round((base.dailyDemand / Math.max(baselineCapacity, 1)) * 1000) / 10;
    const projectedUtilization = Math.round((base.dailyDemand / Math.max(projectedCapacity, 1)) * 1000) / 10;

    const baseComp = computeRawScoreComponents(
      base,
      baselineCapacity,
      base.parks,
      base.shadedPlazas,
      base.dropOffCenters,
      base.communityGardens,
      base.weekdayHours,
      base.weekendHours,
      baselineExtendedShare
    );

    const projComp = computeRawScoreComponents(
      base,
      projectedCapacity,
      base.parks,
      projectedShadedPlazas,
      projectedDropOffs,
      base.communityGardens,
      projectedWeekdayHours,
      projectedWeekendHours,
      projectedExtendedShare
    );

    const baselineStatus = getStatus(baseComp.score, params.equityThreshold);
    const projectedStatus = getStatus(projComp.score, params.equityThreshold);

    const statusRank: Record<EquityStatus, number> = {
      Underserved: 0,
      Moderate: 1,
      Equitable: 2,
    };

    return {
      base,
      density,
      addedDropOffs,
      addedPlazas,
      totalBaselineFacilities,
      totalProjectedFacilities,
      projectedDropOffs,
      projectedShadedPlazas,
      projectedWeekdayHours,
      projectedWeekendHours,
      baselineExtendedShare,
      projectedExtendedShare,
      baselineCapacity,
      projectedCapacity,
      projectedParkCap,
      projectedShadeCap,
      projectedDropOffCap,
      projectedGardenCap,
      baselineUtilization,
      projectedUtilization,
      baselineScore: baseComp.score,
      projectedScore: projComp.score,
      scoreDelta: Math.round((projComp.score - baseComp.score) * 10) / 10,
      equityGap: Math.max(0, Math.round((params.equityThreshold - projComp.score) * 10) / 10),
      baselineStatus,
      projectedStatus,
      statusImproved: statusRank[projectedStatus] > statusRank[baselineStatus],
      capacitySubscore: projComp.capacitySubscore,
      mixSubscore: projComp.mixSubscore,
      hoursSubscore: projComp.hoursSubscore,
      accessSubscore: projComp.accessSubscore,
      recommendation: buildRecommendation(
        base,
        projComp.score,
        params.equityThreshold,
        projectedDropOffs,
        projectedShadedPlazas,
        projectedWeekendHours,
        projectedUtilization
      ),
    };
  });

  const filteredNeighborhoods =
    params.selectedDistrict === 'All'
      ? allNeighborhoods
      : allNeighborhoods.filter((n) => n.base.district === params.selectedDistrict);

  const summarize = (list: NeighborhoodMetrics[], isFullCity: boolean): SummaryKPIs => {
    const totalPopulation = list.reduce((s, n) => s + n.base.population, 0);
    const totalDemand = list.reduce((s, n) => s + n.base.dailyDemand, 0);
    const baselineCapacity = list.reduce((s, n) => s + n.baselineCapacity, 0);
    const projectedCapacity = list.reduce((s, n) => s + n.projectedCapacity, 0);
    const capacityDeltaPct =
      baselineCapacity > 0
        ? Math.round(((projectedCapacity - baselineCapacity) / baselineCapacity) * 1000) / 10
        : 0;

    const baselineUnderservedCount = list.filter((n) => n.baselineStatus === 'Underserved').length;
    const projectedUnderservedCount = list.filter((n) => n.projectedStatus === 'Underserved').length;
    const underservedPopulationBaseline = list
      .filter((n) => n.baselineStatus === 'Underserved')
      .reduce((s, n) => s + n.base.population, 0);
    const underservedPopulationProjected = list
      .filter((n) => n.projectedStatus === 'Underserved')
      .reduce((s, n) => s + n.base.population, 0);

    const equitableCount = list.filter((n) => n.projectedStatus === 'Equitable').length;
    const moderateCount = list.filter((n) => n.projectedStatus === 'Moderate').length;

    const baselineAvgScore =
      totalPopulation > 0
        ? Math.round(
            (list.reduce((s, n) => s + n.baselineScore * n.base.population, 0) / totalPopulation) * 10
          ) / 10
        : 0;
    const projectedAvgScore =
      totalPopulation > 0
        ? Math.round(
            (list.reduce((s, n) => s + n.projectedScore * n.base.population, 0) / totalPopulation) * 10
          ) / 10
        : 0;

    const totalBaseFac = list.reduce((s, n) => s + n.totalBaselineFacilities, 0);
    const totalBaseExt = list.reduce((s, n) => s + n.base.extendedHoursFacilities, 0);
    const baselineExtendedShare =
      totalBaseFac > 0 ? Math.round((totalBaseExt / totalBaseFac) * 1000) / 10 : 0;

    const totalProjFac = list.reduce((s, n) => s + n.totalProjectedFacilities, 0);
    const totalProjExtWeighted = list.reduce(
      (s, n) => s + (n.projectedExtendedShare / 100) * n.totalProjectedFacilities,
      0
    );
    const projectedExtendedShare =
      totalProjFac > 0 ? Math.round((totalProjExtWeighted / totalProjFac) * 1000) / 10 : 0;

    const baselineDropOffs = list.reduce((s, n) => s + n.base.dropOffCenters, 0);
    const projectedDropOffs = list.reduce((s, n) => s + n.projectedDropOffs, 0);
    const baselineShadedPlazas = list.reduce((s, n) => s + n.base.shadedPlazas, 0);
    const projectedShadedPlazas = list.reduce((s, n) => s + n.projectedShadedPlazas, 0);

    // Indicative municipal planning cost model (scoped to visible wards or full city)
    const dropOffsAddedScope = isFullCity
      ? params.addedDropOffCenters
      : projectedDropOffs - baselineDropOffs;
    const plazasAddedScope = isFullCity
      ? params.addedShadedPlazas
      : projectedShadedPlazas - baselineShadedPlazas;
    const parkCountScope = list.reduce((s, n) => s + n.base.parks, 0);

    const estimatedCapexM =
      Math.round(
        (dropOffsAddedScope * 0.42 +
          plazasAddedScope * 0.34 +
          parkCountScope * (params.parkCapacityUpgradePct / 100) * 0.58) *
          100
      ) / 100;

    const estimatedAnnualOpexM =
      Math.round(
        (dropOffsAddedScope * 0.14 +
          plazasAddedScope * 0.06 +
          totalProjFac * params.extendedHoursBoost * 0.018) *
          100
      ) / 100;

    const annualRecyclingLiftTons = Math.round(
      dropOffsAddedScope * 640 +
        baselineDropOffs * params.extendedHoursBoost * 68 +
        dropOffsAddedScope * params.extendedHoursBoost * 42
    );

    const residentsLiftedOutOfGap = Math.max(
      0,
      underservedPopulationBaseline - underservedPopulationProjected
    );

    const costPerNewlyServedResident =
      residentsLiftedOutOfGap > 0 && estimatedCapexM > 0
        ? Math.round((estimatedCapexM * 1_000_000) / residentsLiftedOutOfGap)
        : null;

    return {
      neighborhoodCount: list.length,
      totalPopulation,
      totalDemand,
      baselineCapacity,
      projectedCapacity,
      capacityDeltaPct,
      baselineUnderservedCount,
      projectedUnderservedCount,
      underservedPopulationBaseline,
      underservedPopulationProjected,
      residentsLiftedOutOfGap,
      baselineAvgScore,
      projectedAvgScore,
      avgScoreDelta: Math.round((projectedAvgScore - baselineAvgScore) * 10) / 10,
      baselineExtendedShare,
      projectedExtendedShare,
      extendedShareDelta: Math.round((projectedExtendedShare - baselineExtendedShare) * 10) / 10,
      baselineDropOffs,
      projectedDropOffs,
      baselineShadedPlazas,
      projectedShadedPlazas,
      equitableCount,
      moderateCount,
      estimatedCapexM,
      estimatedAnnualOpexM,
      annualRecyclingLiftTons,
      costPerNewlyServedResident,
    };
  };

  return {
    allNeighborhoods,
    filteredNeighborhoods,
    summary: summarize(filteredNeighborhoods, params.selectedDistrict === 'All'),
    citySummary: summarize(allNeighborhoods, true),
  };
}

/**
 * Generates an hourly facility availability & demand curve (06:00 to 22:00)
 * comparing Weekday Demand vs Baseline Open Capacity vs Proposed Open Capacity.
 */
export function buildHourlyCoverageProfile(
  metrics: NeighborhoodMetrics[],
  extendedHoursBoost: number
) {
  const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  // Typical urban green space & recycling demand curve (peaks midday & after work)
  const demandWeights: Record<number, number> = {
    6: 0.22,
    7: 0.42,
    8: 0.58,
    9: 0.68,
    10: 0.78,
    11: 0.84,
    12: 0.88,
    13: 0.76,
    14: 0.72,
    15: 0.79,
    16: 0.92,
    17: 1.0,
    18: 0.96,
    19: 0.82,
    20: 0.62,
    21: 0.36,
    22: 0.16,
  };

  const totalPeakHourlyDemand = metrics.reduce((s, n) => s + n.base.dailyDemand, 0) / 8.8;

  return hours.map((h) => {
    const label = `${h.toString().padStart(2, '0')}:00`;
    let baseOpenShare = 0;
    let projOpenShare = 0;
    const totalFac = Math.max(
      1,
      metrics.reduce((s, n) => s + n.totalProjectedFacilities, 0)
    );

    metrics.forEach((n) => {
      // Weekend typical window centered around 08:00 + weekendHours
      const baseOpen = 8;
      const baseClose = baseOpen + n.base.weekendHours;
      const projOpen = Math.max(6.5, baseOpen - extendedHoursBoost * 0.22);
      const projClose = Math.min(22.5, baseClose + extendedHoursBoost * 0.78);

      const isBaseOpen = h >= baseOpen && h <= baseClose ? 1 : 0;
      const isProjOpen = h >= projOpen && h <= projClose ? 1 : 0;
      // Partial fade at shoulder hours
      const baseFactor = isBaseOpen
        ? 1
        : h > baseClose && h < baseClose + 1
          ? Math.max(0, baseClose + 1 - h)
          : 0;
      const projFactor = isProjOpen
        ? 1
        : h > projClose && h < projClose + 1
          ? Math.max(0, projClose + 1 - h)
          : h < projOpen && h > projOpen - 1
            ? Math.max(0, h - (projOpen - 1))
            : 0;

      baseOpenShare += baseFactor * n.totalBaselineFacilities;
      projOpenShare += projFactor * n.totalProjectedFacilities;
    });

    const totalBaseFac = Math.max(
      1,
      metrics.reduce((s, n) => s + n.totalBaselineFacilities, 0)
    );

    const demand = Math.round(totalPeakHourlyDemand * (demandWeights[h] ?? 0.5));
    const baselineOpenPct = Math.round((baseOpenShare / totalBaseFac) * 100);
    const projectedOpenPct = Math.round((projOpenShare / totalFac) * 100);

    return {
      hour: label,
      demand,
      baselineOpenPct: clamp(baselineOpenPct, 0, 100),
      projectedOpenPct: clamp(projectedOpenPct, 0, 100),
    };
  });
}

export function buildDistrictMixData(metrics: NeighborhoodMetrics[]) {
  const groups = DISTRICTS.map((district) => {
    const items = metrics.filter((m) => m.base.district === district);
    if (items.length === 0) return null;
    return {
      district: district.replace(' ', '\n').replace('\n', ' '),
      shortName: district
        .replace('North Hills', 'N. Hills')
        .replace('Central Core', 'Central')
        .replace('Riverfront Belt', 'Riverfront')
        .replace('South Docklands', 'Docklands'),
      parks: items.reduce((s, n) => s + n.projectedParkCap, 0),
      shadedPlazas: items.reduce((s, n) => s + n.projectedShadeCap, 0),
      dropOffCenters: items.reduce((s, n) => s + n.projectedDropOffCap, 0),
      communityGardens: items.reduce((s, n) => s + n.projectedGardenCap, 0),
      avgScore:
        Math.round(
          (items.reduce((s, n) => s + n.projectedScore, 0) / items.length) * 10
        ) / 10,
      baselineAvgScore:
        Math.round(
          (items.reduce((s, n) => s + n.baselineScore, 0) / items.length) * 10
        ) / 10,
    };
  }).filter(Boolean) as {
    district: string;
    shortName: string;
    parks: number;
    shadedPlazas: number;
    dropOffCenters: number;
    communityGardens: number;
    avgScore: number;
    baselineAvgScore: number;
  }[];

  return groups;
}

export function exportScenarioToCSV(
  metrics: NeighborhoodMetrics[],
  scenarioLabel: string
) {
  const headers = [
    'Code',
    'Neighborhood',
    'District',
    'Population',
    'Density (pop/km2)',
    'Daily Demand',
    'Baseline Capacity',
    'Projected Capacity',
    'Utilization (%)',
    'Baseline Score',
    'Projected Score',
    'Score Delta',
    'Status',
    'Parks',
    'Shaded Plazas (Total)',
    'Added Plazas',
    'Drop-off Centers (Total)',
    'Added Drop-offs',
    'Community Gardens',
    'Weekday Hours',
    'Weekend Hours',
    'Extended-Hours Share (%)',
    'Recommendation',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = metrics.map((m) => [
    m.base.code,
    m.base.name,
    m.base.district,
    m.base.population,
    m.density,
    m.base.dailyDemand,
    m.baselineCapacity,
    m.projectedCapacity,
    m.projectedUtilization,
    m.baselineScore,
    m.projectedScore,
    m.scoreDelta,
    m.projectedStatus,
    m.base.parks,
    m.projectedShadedPlazas,
    m.addedPlazas,
    m.projectedDropOffs,
    m.addedDropOffs,
    m.base.communityGardens,
    m.projectedWeekdayHours,
    m.projectedWeekendHours,
    m.projectedExtendedShare,
    m.recommendation,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = scenarioLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `canopy-green-access-${slug}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
