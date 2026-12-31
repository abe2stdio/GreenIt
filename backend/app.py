"""Flask REST API exposing Green Infrastructure Access KPIs, neighbourhood data,
and live scenario simulations with CORS enabled for the React frontend.

Run locally:
    python app.py
"""

from __future__ import annotations

import os
from typing import Any, Tuple

from flask import Flask, jsonify, request
from flask_cors import CORS

from engine import DISTRICTS, evaluate_dataset, evaluate_neighbourhood, load_neighbourhoods
from simulation import VALID_STRATEGIES, run_simulation

ALLOWED_STATUSES = ("Equitable", "Moderate", "Underserved")
ALLOWED_DISTRICTS = ("All", *DISTRICTS)


def create_app() -> Flask:
    app = Flask(__name__)

    raw_origins = os.environ.get(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
    )
    allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

    records = load_neighbourhoods()
    records_by_id = {r.id: r for r in records}

    def parse_float(value: Any, name: str, low: float, high: float, default: float) -> Tuple[float, str | None]:
        if value is None or value == "":
            return default, None
        try:
            num = float(value)
        except (TypeError, ValueError):
            return default, f"Parameter '{name}' must be a valid number."
        if num < low or num > high:
            return default, f"Parameter '{name}' must be between {low} and {high}."
        return num, None

    def parse_int(value: Any, name: str, low: int, high: int, default: int) -> Tuple[int, str | None]:
        if value is None or value == "":
            return default, None
        try:
            num = int(float(value))
        except (TypeError, ValueError):
            return default, f"Parameter '{name}' must be a valid integer."
        if num < low or num > high:
            return default, f"Parameter '{name}' must be between {low} and {high}."
        return num, None

    def parse_district(raw: Any) -> Tuple[str, str | None]:
        district = "All" if raw is None or raw == "" else str(raw).strip()
        if district not in ALLOWED_DISTRICTS:
            return "All", f"Invalid district '{district}'. Allowed: {', '.join(ALLOWED_DISTRICTS)}."
        return district, None

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "neighbourhood_count": len(records),
            "dataset": "synthetic-municipal-v2",
        })

    @app.get("/api/kpis")
    def get_kpis():
        district, err = parse_district(request.args.get("district"))
        if err:
            return jsonify({"error": err}), 400
        threshold, err = parse_float(request.args.get("threshold"), "threshold", 55.0, 85.0, 68.0)
        if err:
            return jsonify({"error": err}), 400

        evaluated = evaluate_dataset(records, equity_threshold=threshold, district=district)
        return jsonify({
            "district": district,
            "kpis": evaluated["kpis"],
        })

    @app.get("/api/neighbourhoods")
    def list_neighbourhoods():
        district, err = parse_district(request.args.get("district"))
        if err:
            return jsonify({"error": err}), 400
        threshold, err = parse_float(request.args.get("threshold"), "threshold", 55.0, 85.0, 68.0)
        if err:
            return jsonify({"error": err}), 400

        status_filter = (request.args.get("status") or "All").strip()
        if status_filter != "All" and status_filter not in ALLOWED_STATUSES:
            return jsonify({"error": f"Invalid status '{status_filter}'."}), 400

        query = (request.args.get("search") or "").strip().lower()[:64]

        evaluated = evaluate_dataset(records, equity_threshold=threshold, district=district)
        items = evaluated["neighbourhoods"]

        if status_filter != "All":
            items = [i for i in items if i["status"] == status_filter]
        if query:
            items = [
                i for i in items
                if query in str(i["name"]).lower()
                or query in str(i["district"]).lower()
                or query in str(i["code"]).lower()
            ]

        return jsonify({
            "count": len(items),
            "district": district,
            "equity_threshold": threshold,
            "neighbourhoods": items,
        })

    @app.get("/api/neighbourhoods/<ward_id>")
    def get_neighbourhood_detail(ward_id: str):
        safe_id = ward_id.strip().lower()
        record = records_by_id.get(safe_id)
        if record is None:
            return jsonify({"error": "Neighbourhood not found."}), 404

        threshold, err = parse_float(request.args.get("threshold"), "threshold", 55.0, 85.0, 68.0)
        if err:
            return jsonify({"error": err}), 400

        return jsonify(evaluate_neighbourhood(record, equity_threshold=threshold))

    @app.route("/api/simulate", methods=["GET", "POST"])
    def simulate():
        source: Any = request.args
        if request.method == "POST":
            payload = request.get_json(silent=True)
            if payload is None or not isinstance(payload, dict):
                return jsonify({"error": "Request body must be a valid JSON object."}), 400
            source = payload

        added_drop_offs, err = parse_int(
            source.get("added_drop_offs", source.get("addedDropOffCenters")),
            "added_drop_offs",
            0,
            24,
            0,
        )
        if err:
            return jsonify({"error": err}), 400

        extended_hours, err = parse_float(
            source.get("extended_hours_boost", source.get("extendedHoursBoost")),
            "extended_hours_boost",
            0.0,
            6.0,
            0.0,
        )
        if err:
            return jsonify({"error": err}), 400

        added_plazas, err = parse_int(
            source.get("added_shaded_plazas", source.get("addedShadedPlazas")),
            "added_shaded_plazas",
            0,
            20,
            0,
        )
        if err:
            return jsonify({"error": err}), 400

        park_upgrade, err = parse_float(
            source.get("park_capacity_upgrade_pct", source.get("parkCapacityUpgradePct")),
            "park_capacity_upgrade_pct",
            0.0,
            40.0,
            0.0,
        )
        if err:
            return jsonify({"error": err}), 400

        threshold, err = parse_float(
            source.get("equity_threshold", source.get("equityThreshold")),
            "equity_threshold",
            55.0,
            85.0,
            68.0,
        )
        if err:
            return jsonify({"error": err}), 400

        strategy = str(
            source.get("allocation_strategy", source.get("allocationStrategy", "equity-first"))
        ).strip()
        if strategy not in VALID_STRATEGIES:
            return jsonify({"error": f"Invalid allocation strategy '{strategy}'."}), 400

        district, err = parse_district(
            source.get("district", source.get("selectedDistrict"))
        )
        if err:
            return jsonify({"error": err}), 400

        result = run_simulation(
            records=records,
            added_drop_offs=added_drop_offs,
            extended_hours_boost=extended_hours,
            added_shaded_plazas=added_plazas,
            park_capacity_upgrade_pct=park_upgrade,
            allocation_strategy=strategy,  # type: ignore[arg-type]
            equity_threshold=threshold,
            district=district,
        )
        return jsonify(result)

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"error": "Method not allowed."}), 405

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
