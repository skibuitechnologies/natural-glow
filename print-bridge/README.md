# Nature Glow Family Salon — Local Printer Bridge

Runs on the salon's Windows billing computer and connects USB / Windows-spooler or Wi-Fi/LAN thermal printers (58 mm / 80 mm ESC/POS) to the cloud-hosted Laravel backend via authenticated outbound HTTPS polling.

## Windows Setup

1. Install Python 3.10+.
2. Open PowerShell in `print-bridge/` and install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Copy `config.example.json` to `config.json`.
4. In the Nature Glow Admin Dashboard → **Printer Settings**, register your printer and copy the **Pairing Token** into `config.json`.
5. Set `api_base_url` to your Hostinger domain (e.g., `https://natureglow.example/api/v1`).
6. Run the bridge:
   ```powershell
   python app.py
   ```
7. Check local diagnostics at `http://127.0.0.1:19100/status`.
8. Optionally add a Windows Task Scheduler entry or Startup shortcut pointing to `pythonw.exe app.py` so it starts automatically when the billing PC boots.

> **Compatibility Note:** Test printing must be verified against the salon's actual thermal printer model once supplied. If the bridge is offline, the POS dashboard automatically provides a browser print fallback and A4/thermal PDF download.
