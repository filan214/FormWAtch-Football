"""Tests for the season-catalog guards in ingest (PRD §9.1).

soccerdata caches Understat's season catalog (``leagues.json``) forever, so
a cache restored from a previous season hides the new one and the run
silently re-ingests old data. These tests cover the cache refresh and the
loud failure when a requested season is still missing — no network access.
"""

import json
from datetime import date
from types import SimpleNamespace

import pandas as pd
import pytest

from src.ingest import (
    SourceUnavailable,
    check_seasons_available,
    purge_non_json_cache,
    read_season_catalog,
    refresh_season_index,
)


def test_refresh_drops_cached_catalog_only(tmp_path) -> None:
    (tmp_path / "leagues.json").write_text("{}")
    (tmp_path / "league_1_season_2025.json").write_text("{}")

    refresh_season_index(SimpleNamespace(data_dir=tmp_path))

    assert not (tmp_path / "leagues.json").exists()
    # completed-season pages stay cached — only the catalog must refresh
    assert (tmp_path / "league_1_season_2025.json").exists()


def test_refresh_tolerates_empty_cache(tmp_path) -> None:
    refresh_season_index(SimpleNamespace(data_dir=tmp_path))  # no raise


def test_all_requested_seasons_available() -> None:
    check_seasons_available(
        ["2025-26", "2026-27"], ["2025-26", "2026-27"], today=date(2026, 10, 20)
    )


def test_missing_current_season_after_kickoff_window_fails() -> None:
    # The Oct 2026 incident: catalog listed only 2025-26, run "succeeded"
    with pytest.raises(RuntimeError, match="2026-27"):
        check_seasons_available(
            ["2025-26", "2026-27"], ["2024-25", "2025-26"], today=date(2026, 10, 20)
        )


def test_missing_current_season_in_august_is_tolerated() -> None:
    # Understat lists a season only once its first matches exist
    check_seasons_available(
        ["2025-26", "2026-27"], ["2024-25", "2025-26"], today=date(2026, 8, 10)
    )


def test_missing_previous_season_always_fails() -> None:
    with pytest.raises(RuntimeError, match="2025-26"):
        check_seasons_available(
            ["2025-26", "2026-27"], ["2026-27"], today=date(2026, 8, 10)
        )


# --- Understat outage handling (Nov 2026: every URL served an HTML page) ---

OUTAGE_PAGE = b"<!DOCTYPE html><html><body>We will come back soon</body></html>"


def test_purge_removes_html_and_empty_cache_files_only(tmp_path) -> None:
    (tmp_path / "league_1_season_2026.json").write_bytes(OUTAGE_PAGE)
    (tmp_path / "match_1.json").write_bytes(b"")
    (tmp_path / "match_2.json").write_bytes(b'  {"rosters": {}}')
    (tmp_path / "players.json").write_bytes(b"[1, 2]")

    assert purge_non_json_cache(tmp_path) == 2

    assert sorted(p.name for p in tmp_path.iterdir()) == ["match_2.json", "players.json"]


def test_unreadable_catalog_raises_source_unavailable_and_purges(tmp_path) -> None:
    (tmp_path / "leagues.json").write_bytes(OUTAGE_PAGE)

    def read_seasons():
        raise json.JSONDecodeError("Expecting value", "", 0)

    understat = SimpleNamespace(data_dir=tmp_path, read_seasons=read_seasons)

    with pytest.raises(SourceUnavailable, match="JSONDecodeError"):
        read_season_catalog(understat)
    assert not (tmp_path / "leagues.json").exists()


def test_catalog_seasons_are_normalized() -> None:
    frame = pd.DataFrame(
        {"league": ["ENG-Premier League"] * 2, "season": ["2526", "2627"]}
    ).set_index(["league", "season"])
    understat = SimpleNamespace(read_seasons=lambda: frame)

    assert read_season_catalog(understat) == ["2025-26", "2026-27"]


def test_source_outage_logs_skipped_run_and_exits_cleanly(monkeypatch, capsys) -> None:
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_KEY", "test-key")
    from src import main as pipeline_main

    def offline(_seasons):
        raise SourceUnavailable("Understat season catalog unavailable")

    logged = []
    monkeypatch.setattr(pipeline_main, "fetch_epl_stats", offline)
    monkeypatch.setattr(
        pipeline_main.db, "log_pipeline_run", lambda *args: logged.append(args)
    )

    pipeline_main.main()  # no raise -> workflow step exits 0

    assert len(logged) == 1
    _, _, status, matchweek, rows, anomalies = logged[0]
    assert (status, matchweek, rows, anomalies) == ("skipped", None, 0, 0)
    assert "::warning title=Understat unavailable::" in capsys.readouterr().out


def test_other_failures_still_fail_the_run(monkeypatch) -> None:
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_KEY", "test-key")
    from src import main as pipeline_main

    def broken(_seasons):
        raise RuntimeError("Could not resolve column for 'xg'")

    logged = []
    monkeypatch.setattr(pipeline_main, "fetch_epl_stats", broken)
    monkeypatch.setattr(
        pipeline_main.db, "log_pipeline_run", lambda *args: logged.append(args)
    )

    with pytest.raises(RuntimeError, match="resolve column"):
        pipeline_main.main()
    assert logged[0][2] == "failed"
