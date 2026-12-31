"""Modular accessibility calculation engine for Green Infrastructure Access (PS074).

Reads the synthetic 20-neighbourhood CSV dataset and computes:
- total and per-facility capacities
- daily capacity gaps and utilization ratios
- weighted accessibility scores (0-100) and component subscores
- underserved equity status classifications
- city-wide or district-level KPI summaries
"""

from __future__ import annotations

import csv
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Literal, Optional, Sequence, Tuple

EquityStatus = Literal["Equitable", "Moderate", "Underserved"]

DEFAULT_DATA_PATH = Path(__file__).resolve().parent / "data" / "neighbourhoods.csv"

DISTRICTS: Tuple[str, ...] = (
    "North Hills",
    "Central Core",
    "Riverfront Belt",
    "South Docklands",
)


@dataclass(frozen=True)
class NeighbourhoodRecord:
    """Immutable source record loaded from CSV."""

    id: str
    code: str
    name: str
    district: str
    population: int
    area_km2: float
    heat_exposure: float
    public_dependency: float
    daily_demand: int
    parks: int
    shaded_plazas: int
    recycling_facilities: int
    community_gardens: int
    park_capacity: int
    shade_capacity: int
    recycling_capacity: int
    garden_capacity: int
    weekday_hours: float
    weekend_hours: float
    extended_hours_facilities: int
    character: str

    @property
    def total_facilities(self) -> int:
        return (
            self.parks
            + self.shaded_plazas
            + self.recycling_facilities
            + self.community_gardens
        )

    @property
    def density(self) -> int:
        return round(self.population / max(self.area_km2, 0.01))


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def load_neighbourhoods(csv_path: Optional[Path] = None) -> List[NeighbourhoodRecord]:
    """Load and validate neighbourhood records from CSV.

    Confines optional path resolution within the backend data directory when
    relative filenames are passed.
    """
    base_dir = Path(__file__).resolve().parent / "data"
    target = DEFAULT_DATA_PATH if csv_path is None else Path(csv_path).resolve()
    if csv_path is not None:
        # Ensure custom paths passed inside backend context cannot traverse above repo root
        repo_root = Path(__file__).resolve().parent.parent
        if not target.is_relative_to(repo_root):
            raise ValueError("CSV path must stay inside the project workspace.")

    if not target.is_file():
        raise FileNotFoundError(f"Neighbourhood dataset not found at {target}")

    records: List[NeighbourhoodRecord] = []
    with target.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            records.append(
                NeighbourhoodRecord(
                    id=row["id"].strip(),
                    code=row["code"].strip(),
                    name=row["name"].strip(),
                    district=row["district"].strip(),
                    population=int(row["population"]),
                    area_km2=float(row["area_km2"]),
                    heat_exposure=float(row["heat_exposure"]),
                    public_dependency=float(row["public_dependency"]),
                    daily_demand=int(row["daily_demand"]),
                    parks=int(row["parks"]),
                    shaded_plazas=int(row["shaded_plazas"]),
                    recycling_facilities=int(row["recycling_facilities"]),
                    community_gardens=int(row["community_gardens"]),
                    park_capacity=int(row["park_capacity"]),
                    shade_capacity=int(row["shade_capacity"]),
                    recycling_capacity=int(row["recycling_capacity"]),
                    garden_capacity=int(row["garden_capacity"]),
                    weekday_hours=float(row["weekday_hours"]),
                    weekend_hours=float(row["weekend_hours"]),
                    extended_hours_facilities=int(row["extended_hours_facilities"]),
                    character=row["character"].strip(),
                )
            )
    if not records:
        raise ValueError(f"Dataset {base_dir / target.name} contains no rows.")
    return records


def calculate_total_capacity(
    park_cap: int,
    shade_cap: int,
    recycling_cap: int,
    garden_cap: int,
) -> int:
    """Return total daily visitor and drop-off capacity across all 4 facility types."""
    return int(park_cap + shade_cap + recycling_cap + garden_cap)


