"""
Thermal printer hardware abstraction supporting:
- Windows printer spooler (USB/installed driver)
- ESC/POS direct Wi-Fi / LAN socket (commonly TCP port 9100)
- Receipt width formatting for 58mm (32 chars) and 80mm (48 chars)
- Paper cutting where supported
"""

from __future__ import annotations

import logging
import socket
import sys
from typing import Any

log = logging.getLogger("natureglow.printer")


def discover_windows_printers() -> list[str]:
    if sys.platform != "win32":
        return []
    try:
        import win32print  # type: ignore

        flags = win32print.PRINTER_ENUM_LOCAL | win32print.PRINTER_ENUM_CONNECTIONS
        return [p[2] for p in win32print.EnumPrinters(flags)]
    except Exception as exc:
        log.warning("Windows printer discovery unavailable: %s", exc)
        return []


def format_receipt_text(job: dict[str, Any], paper_width: str = "80mm") -> str:
    cols = 32 if paper_width == "58mm" else 48
    sep = "-" * cols
    payload = job.get("payload", {})

    if job.get("job_type") == "test":
        return "\n".join(
            [
                "NATURE GLOW FAMILY SALON".center(cols),
                "A Family Salon With a Natural Touch".center(cols),
                sep,
                "PRINTER TEST OK".center(cols),
                str(payload.get("timestamp", "")).center(cols),
                sep,
                "\n\n\n",
            ]
        )

    inv = payload.get("invoice", {})
    biz = inv.get("business_snapshot") or {}
    lines = [
        str(biz.get("business_name", "Nature Glow Family Salon")).center(cols),
        "A Family Salon With a Natural Touch".center(cols),
        str(biz.get("phone_primary", "+91 79044 17284")).center(cols),
    ]
    if biz.get("address"):
        lines.append(str(biz["address"]).center(cols))
    if inv.get("tax_enabled") and biz.get("gstin"):
        lines.append(f"GSTIN: {biz['gstin']}".center(cols))
    lines.append(sep)
    lines.append(f"Bill: {inv.get('invoice_number', '')}")
    lines.append(f"Date: {str(inv.get('billed_at', ''))[:19].replace('T', ' ')}")
    if inv.get("customer_name_snapshot"):
        lines.append(f"Cust: {inv['customer_name_snapshot']}")
    if inv.get("customer_phone_snapshot"):
        lines.append(f"Ph:   {inv['customer_phone_snapshot']}")
    lines.append(sep)

    for item in inv.get("items", []):
        name = str(item.get("name_snapshot", ""))
        if item.get("variant_snapshot"):
            name = f"{name} ({item['variant_snapshot']})"
        qty = item.get("quantity", 1)
        total = f"Rs.{float(item.get('line_total', 0)):.2f}"
        label = f"{qty}x {name}"
        if len(label) + len(total) + 1 > cols:
            lines.append(label[:cols])
            lines.append(total.rjust(cols))
        else:
            lines.append(label + " " * (cols - len(label) - len(total)) + total)

    lines.append(sep)

    def kv(k: str, v: str) -> str:
        return k + " " * max(1, cols - len(k) - len(v)) + v

    lines.append(kv("Subtotal", f"Rs.{float(inv.get('subtotal', 0)):.2f}"))
    if float(inv.get("discount_total", 0)) > 0:
        lines.append(kv("Discount", f"-Rs.{float(inv['discount_total']):.2f}"))
    if inv.get("tax_enabled") and float(inv.get("tax_amount", 0)) > 0:
        lines.append(kv(f"Tax ({inv.get('tax_rate', 0)}%)", f"Rs.{float(inv['tax_amount']):.2f}"))
    lines.append(sep)
    lines.append(kv("GRAND TOTAL", f"Rs.{float(inv.get('grand_total', 0)):.2f}"))
    lines.append(kv(f"Paid ({str(inv.get('payment_method', 'cash')).upper()})", f"Rs.{float(inv.get('amount_received', 0)):.2f}"))
    if float(inv.get("change_returned", 0)) > 0:
        lines.append(kv("Change", f"Rs.{float(inv['change_returned']):.2f}"))
    lines.append(sep)
    lines.append(str(biz.get("footer_message", "Thank you for visiting!")).center(cols))
    lines.append("\n\n\n")
    return "\n".join(lines)


def print_via_windows_spooler(printer_name: str, raw_bytes: bytes) -> None:
    if sys.platform != "win32":
        raise RuntimeError("Windows spooler printing is only available on Windows.")
    import win32print  # type: ignore

    target = printer_name or win32print.GetDefaultPrinter()
    handle = win32print.OpenPrinter(target)
    try:
        win32print.StartDocPrinter(handle, 1, ("NatureGlow Receipt", None, "RAW"))
        try:
            win32print.StartPagePrinter(handle)
            win32print.WritePrinter(handle, raw_bytes)
            win32print.EndPagePrinter(handle)
        finally:
            win32print.EndDocPrinter(handle)
    finally:
        win32print.ClosePrinter(handle)


def print_via_lan(ip_address: str, port: int, raw_bytes: bytes, timeout: float = 6.0) -> None:
    if not ip_address:
        raise ValueError("LAN/Wi-Fi printer IP address is not configured.")
    with socket.create_connection((ip_address, int(port)), timeout=timeout) as sock:
        sock.sendall(raw_bytes)


def execute_print_job(job: dict[str, Any], cfg: dict[str, Any]) -> None:
    printer_cfg = (job.get("payload") or {}).get("printer") or {}
    conn_type = printer_cfg.get("connection_type") or cfg.get("connection_type", "usb_spooler")
    paper_width = job.get("paper_width") or printer_cfg.get("paper_width") or cfg.get("default_paper_width", "80mm")
    encoding = printer_cfg.get("encoding") or cfg.get("encoding", "utf-8")
    auto_cut = printer_cfg.get("auto_cut", cfg.get("auto_cut", True))

    text = format_receipt_text(job, paper_width=paper_width)
    # ESC @ init + receipt text + optional partial cut (GS V 66 0)
    raw = b"\x1b@" + text.encode(encoding, errors="replace")
    if auto_cut:
        raw += b"\x1dV\x42\x00"

    if conn_type == "lan_wifi":
        ip = printer_cfg.get("ip_address") or cfg.get("lan_ip", "")
        port = int(printer_cfg.get("port") or cfg.get("lan_port", 9100))
        print_via_lan(ip, port, raw)
    else:
        win_name = printer_cfg.get("windows_printer_name") or cfg.get("windows_printer_name", "")
        print_via_windows_spooler(win_name, raw)
