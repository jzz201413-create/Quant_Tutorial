"""Read-only classroom entry. Reuses the shared MarketExpert demo and engine."""
from __future__ import annotations

import argparse
import json
import platform
from importlib.metadata import PackageNotFoundError, version

from pathlib import Path
import sys


def get_demo(platform_root=None):
    """Resolve only an explicitly selected source tree or installed public package."""
    expected = None
    if platform_root is not None:
        src = Path(platform_root).expanduser().resolve() / "src"
        expected = src / "quant_platform" / "market_expert" / "tutorial" / "demo.py"
        if not expected.is_file():
            raise RuntimeError("Expected Quant_Platform src/quant_platform/market_expert/tutorial/demo.py. Select a compatible checkout; see README.")
        sys.path.insert(0, str(src))
    try:
        from quant_platform.market_expert.tutorial import demo as module
    except ImportError as exc:
        raise RuntimeError("Quant_Platform MarketExpert or its dependencies are missing. Use the Platform Python environment and see README.") from exc
    if expected is not None and Path(module.__file__).resolve() != expected.resolve():
        raise RuntimeError("Imported MarketExpert is not the explicitly selected checkout. Start a clean Python process.")
    if not callable(getattr(module, "demo", None)):
        raise RuntimeError("Incompatible Platform demo interface.")
    return module.demo

NOTICE = "SYNTHETIC_ONLY — no returns, real cost or actual execution; not investment advice."


def build_course(*, replay=False, platform_root=None):
    demo = get_demo(platform_root)
    result = demo()
    d = result["differences"]
    before, after = d["before_axes"], d["after_axes"]
    status_changes = [
        {"axis": a["id"], "before": a["status"], "after": b["status"]}
        for a, b in zip(before, after, strict=True)
        if a["status"] != b["status"]
    ]
    if result["mode"] != "SYNTHETIC_ONLY" or not d["not_advice"]:
        raise RuntimeError("Classroom requires the shared synthetic-only demo.")
    if d["observed_risk_exposure_change"] != "DISABLED" or d["observed_cost_proxy_change_or_unknown"] != "UNKNOWN":
        raise RuntimeError("Classroom refuses actual execution or cost claims.")
    if [a["id"] for a in before] != [b["id"] for b in after]:
        raise RuntimeError("Axis identity differs across classroom profiles.")
    fees = [
        dict(row, hypothetical_gross=5, difference_after_one_fee=5-row["fee"])
        for row in result["counterfactual_fee"]
    ]
    versions = {}
    for package in ("numpy", "scikit-learn"):
        try:
            versions[package] = version(package)
        except PackageNotFoundError:
            versions[package] = "UNKNOWN"
    return {
        "mode": result["mode"], "notice": NOTICE, "execution_allowed": False,
        "not_investment_advice": True, "actual_cost": "UNKNOWN",
        "future_return_label": "UNKNOWN", "risk_overlay": "DISABLED",
        "evidence": d,
        "status_changes": status_changes,
        "isolated_percentile_exercise": result["isolated_percentile_exercise"],
        "fee_arithmetic": {
            "kind": "HYPOTHETICAL_ARITHMETIC_NOT_BACKTEST",
            "excluded": "exit fee, statutory tax, slippage, actual fills",
            "rows": fees,
        },
        "research_plan": {
            "kind": "UNTESTED_NO_REAL_DATA",
            "ordered_stages": ["TRAIN", "VALIDATE", "FREEZE", "FINAL_UNSEEN_TEST"],
            "gap": "Keep label outcomes strictly inside each split; no overlap or future availability leakage.",
            "stop": "No predeclared incremental effect, or insufficient trade/cost evidence: stop or register a genuinely new independent sample.",
        },
        "environment": {"python": platform.python_version(), "dependencies": versions},
        "replay": {"performed": replay, "equal": (result == demo()) if replay else None,
                   "independent_sample": False},
    }


def render_course(course):
    d = course["evidence"]
    lines = [
        "# MarketExpert 研究课堂",
        course["notice"],
        "",
        "## 1. 五轴与敏感性（非预测）",
        "|轴|原版|改版|", "|---|---|---|",
    ]
    for a, b in zip(d["before_axes"], d["after_axes"], strict=True):
        lines.append(f'|{a["id"]}|{a["status"]}|{b["status"]}|')
    lines.extend(["", "隔离分位练习："])
    for row in course["isolated_percentile_exercise"]:
        lines.append(f'低界 {row["lower"]:.2f}，高界 {row["upper"]:.2f}：{row["result"][0]}')
    lines.extend(["", "## 2. 同一假想毛收益 5 元，扣一次费用（非回测）"])
    for row in course["fee_arithmetic"]["rows"]:
        lines.append(f'{row["basis_points"]}bp：费用 {row["fee"]:g} 元，差额 {row["difference_after_one_fee"]:+g} 元。')
    lines.extend(["真实成本 UNKNOWN；真实收益标签 UNKNOWN；风险覆盖 DISABLED。",
                  "", "## 3. 样本外与反证（未实施）",
                  "训练 → 验证 → 冻结 → 最终未见测试；按标签结束时间隔离，关键证据不足则停止。",
                  "", "## 4. 复现证据（同输入不等于新样本）",
                  f'input_sha: {d["same_input_sha"]}',
                  f'registry_hash: {d["registry_hash"]}',
                  f'profile_hashes: {d["old_profile_sha"]}, {d["new_profile_sha"]}',
                  f'snapshot_hashes: {", ".join(d["snapshots"])}',
                  f'replay: {course["replay"]}',
                  f'environment: {course["environment"]}',
                  "", "填写 docs/tutorial/WORKSHEET.md，并按 RUBRIC.md 检查。"])
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description=NOTICE)
    parser.add_argument("--platform-root", type=Path, help="Explicit path to a compatible Quant_Platform source checkout")
    parser.add_argument("--json", action="store_true", help="Emit structured synthetic classroom evidence")
    parser.add_argument("--verify-replay", action="store_true", help="Repeat the same demo to check determinism; not independent evidence")
    args = parser.parse_args(argv)
    try:
        course = build_course(replay=args.verify_replay, platform_root=args.platform_root)
    except RuntimeError as exc:
        parser.exit(2, f"Course unavailable: {exc}\n")
    print(json.dumps(course, ensure_ascii=False, sort_keys=True, indent=2) if args.json else render_course(course))
    return 1 if args.verify_replay and not course["replay"]["equal"] else 0


if __name__ == "__main__":
    import sys
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
