"""Reproduce the G51 review experiment in a separate artifact directory."""
from pathlib import Path

from insightflow_ml.cleaning import prepare_events
from insightflow_ml.data_sources import generate_synthetic
from insightflow_ml.features import build_visitor_table
from insightflow_ml.train import train_model


if __name__ == "__main__":
    raw = generate_synthetic(n_visitors=4000, days=60, seed=7, end="2026-11-01T08:00:00Z")
    events, cleaning = prepare_events(raw)
    visitors = build_visitor_table(events)
    out = Path(__file__).resolve().parent / "review_artifacts"
    metadata = train_model(visitors, "synthetic", out_dir=out, seed=42)
    print(cleaning)
    print(metadata["best_model"], metadata["results"][metadata["best_model"]]["test"])
