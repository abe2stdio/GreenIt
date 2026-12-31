"""Unit tests for the Green Infrastructure Access calculation and simulation engine.

Runs cleanly with either:
    python3 -m unittest discover -s backend/tests -v
or:
    pytest backend/tests -v
"""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from engine import (
    calculate_capacity_gap,
    calculate_extended_hours_share,
    calculate_total_capacity,
    classify_equity_status,
    evaluate_dataset,
    get_underserved_neighbourhoods,
    load_neighbourhoods,
)
from simulation import allocate_facilities, run_simulation


class TestAccessibilityEngine(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.records = load_neighbourhoods()

    def test_dataset_has_20_neighbourhoods_and_underserved_areas(self) -> None:
        self.assertEqual(len(self.records), 20)
        ids = {r.id for r in self.records}
        self.assertEqual(len(ids), 20)
        underserved = get_underserved_neighbourhoods(self.records, equity_threshold=68.0)
        self.assertGreaterEqual(len(underserved), 4)
        for item in underserved:
            self.assertEqual(item["status"], "Underserved")
            self.assertLess(float(item["access_score"]), 53.0)

    def test_capacity_gap_and_extended_hours_helpers(self) -> None:
        self.assertEqual(calculate_total_capacity(1000, 500, 400, 100), 2000)
        self.assertEqual(calculate_capacity_gap(2600, 2000), 600)
        self.assertEqual(calculate_capacity_gap(1800, 2000), 0)
        self.assertEqual(calculate_extended_hours_share(3, 6), 50.0)
        self.assertEqual(calculate_extended_hours_share(0, 0), 0.0)

    def test_equity_status_classification(self) -> None:
        self.assertEqual(classify_equity_status(72.0, 68.0), "Equitable")
        self.assertEqual(classify_equity_status(68.0, 68.0), "Equitable")
        self.assertEqual(classify_equity_status(60.0, 68.0), "Moderate")
        self.assertEqual(classify_equity_status(45.0, 68.0), "Underserved")

    def test_all_scores_stay_within_0_to_100(self) -> None:
        evaluated = evaluate_dataset(self.records, equity_threshold=68.0)
        for ward in evaluated["neighbourhoods"]:
            score = float(ward["access_score"])
            self.assertGreaterEqual(score, 0.0)
            self.assertLessEqual(score, 100.0)
            self.assertGreaterEqual(int(ward["capacity_gap"]), 0)

    def test_baseline_zero_change_identity(self) -> None:
        result = run_simulation(self.records)
        self.assertEqual(result["deltas"]["capacity_added"], 0)
        self.assertEqual(result["deltas"]["avg_score_delta"], 0.0)
        self.assertEqual(result["deltas"]["underserved_delta"], 0)
        self.assertEqual(
            result["baseline"]["kpis"]["total_capacity"],
            result["proposed"]["kpis"]["total_capacity"],
        )

    def test_adding_drop_offs_targets_underserved_zero_hub_wards(self) -> None:
        alloc = allocate_facilities(self.records, units=4, strategy="equity-first", kind="drop_off")
        self.assertEqual(sum(alloc.values()), 4)
        # Wards with zero baseline recycling drop-offs should receive immediate priority
        self.assertGreater(alloc["south-docklands"], 0)
        self.assertGreater(alloc["seaport-east"], 0)

    def test_adding_facilities_consistently_improves_access_and_reduces_gap(self) -> None:
        sim_small = run_simulation(self.records, added_drop_offs=4)
        sim_large = run_simulation(self.records, added_drop_offs=12)

        self.assertGreater(
            sim_small["proposed"]["kpis"]["total_capacity"],
            sim_small["baseline"]["kpis"]["total_capacity"],
        )
        self.assertGreater(
            sim_large["proposed"]["kpis"]["total_capacity"],
            sim_small["proposed"]["kpis"]["total_capacity"],
        )
        self.assertGreater(
            sim_large["proposed"]["kpis"]["avg_access_score"],
            sim_small["proposed"]["kpis"]["avg_access_score"],
        )
        self.assertLessEqual(
            sim_large["proposed"]["kpis"]["total_capacity_gap"],
            sim_small["proposed"]["kpis"]["total_capacity_gap"],
        )
        self.assertLessEqual(
            sim_large["proposed"]["kpis"]["underserved_count"],
            sim_small["baseline"]["kpis"]["underserved_count"],
        )

        # No single ward should ever drop in score when adding facilities
        base_map = {n["id"]: n["access_score"] for n in sim_large["baseline"]["neighbourhoods"]}
        for ward in sim_large["proposed"]["neighbourhoods"]:
            self.assertGreaterEqual(float(ward["access_score"]), float(base_map[ward["id"]]))

    def test_extending_hours_improves_share_capacity_and_score(self) -> None:
        sim_2h = run_simulation(self.records, extended_hours_boost=2.0)
        sim_5h = run_simulation(self.records, extended_hours_boost=5.0)

        self.assertGreater(
            sim_2h["proposed"]["kpis"]["extended_hours_share"],
            sim_2h["baseline"]["kpis"]["extended_hours_share"],
        )
        self.assertGreater(
            sim_5h["proposed"]["kpis"]["extended_hours_share"],
            sim_2h["proposed"]["kpis"]["extended_hours_share"],
        )
        self.assertGreater(
            sim_5h["proposed"]["kpis"]["avg_access_score"],
            sim_2h["proposed"]["kpis"]["avg_access_score"],
        )
        self.assertGreater(
            sim_5h["proposed"]["kpis"]["total_capacity"],
            sim_2h["proposed"]["kpis"]["total_capacity"],
        )

    def test_combined_plan_outperforms_individual_interventions(self) -> None:
        hubs_only = run_simulation(self.records, added_drop_offs=10)
        hours_only = run_simulation(self.records, extended_hours_boost=4.0)
        combined = run_simulation(
            self.records,
            added_drop_offs=10,
            extended_hours_boost=4.0,
            added_shaded_plazas=8,
            park_capacity_upgrade_pct=20.0,
        )

        self.assertGreater(
            combined["proposed"]["kpis"]["avg_access_score"],
            hubs_only["proposed"]["kpis"]["avg_access_score"],
        )
        self.assertGreater(
            combined["proposed"]["kpis"]["avg_access_score"],
            hours_only["proposed"]["kpis"]["avg_access_score"],
        )
        self.assertGreater(combined["deltas"]["residents_lifted"], 0)

    def test_district_filter_and_validation(self) -> None:
        docklands = run_simulation(
            self.records, added_drop_offs=6, district="South Docklands"
        )
        self.assertEqual(docklands["proposed"]["kpis"]["neighbourhood_count"], 5)
        for ward in docklands["proposed"]["neighbourhoods"]:
            self.assertEqual(ward["district"], "South Docklands")

        with self.assertRaises(ValueError):
            run_simulation(self.records, added_drop_offs=-1)
        with self.assertRaises(ValueError):
            run_simulation(self.records, extended_hours_boost=10.0)
        with self.assertRaises(ValueError):
            run_simulation(self.records, allocation_strategy="invalid")  # type: ignore[arg-type]

    def test_raising_equity_threshold_never_decreases_underserved_count(self) -> None:
        low = evaluate_dataset(self.records, equity_threshold=58.0)["kpis"]
        high = evaluate_dataset(self.records, equity_threshold=80.0)["kpis"]
        self.assertGreaterEqual(int(high["underserved_count"]), int(low["underserved_count"]))


if __name__ == "__main__":
    unittest.main()
