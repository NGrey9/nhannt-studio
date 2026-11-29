# Automated Order & Revenue Data Pipeline

Built by **nhannt Studio** — demonstrates zero-dependency Python ETL for cleaning messy multi-currency sales spreadsheets, catching anomalies, and generating structured reports.

## Features
- Multi-format date normalization (`YYYY-MM-DD`, `DD/MM/YYYY`, `Mon DD, YYYY`, etc.)
- Multi-currency parsing (`USD`, `EUR`, `GBP`, `VND`) including European comma decimals
- Duplicate `order_id` detection and email/quantity validation
- Structured `clean_orders.csv` + executive `summary_report.json` output
- Full `unittest` coverage

## Quick Start
```bash
python pipeline.py --input sample_raw_orders.csv --output-dir output
python -m unittest test_pipeline.py -v
```