def calculate_capacity_gap(daily_demand: int, total_capacity: int) -> int:
    """Positive value means unmet daily demand (shortfall); 0 means demand is met."""
    return max(0, int(daily_demand) - int(total_capacity))


def calculate_utilization_pct(daily_demand: int, total_capacity: int) -> float:
    """Demand divided by available capacity, expressed as a percentage."""
    return round((daily_demand / max(total_capacity, 1)) * 100.0, 1)


def calculate_extended_hours_share(
    extended_count: int, total_facilities: int
) -> float:
    """Share of neighbourhood facilities open during extended evening/weekend hours."""
    if total_facilities <= 0:
        return 0.0
    return round(clamp((extended_count / total_facilities) * 100.0, 0.0, 100.0), 1)


def calculate_score_components(
    record: NeighbourhoodRecord,
    total_capacity: int,
    parks: int,
    plazas: int,
    drop_offs: int,
    gardens: int,
    weekday_hours: float,
    weekend_hours: float,
    extended_share_pct: float,
) -> Dict[str, float]:
    """Compute weighted Green Access Score (0-100) and its 4 subscores.

    Weights:
      - 40% Capacity vs Demand Adequacy
      - 22% Facility Mix Diversity
      - 22% Operating Hours Coverage
      - 16% Drop-off Proximity & Heat Resilience
    """
    ratio = total_capacity / max(record.daily_demand, 1)
    capacity_subscore = clamp((ratio / 1.18) * 100.0, 12.0, 100.0)

    present_types = sum(
        1 for count in (parks, plazas, drop_offs, gardens) if count > 0
    )
    density_bonus = clamp(
        ((parks + plazas + drop_offs + gardens) / max(record.population / 5800.0, 1.0))
        * 32.0,
        0.0,
        36.0,
    )
    mix_subscore = clamp(present_types * 16.0 + density_bonus, 10.0, 100.0)

    avg_weekly_hours = (weekday_hours * 5.0 + weekend_hours * 2.0) / 7.0
    hour_level_score = clamp(((avg_weekly_hours - 5.0) / 10.0) * 100.0, 10.0, 100.0)
    hours_subscore = clamp(
        hour_level_score * 0.6 + extended_share_pct * 0.4, 8.0, 100.0
    )

    drop_off_per_20k = drop_offs / max(record.population / 20000.0, 0.5)
    plaza_per_20k = plazas / max(record.population / 20000.0, 0.5)
    raw_access = drop_off_per_20k * 42.0 + plaza_per_20k * 24.0
    heat_factor = (
        0.72 if plazas == 0 else 1.0 / (record.heat_exposure ** 0.35)
    )
    access_subscore = clamp(raw_access * heat_factor + 16.0, 8.0, 100.0)

    composite = (
        capacity_subscore * 0.40
        + mix_subscore * 0.22
        + hours_subscore * 0.22
        + access_subscore * 0.16
    )

    return {
        "access_score": round(clamp(composite, 0.0, 100.0), 1),
        "capacity_subscore": round(capacity_subscore),
        "mix_subscore": round(mix_subscore),
        "hours_subscore": round(hours_subscore),
        "access_subscore": round(access_subscore),
    }


def classify_equity_status(score: float, equity_threshold: float = 68.0) -> EquityStatus:
    """Classify a neighbourhood into Equitable, Moderate, or Underserved."""
    if score >= equity_threshold:
        return "Equitable"
    if score >= equity_threshold - 15.0:
        return "Moderate"
    return "Underserved"


