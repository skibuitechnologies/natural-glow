"""
Nature Glow Family Salon — Local Python Print Bridge

Security architecture:
- Initiates authenticated outbound HTTPS polling to the hosted Laravel API
  using X-Printer-Token so NO unauthenticated local print server is exposed
  to the public internet.
- Tracks processed job UIDs in memory to guarantee duplicate-job protection.
- Exposes a localhost-only (127.0.0.1) status endpoint for salon diagnostics.
"""

from __future__ import annotations

import json
import logging
import threading
import time
from pathlib import Path
from typing import Any

import requests
from flask import Flask, jsonify

from printer_service import discover_windows_printers, execute_print_job

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
log = logging.getLogger("natureglow.bridge")

CONFIG_PATH = Path(__file__).with_name("config.json")
app = Flask(__name__)

state: dict[str, Any] = {
    "status": "starting",
    "last_poll_at": None,
    "last_error": None,
    "confirmed_count": 0,
    "failed_count": 0,
    "processed_uids": set(),
}


def load_config() -> dict[str, Any]:
    if not CONFIG_PATH.exists():
        log.warning("config.json not found — copy config.example.json to config.json and set pairing_token.")
        return {}
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def report_status(cfg: dict[str, Any], job_uid: str, status: str, error_msg: str | None = None) -> None:
    url = f"{cfg['api_base_url'].rstrip('/')}/print-bridge/jobs/{job_uid}/status"
    try:
        requests.post(
            url,
            headers={"X-Printer-Token": cfg["pairing_token"]},
            json={"status": status, "error_message": error_msg},
            timeout=10,
            verify=cfg.get("verify_tls", True),
        )
    except Exception as exc:
        log.error("Failed to report job %s status: %s", job_uid, exc)


def poll_loop() -> None:
    while True:
        cfg = load_config()
        interval = max(2, int(cfg.get("poll_interval_seconds", 3)))
        if not cfg.get("api_base_url") or not cfg.get("pairing_token") or "REPLACE_WITH" in cfg.get("pairing_token", ""):
            state["status"] = "unconfigured"
            time.sleep(interval)
            continue

        try:
            url = f"{cfg['api_base_url'].rstrip('/')}/print-bridge/jobs"
            resp = requests.get(
                url,
                headers={"X-Printer-Token": cfg["pairing_token"]},
                timeout=12,
                verify=cfg.get("verify_tls", True),
            )
            state["last_poll_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
            if resp.status_code != 200:
                state["status"] = "error"
                state["last_error"] = f"HTTP {resp.status_code}: {resp.text[:160]}"
                time.sleep(interval)
                continue

            state["status"] = "online"
            state["last_error"] = None
            jobs = resp.json().get("jobs", [])
            for job in jobs:
                uid = job.get("job_uid")
                if not uid or uid in state["processed_uids"]:
                    continue
                try:
                    execute_print_job(job, cfg)
                    state["processed_uids"].add(uid)
                    state["confirmed_count"] += 1
                    report_status(cfg, uid, "confirmed")
                    log.info("Confirmed print job %s", uid)
                except Exception as exc:
                    state["failed_count"] += 1
                    state["last_error"] = str(exc)
                    report_status(cfg, uid, "failed", str(exc)[:480])
                    log.error("Print job %s failed: %s", uid, exc)
        except Exception as exc:
            state["status"] = "offline"
            state["last_error"] = str(exc)
            log.warning("Poll failed (will retry): %s", exc)

        time.sleep(interval)


@app.route("/status")
def local_status():
    return jsonify(
        {
            "status": state["status"],
            "last_poll_at": state["last_poll_at"],
            "last_error": state["last_error"],
            "confirmed_count": state["confirmed_count"],
            "failed_count": state["failed_count"],
            "windows_printers": discover_windows_printers(),
        }
    )


if __name__ == "__main__":
    cfg = load_config()
    port = int(cfg.get("local_status_port", 19100))
    worker = threading.Thread(target=poll_loop, daemon=True)
    worker.start()
    log.info("Nature Glow Print Bridge listening locally on http://127.0.0.1:%d/status", port)
    app.run(host="127.0.0.1", port=port, debug=False)
