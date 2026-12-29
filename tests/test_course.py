"""Integration contract: uses the real dependency, no engine mocks or copied data."""
import os
import unittest
from pathlib import Path

from course import build_course, render_course


class ClassroomContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        path = os.environ.get("QUANT_PLATFORM_ROOT")
        cls.course = build_course(replay=True, platform_root=Path(path) if path else None)

    def test_synthetic_guardrails(self):
        self.assertEqual(self.course["mode"], "SYNTHETIC_ONLY")
        self.assertFalse(self.course["execution_allowed"])
        self.assertTrue(self.course["not_investment_advice"])
        self.assertEqual(self.course["actual_cost"], "UNKNOWN")
        self.assertEqual(self.course["future_return_label"], "UNKNOWN")
        self.assertEqual(self.course["risk_overlay"], "DISABLED")

    def test_rule_change(self):
        self.assertEqual(self.course["status_changes"], [
            {"axis":"L","before":"LIQUIDITY_STRESS","after":"NO_EXTREME"}
        ])
        d = self.course["evidence"]
        self.assertEqual(len(d["before_axes"]), 5)
        self.assertEqual(d["what_did_not_change"], ["SYNTHETIC_X", "REGISTRY", "NO_EXECUTION"])
        self.assertNotEqual(*d["snapshots"])
        self.assertNotEqual(d["old_profile_sha"], d["new_profile_sha"])

    def test_fee_is_only_arithmetic(self):
        fees = self.course["fee_arithmetic"]
        self.assertEqual(fees["kind"], "HYPOTHETICAL_ARITHMETIC_NOT_BACKTEST")
        self.assertEqual([row["fee"] for row in fees["rows"]], [3.0, 6.0])
        self.assertEqual([row["difference_after_one_fee"] for row in fees["rows"]], [2.0, -1.0])

    def test_replay_not_new_sample(self):
        self.assertEqual(self.course["replay"], {"performed":True,"equal":True,"independent_sample":False})
        self.assertEqual(self.course["research_plan"]["ordered_stages"], ["TRAIN","VALIDATE","FREEZE","FINAL_UNSEEN_TEST"])
        self.assertIn("UNKNOWN", render_course(self.course))


if __name__ == "__main__":
    unittest.main()
