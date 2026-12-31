"""Scenario simulation engine for Green Infrastructure Access (PS074).

Allocates additional recycling drop-off centers and shaded cooling plazas to
underserved neighbourhoods based on demand gaps, heat exposure, or balanced
district policies, and simulates extended evening/weekend operating hours.
Returns both baseline and proposed results alongside quantified deltas.
"""

from __future__ import annotations

from typing import Dict, List, Literal, Sequence

from engine import (
    NeighbourhoodRecord,
    build_recommendation,
    calculate_capacity_gap,
    calculate_extended_hours_share,
    calculate_score_components,
    calculate_total_capacity,
    calculate_utilization_pct,
    clamp,
    classify_equity_status,
    compute_kpis,
    evaluate_neighbourhood,
)

AllocationStrategy = Literal["equity-first", "demand-weighted", "balanced"]

VALID_STRATEGIES = ("equity-first", "demand-weighted", "balanced")
CAPACITY_PER_DROP_OFF = 1350
CAPACITY_PER_SHADED_PLAZA = 720


def allocate_facilities(
    records: Sequence[NeighbourhoodRecord],
    units: int,
    strategy: AllocationStrategy = "equity-first",
    kind: Literal["drop_off", "plaza"] = "drop_off",
) -> Dict[str, int]:
    """Deterministically allocate discrete new facilities across neighbourhoods."""
    if strategy not in VALID_STRATEGIES:
        raise ValueError(f"Unsupported allocation strategy: {strategy}")
    if units < 0:
        raise ValueError("Allocated facility count cannot be negative.")

    counts: Dict[str, int] = {r.id: 0 for r in records}
    if units == 0 or not records:
        return counts

    unit_capacity = (
        CAPACITY_PER_DROP_OFF if kind == "drop_off" else CAPACITY_PER_SHADED_PLAZA
    )

    for _ in range(units):
        best_id = records[0].id
        best_priority = float("-inf")

        for r in records:
            current = (
                r.recycling_facilities + counts[r.id]
                if kind == "drop_off"
                else r.shaded_plazas + counts[r.id]
            )
            base_cap = calculate_total_capacity(
                r.park_capacity,
                r.shade_capacity,
                r.recycling_capacity,
                r.garden_capacity,
            )
            added_cap = counts[r.id] * unit_capacity
            gap_ratio = max(0.05, 1.15 - (base_cap + added_cap) / max(r.daily_demand, 1))

            if strategy == "equity-first":
                zero_bonus = 1.8 if current == 0 else 1.0
                heat_weight = (
                    (r.heat_exposure ** 2.2)
                    if kind == "plaza"
                    else r.heat_exposure * 0.9
                )
                priority = (
                    gap_ratio * 4.2 * r.public_dependency * heat_weight * zero_bonus
                ) / (1.0 + current * 0.72)
            elif strategy == "demand-weighted":
                priority = (
                    (r.daily_demand / 10000.0)
                    * (1.1 if kind == "drop_off" else r.heat_exposure)
                ) / (1.0 + current * 0.68)
            else:
                district_load = sum(
                    counts[m.id] for m in records if m.district == r.district
                )
                priority = (1.25 + gap_ratio * 1.1) / (
                    1.0 + counts[r.id] * 1.45 + district_load * 0.42
                )

            if priority > best_priority:
                best_priority = priority
                best_id = r.id

        counts[best_id] += 1

    return counts