def build_recommendation(
    record: NeighbourhoodRecord,
    access_score: float,
    equity_threshold: float,
    drop_offs: int,
    plazas: int,
    weekend_hours: float,
    utilization_pct: float,
) -> str:
    """Generate a concrete planning action tailored to the neighbourhood's main bottleneck."""
    gap = round(equity_threshold - access_score, 1)
    if drop_offs == 0:
        return (
            f"Install a dedicated drop-off hub immediately to serve "
            f"{record.population / 1000:.1f}k residents lacking walking-range recycling."
        )
    if plazas == 0 and record.heat_exposure >= 1.2:
        return (
            f"Prioritize shaded cooling plazas along arterial stops to offset "
            f"high heat exposure ({record.heat_exposure:.2f}x city mean)."
        )
    if weekend_hours < 8.0 and gap > 0:
        return (
            f"Extend weekend staffing by +{int(round(8.5 - weekend_hours))} hrs/day "
            f"to unlock underutilized capacity for working households."
        )
    if utilization_pct > 105.0:
        return (
            f"Daily demand exceeds capacity by {round(utilization_pct - 100)}%. "
            f"Pair park upgrades with a micro-hub to relieve peak crowding."
        )
    if gap > 0:
        return (
            f"{gap:.1f} pts below target equity threshold. Adding 1 drop-off hub "
            f"or shaded plaza closes most of the remaining deficit."
        )
    if access_score >= equity_threshold + 8.0:
        return (
            "Exceeds target equity benchmark. Maintain schedules and share "
            "maintenance capacity with adjacent high-gap wards."
        )
    return (
        "Meets equity threshold. Monitor seasonal peak demand and maintain "
        "extended weekend operating windows."
    )


def evaluate_neighbourhood(
    record: NeighbourhoodRecord,
    equity_threshold: float = 68.0,
) -> Dict[str, object]:
    """Evaluate a single neighbourhood record at its current/baseline state."""
    total_cap = calculate_total_capacity(
        record.park_capacity,
        record.shade_capacity,
        record.recycling_capacity,
        record.garden_capacity,
    )
    cap_gap = calculate_capacity_gap(record.daily_demand, total_cap)
    utilization = calculate_utilization_pct(record.daily_demand, total_cap)
    ext_share = calculate_extended_hours_share(
        record.extended_hours_facilities, record.total_facilities
    )
    scores = calculate_score_components(
        record=record,
        total_capacity=total_cap,
        parks=record.parks,
        plazas=record.shaded_plazas,
        drop_offs=record.recycling_facilities,
        gardens=record.community_gardens,
        weekday_hours=record.weekday_hours,
        weekend_hours=record.weekend_hours,
        extended_share_pct=ext_share,
    )
    status = classify_equity_status(scores["access_score"], equity_threshold)

    return {
        "id": record.id,
        "code": record.code,
        "name": record.name,
        "district": record.district,
        "population": record.population,
        "area_km2": record.area_km2,
        "density": record.density,
        "heat_exposure": record.heat_exposure,
        "public_dependency": record.public_dependency,
        "daily_demand": record.daily_demand,
        "parks": record.parks,
        "shaded_plazas": record.shaded_plazas,
        "recycling_facilities": record.recycling_facilities,
        "community_gardens": record.community_gardens,
        "park_capacity": record.park_capacity,
        "shade_capacity": record.shade_capacity,
        "recycling_capacity": record.recycling_capacity,
        "garden_capacity": record.garden_capacity,
        "total_facilities": record.total_facilities,
        "total_capacity": total_cap,
        "capacity_gap": cap_gap,
        "utilization_pct": utilization,
        "weekday_hours": record.weekday_hours,
        "weekend_hours": record.weekend_hours,
        "extended_hours_facilities": record.extended_hours_facilities,
        "extended_hours_share": ext_share,
        "access_score": scores["access_score"],
        "equity_gap": round(max(0.0, equity_threshold - scores["access_score"]), 1),
        "capacity_subscore": scores["capacity_subscore"],
        "mix_subscore": scores["mix_subscore"],
        "hours_subscore": scores["hours_subscore"],
        "access_subscore": scores["access_subscore"],
        "status": status,
        "character": record.character,
        "recommendation": build_recommendation(
            record=record,
            access_score=scores["access_score"],
            equity_threshold=equity_threshold,
            drop_offs=record.recycling_facilities,
            plazas=record.shaded_plazas,
            weekend_hours=record.weekend_hours,
            utilization_pct=utilization,
        ),
    }


