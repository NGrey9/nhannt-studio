import tempfile
import unittest
from pathlib import Path

from pipeline import normalize_date, parse_amount, process_orders


class TestDataPipeline(unittest.TestCase):
    def test_normalize_date_formats(self) -> None:
        self.assertEqual(normalize_date("2026-11-01"), "2026-11-01")
        self.assertEqual(normalize_date("02/11/2026"), "2026-11-02")
        self.assertEqual(normalize_date("Nov 05, 2026"), "2026-11-05")
        self.assertIsNone(normalize_date("not-a-date"))

    def test_parse_amount_currencies(self) -> None:
        self.assertEqual(parse_amount("$49.50"), (49.5, "USD"))
        self.assertEqual(parse_amount("€120,50"), (120.5, "EUR"))
        self.assertEqual(parse_amount("£140.00"), (140.0, "GBP"))
        self.assertEqual(parse_amount("1,250,000 VND"), (1250000.0, "VND"))

    def test_end_to_end_sample_processing(self) -> None:
        sample = Path(__file__).parent / "sample_raw_orders.csv"
        with tempfile.TemporaryDirectory() as tmp:
            summary = process_orders(sample, Path(tmp))
            self.assertEqual(summary["valid_orders"], 5)
            self.assertEqual(summary["anomalies_flagged"], 4)
            self.assertGreater(summary["total_revenue_usd"], 500.0)
            self.assertTrue((Path(tmp) / "clean_orders.csv").exists())
            self.assertTrue((Path(tmp) / "summary_report.json").exists())


if __name__ == "__main__":
    unittest.main()