def run_simulation(
    records: Sequence[NeighbourhoodRecord],
    added_drop_offs: int = 0,
    extended_hours_boost: float = 0.0,
    added_shaded_plazas: int = 0,
    park_capacity_upgrade_pct: float = 0.0,
    allocation_strategy: AllocationStrategy = "equity-first",
    equity_threshold: float = 68.0,
    district: str = "All",
) -> Dict[str, object]:
    """Run a full baseline vs proposed simulation and return structured results."""
    if added_drop_offs < 0 or added_shaded_plazas < 0:
        raise ValueError("Added facility counts must be non-negative.")
    if extended_hours_boost < 0 or extended_hours_boost > 6:
        raise ValueError("Extended hours boost must be between 0 and 6 hours/day.")
    if park_capacity_upgrade_pct < 0 or park_capacity_upgrade_pct > 40:
        raise ValueError("Park capacity upgrade must be between 0% and 40%.")
    if allocation_strategy not in VALID_STRATEGIES:
        raise ValueError(f"Unsupported strategy '{allocation_strategy}'.")

    drop_off_alloc = allocate_facilities(
        records, added_drop_offs, strategy=allocation_strategy, kind="drop_off"
    )
    plaza_alloc = allocate_facilities(
        records, added_shaded_plazas, strategy=allocation_strategy, kind="plaza"
    )

    scoped_records = (
        list(records)
        if district == "All"
        else [r for r in records if r.district == district]
    )

    baseline_items: List[Dict[str, object]] = []
    proposed_items: List[Dict[str, object]] = []
    status_rank = {"Underserved": 0, "Moderate": 1, "Equitable": 2}

    for r in scoped_records:
        base_eval = evaluate_neighbourhood(r, equity_threshold=equity_threshold)
        baseline_items.append(base_eval)

        added_d = drop_off_alloc.get(r.id, 0)
        added_p = plaza_alloc.get(r.id, 0)
        proj_drop_offs = r.recycling_facilities + added_d
        proj_plazas = r.shaded_plazas + added_p
        total_proj_fac = r.total_facilities + added_d + added_p

        proj_weekday_hours = min(
            18.0, round(r.weekday_hours + extended_hours_boost * 0.65, 1)
        )
        proj_weekend_hours = min(
            16.0, round(r.weekend_hours + extended_hours_boost, 1)
        )

        base_weekly_avg = (r.weekday_hours * 5.0 + r.weekend_hours * 2.0) / 7.0
        proj_weekly_avg = (proj_weekday_hours * 5.0 + proj_weekend_hours * 2.0) / 7.0
        hours_multiplier = 1.0 + max(0.0, proj_weekly_avg - base_weekly_avg) * 0.048

        existing_non_ext = max(0, r.total_facilities - r.extended_hours_facilities)
        newly_ext_existing = round(
            existing_non_ext * clamp(extended_hours_boost / 4.2, 0.0, 1.0)
        )
        newly_ext_added = round(
            (added_d + added_p) * clamp(0.45 + extended_hours_boost / 5.5, 0.45, 1.0)
        )
        proj_ext_count = min(
            total_proj_fac,
            r.extended_hours_facilities + newly_ext_existing + newly_ext_added,
        )
        proj_ext_share = calculate_extended_hours_share(proj_ext_count, total_proj_fac)

        park_mult = 1.0 + park_capacity_upgrade_pct / 100.0
        proj_park_cap = round(r.park_capacity * park_mult * hours_multiplier)
        proj_shade_cap = round(
            (r.shade_capacity + added_p * CAPACITY_PER_SHADED_PLAZA) * hours_multiplier
        )
        proj_recycling_cap = round(
            (r.recycling_capacity + added_d * CAPACITY_PER_DROP_OFF) * hours_multiplier
        )
        proj_garden_cap = round(
            r.garden_capacity * (1.0 + (hours_multiplier - 1.0) * 0.7)
        )
        proj_total_cap = calculate_total_capacity(
            proj_park_cap, proj_shade_cap, proj_recycling_cap, proj_garden_cap
        )

        proj_gap = calculate_capacity_gap(r.daily_demand, proj_total_cap)
        proj_util = calculate_utilization_pct(r.daily_demand, proj_total_cap)

        scores = calculate_score_components(
            record=r,
            total_capacity=proj_total_cap,
            parks=r.parks,
            plazas=proj_plazas,
            drop_offs=proj_drop_offs,
            gardens=r.community_gardens,
            weekday_hours=proj_weekday_hours,
            weekend_hours=proj_weekend_hours,
            extended_share_pct=proj_ext_share,
        )
        proj_status = classify_equity_status(scores["access_score"], equity_threshold)

        proposed_items.append(
            {
                "id": r.id,
                "code": r.code,
                "name": r.name,
                "district": r.district,
                "population": r.population,
                "area_km2": r.area_km2,
                "density": r.density,
                "daily_demand": r.daily_demand,
                "added_drop_offs": added_d,
                "added_plazas": added_p,
                "parks": r.parks,
                "shaded_plazas": proj_plazas,
                "recycling_facilities": proj_drop_offs,
                "community_gardens": r.community_gardens,
                "total_facilities": total_proj_fac,
                "park_capacity": proj_park_cap,
                "shade_capacity": proj_shade_cap,
                "recycling_capacity": proj_recycling_cap,
                "garden_capacity": proj_garden_cap,
                "total_capacity": proj_total_cap,
                "capacity_gap": proj_gap,
                "utilization_pct": proj_util,
                "weekday_hours": proj_weekday_hours,
                "weekend_hours": proj_weekend_hours,
                "extended_hours_facilities": proj_ext_count,
                "extended_hours_share": proj_ext_share,
                "access_score": scores["access_score"],
                "score_delta": round(
                    scores["access_score"] - float(base_eval["access_score"]), 1
                ),
                "equity_gap": round(
                    max(0.0, equity_threshold - scores["access_score"]), 1
                ),
                "capacity_subscore": scores["capacity_subscore"],
                "mix_subscore": scores["mix_subscore"],
                "hours_subscore": scores["hours_subscore"],
                "access_subscore": scores["access_subscore"],
                "status": proj_status,
                "status_improved": (
                    status_rank[proj_status] > status_rank[str(base_eval["status"])]
                ),
                "recommendation": build_recommendation(
                    record=r,
                    access_score=scores["access_score"],
                    equity_threshold=equity_threshold,
                    drop_offs=proj_drop_offs,
                    plazas=proj_plazas,
                    weekend_hours=proj_weekend_hours,
                    utilization_pct=proj_util,
                ),
            }
        )

    baseline_kpis = compute_kpis(baseline_items, equity_threshold=equity_threshold)
    proposed_kpis = compute_kpis(proposed_items, equity_threshold=equity_threshold)

    base_cap = int(baseline_kpis["total_capacity"])
    proj_cap = int(proposed_kpis["total_capacity"])
    cap_delta_pct = round(((proj_cap - base_cap) / max(base_cap, 1)) * 100.0, 1)

    drop_offs_scope = int(proposed_kpis["total_drop_offs"]) - int(
        baseline_kpis["total_drop_offs"]
    )
    plazas_scope = int(proposed_kpis["total_shaded_plazas"]) - int(
        baseline_kpis["total_shaded_plazas"]
    )
    parks_scope = sum(r.parks for r in scoped_records)
    proj_fac_scope = sum(int(i["total_facilities"]) for i in proposed_items)

    est_capex_m = round(
        drop_offs_scope * 0.42
        + plazas_scope * 0.34
        + parks_scope * (park_capacity_upgrade_pct / 100.0) * 0.58,
        2,
    )
    est_opex_m = round(
        drop_offs_scope * 0.14
        + plazas_scope * 0.06
        + proj_fac_scope * extended_hours_boost * 0.018,
        2,
    )
    recycling_lift_tons = round(
        drop_offs_scope * 640
        + int(baseline_kpis["total_drop_offs"]) * extended_hours_boost * 68
        + drop_offs_scope * extended_hours_boost * 42
    )
    residents_lifted = max(
        0,
        int(baseline_kpis["underserved_population"])
        - int(proposed_kpis["underserved_population"]),
    )

    return {
        "parameters": {
            "added_drop_offs": added_drop_offs,
            "extended_hours_boost": extended_hours_boost,
            "added_shaded_plazas": added_shaded_plazas,
            "park_capacity_upgrade_pct": park_capacity_upgrade_pct,
            "allocation_strategy": allocation_strategy,
            "equity_threshold": equity_threshold,
            "district": district,
        },
        "baseline": {
            "kpis": baseline_kpis,
            "neighbourhoods": baseline_items,
        },
        "proposed": {
            "kpis": proposed_kpis,
            "neighbourhoods": proposed_items,
        },
        "deltas": {
            "capacity_added": proj_cap - base_cap,
            "capacity_delta_pct": cap_delta_pct,
            "capacity_gap_reduced": int(baseline_kpis["total_capacity_gap"])
            - int(proposed_kpis["total_capacity_gap"]),
            "avg_score_delta": round(
                float(proposed_kpis["avg_access_score"])
                - float(baseline_kpis["avg_access_score"]),
                1,
            ),
            "underserved_delta": int(proposed_kpis["underserved_count"])
            - int(baseline_kpis["underserved_count"]),
            "extended_hours_share_delta": round(
                float(proposed_kpis["extended_hours_share"])
                - float(baseline_kpis["extended_hours_share"]),
                1,
            ),
            "residents_lifted": residents_lifted,
            "estimated_capex_m": est_capex_m,
            "estimated_annual_opex_m": est_opex_m,
            "annual_recycling_lift_tons": recycling_lift_tons,
        },
    }