def compute_kpis(
    evaluated_items: Sequence[Dict[str, object]],
    equity_threshold: float = 68.0,
) -> Dict[str, object]:
    """Aggregate population-weighted KPIs across a collection of evaluated wards."""
    count = len(evaluated_items)
    if count == 0:
        return {
            "neighbourhood_count": 0,
            "total_population": 0,
            "total_demand": 0,
            "total_capacity": 0,
            "total_capacity_gap": 0,
            "avg_access_score": 0.0,
            "underserved_count": 0,
            "moderate_count": 0,
            "equitable_count": 0,
            "underserved_population": 0,
            "extended_hours_share": 0.0,
            "total_drop_offs": 0,
            "total_shaded_plazas": 0,
            "equity_threshold": equity_threshold,
        }

    total_pop = sum(int(i["population"]) for i in evaluated_items)
    total_demand = sum(int(i["daily_demand"]) for i in evaluated_items)
    total_capacity = sum(int(i["total_capacity"]) for i in evaluated_items)
    total_gap = sum(int(i["capacity_gap"]) for i in evaluated_items)
    weighted_score = (
        sum(float(i["access_score"]) * int(i["population"]) for i in evaluated_items)
        / max(total_pop, 1)
    )
    underserved = [i for i in evaluated_items if i["status"] == "Underserved"]
    moderate = [i for i in evaluated_items if i["status"] == "Moderate"]
    equitable = [i for i in evaluated_items if i["status"] == "Equitable"]

    total_fac = sum(int(i["total_facilities"]) for i in evaluated_items)
    total_ext_weighted = sum(
        (float(i["extended_hours_share"]) / 100.0) * int(i["total_facilities"])
        for i in evaluated_items
    )
    ext_share = round((total_ext_weighted / max(total_fac, 1)) * 100.0, 1)

    return {
        "neighbourhood_count": count,
        "total_population": total_pop,
        "total_demand": total_demand,
        "total_capacity": total_capacity,
        "total_capacity_gap": total_gap,
        "avg_access_score": round(weighted_score, 1),
        "underserved_count": len(underserved),
        "moderate_count": len(moderate),
        "equitable_count": len(equitable),
        "underserved_population": sum(int(i["population"]) for i in underserved),
        "extended_hours_share": ext_share,
        "total_drop_offs": sum(int(i["recycling_facilities"]) for i in evaluated_items),
        "total_shaded_plazas": sum(int(i["shaded_plazas"]) for i in evaluated_items),
        "equity_threshold": equity_threshold,
    }


def evaluate_dataset(
    records: Sequence[NeighbourhoodRecord],
    equity_threshold: float = 68.0,
    district: str = "All",
) -> Dict[str, object]:
    """Evaluate all (or district-filtered) neighbourhoods and return items + KPIs."""
    scoped = (
        list(records)
        if district == "All"
        else [r for r in records if r.district == district]
    )
    items = [evaluate_neighbourhood(r, equity_threshold=equity_threshold) for r in scoped]
    return {
        "neighbourhoods": items,
        "kpis": compute_kpis(items, equity_threshold=equity_threshold),
    }


def get_underserved_neighbourhoods(
    records: Sequence[NeighbourhoodRecord],
    equity_threshold: float = 68.0,
) -> List[Dict[str, object]]:
    """Return underserved neighbourhoods sorted from lowest to highest access score."""
    items = [evaluate_neighbourhood(r, equity_threshold=equity_threshold) for r in records]
    return sorted(
        [i for i in items if i["status"] == "Underserved"],
        key=lambda x: float(x["access_score"]),
    )
