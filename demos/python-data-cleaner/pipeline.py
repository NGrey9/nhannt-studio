"""
nhannt Studio — Automated Sales & Invoice Data Pipeline (Demo 1)
----------------------------------------------------------------
Demonstrates production-grade Python data cleaning, deduplication,
currency normalization, anomaly detection, and summary report generation.

Usage:
    python pipeline.py --input sample_raw_orders.csv --output-dir output
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from collections import defaultdict
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


CURRENCY_RATES_TO_USD = {
    "USD": 1.0,
    "EUR": 1.08,
    "GBP": 1.27,
    "VND": 0.00004,
}

DATE_FORMATS = (
    "%Y-%m-%d",
    "%d/%m/%Y",
    "%m/%d/%Y",
    "%Y/%m/%d",
    "%b %d, %Y",
)

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


@dataclass
class CleanOrder:
    order_id: str
    order_date: str
    customer_name: str
    customer_email: str
    product: str
    quantity: int
    unit_price_original: float
    currency: str
    total_usd: float
    status: str


def normalize_date(raw: str) -> str | None:
    text = raw.strip()
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(text, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None


def parse_amount(raw: str) -> tuple[float | None, str]:
    text = raw.strip()
    currency = "USD"
    if text.startswith("€") or "EUR" in text.upper():
        currency = "EUR"
    elif text.startswith("£") or "GBP" in text.upper():
        currency = "GBP"
    elif "VND" in text.upper() or "₫" in text:
        currency = "VND"

    cleaned = re.sub(r"[^0-9.,-]", "", text)
    if not cleaned:
        return None, currency

    # Handle European decimal comma (e.g. "1.250,50" -> "1250.50")
    if "," in cleaned and "." in cleaned and cleaned.rfind(",") > cleaned.rfind("."):
        cleaned = cleaned.replace(".", "").replace(",", ".")
    elif cleaned.count(",") == 1 and len(cleaned.split(",")[1]) == 2:
        cleaned = cleaned.replace(",", ".")
    else:
        cleaned = cleaned.replace(",", "")

    try:
        return float(cleaned), currency
    except ValueError:
        return None, currency


def process_orders(input_path: Path, output_dir: Path) -> dict[str, Any]:
    output_dir.mkdir(parents=True, exist_ok=True)

    clean_rows: list[CleanOrder] = []
    anomalies: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    with input_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row_num, row in enumerate(reader, start=2):
            order_id = (row.get("order_id") or "").strip().upper()
            if not order_id:
                anomalies.append({"row": row_num, "reason": "Missing order_id", "raw": row})
                continue

            if order_id in seen_ids:
                anomalies.append({"row": row_num, "order_id": order_id, "reason": "Duplicate order_id"})
                continue

            norm_date = normalize_date(row.get("order_date") or "")
            if not norm_date:
                anomalies.append({"row": row_num, "order_id": order_id, "reason": f"Invalid date: {row.get('order_date')}"})
                continue

            name = " ".join((row.get("customer_name") or "").strip().split()).title()
            email = (row.get("customer_email") or "").strip().lower()
            if not EMAIL_REGEX.match(email):
                anomalies.append({"row": row_num, "order_id": order_id, "reason": f"Invalid email: {email}"})
                continue

            try:
                qty = int((row.get("quantity") or "").strip())
                if qty <= 0:
                    raise ValueError("Non-positive quantity")
            except ValueError:
                anomalies.append({"row": row_num, "order_id": order_id, "reason": f"Invalid quantity: {row.get('quantity')}"})
                continue

            unit_price, detected_currency = parse_amount(row.get("unit_price") or "")
            explicit_currency = (row.get("currency") or "").strip().upper()
            currency = explicit_currency if explicit_currency in CURRENCY_RATES_TO_USD else detected_currency

            if unit_price is None or unit_price < 0:
                anomalies.append({"row": row_num, "order_id": order_id, "reason": f"Invalid unit_price: {row.get('unit_price')}"})
                continue

            rate = CURRENCY_RATES_TO_USD.get(currency, 1.0)
            total_usd = round(qty * unit_price * rate, 2)
            status = (row.get("status") or "pending").strip().lower()
            product = " ".join((row.get("product") or "Unknown").strip().split())

            seen_ids.add(order_id)
            clean_rows.append(
                CleanOrder(
                    order_id=order_id,
                    order_date=norm_date,
                    customer_name=name,
                    customer_email=email,
                    product=product,
                    quantity=qty,
                    unit_price_original=round(unit_price, 2),
                    currency=currency,
                    total_usd=total_usd,
                    status=status,
                )
            )

    clean_csv = output_dir / "clean_orders.csv"
    with clean_csv.open("w", encoding="utf-8", newline="") as f:
        fieldnames = list(CleanOrder.__dataclass_fields__.keys())
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for item in clean_rows:
            writer.writerow(asdict(item))

    revenue_by_product: dict[str, float] = defaultdict(float)
    revenue_by_status: dict[str, float] = defaultdict(float)
    for item in clean_rows:
        revenue_by_product[item.product] = round(revenue_by_product[item.product] + item.total_usd, 2)
        revenue_by_status[item.status] = round(revenue_by_status[item.status] + item.total_usd, 2)

    summary = {
        "processed_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "valid_orders": len(clean_rows),
        "anomalies_flagged": len(anomalies),
        "total_revenue_usd": round(sum(o.total_usd for o in clean_rows), 2),
        "paid_revenue_usd": revenue_by_status.get("paid", 0.0),
        "revenue_by_product": dict(sorted(revenue_by_product.items(), key=lambda kv: kv[1], reverse=True)),
        "revenue_by_status": dict(revenue_by_status),
        "anomalies": anomalies,
    }

    summary_json = output_dir / "summary_report.json"
    summary_json.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="nhannt Studio Automated Order Cleaning Pipeline")
    parser.add_argument("--input", type=Path, default=Path("sample_raw_orders.csv"))
    parser.add_argument("--output-dir", type=Path, default=Path("output"))
    args = parser.parse_args()

    summary = process_orders(args.input, args.output_dir)
    print(f"Processed {summary['valid_orders']} valid orders | Flagged {summary['anomalies_flagged']} anomalies")
    print(f"Total USD: ${summary['total_revenue_usd']:,.2f} | Paid USD: ${summary['paid_revenue_usd']:,.2f}")
    print(f"Outputs written to: {args.output_dir.resolve()}")


if __name__ == "__main__":
    main()
