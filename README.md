# Quant_Tutorial

**Learn quantitative financial research, not trading signals.**
面向金融研究初学者的开源离线课堂：从合成反例学习市场状态、样本外与交易成本。

## 60–90 秒浏览器入门 / Start in your browser

1. 在 GitHub 打开 [ui/Quant_Tutorial.html](ui/Quant_Tutorial.html)，使用页面原生 **Download raw file** 保存真正的 `.html` 文件。不要保存源码浏览页面或把扩展名改为 HTML。也可在仓库的 **Code → [Download ZIP](https://github.com/jzz201413-create/Quant_Tutorial/archive/refs/heads/main.zip)** 下载，解压后找到 `ui/Quant_Tutorial.html`。
2. 双击本地 HTML，用浏览器打开。无需安装 Python、Node 或联网。页眉可切换中文 / EN、课堂和实验室。课堂保留五节练习和研究记录。
3. 在课堂点「新手导览」，先将 D1 冲击 60 调至 0，查看 IC −0.585 → 1、RankIC 0.118 → 1。再将每日调仓改为隔日，观察 −26 → +11 bp。此例为假想固定本金，持有路径也会改变，不能仅凭降费推断真实盈利。
4. 实验室还可比较训练 w=2 与样本外表现。看过样本外再调参仅供探索。专家容量实验从现金出发，显示合成配置意图和 ABSTAIN 条件，不代表收益曲线。每页可展开「原理与来源」。页脚可主动复制或下载脱敏反馈草稿，不会发送。

## Browser quick start · English

Open [ui/Quant_Tutorial.html](ui/Quant_Tutorial.html) on GitHub and choose the native **Download raw file** button to save the actual HTML. Alternatively choose **Code → [Download ZIP](https://github.com/jzz201413-create/Quant_Tutorial/archive/refs/heads/main.zip)**, extract it, and double-click `ui/Quant_Tutorial.html`. Save the file itself, not the source-view page. The standalone file runs offline without Python or Node.

Choose **Quick guide** for two optional steps. Move the D1 shock from 60 to 0 to compare IC −0.585 → 1 and RankIC 0.118 → 1. Change daily review to every two days for the hypothetical fixed-base −26 → +11 bp example. Holdings change too, so lower costs alone cannot establish real profit. In Holdout, w=2 is selected on training; tuning after viewing holdout is exploratory. Expert capacity starts from cash and shows synthetic allocation intent and ABSTAIN, without a return curve. Expand **Principle & source** on any page. Local feedback can be copied or downloaded on request and is never sent automatically.

The multi-file entry `ui/index.html` also works offline when the complete `ui` folder is kept together. Source links open only when clicked. All examples are synthetic teaching analogies, with no endorsement or investment advice.

## 按目标选一个实验 / Choose one experiment

不必完成全部课程。时间为建议练习时长，不是实测完成承诺。

| 实验 / Lab | 目标 / Goal | 建议 / Suggested |
|---|---|---|
| 截面排序 / Ranking | 看懂异常值如何影响 IC 与 RankIC / See how one outlier changes IC and RankIC | 2 min |
| 样本外 / Holdout | 区分训练期选优与独立检验 / Separate training selection from unseen testing | 2–3 min |
| 换手成本 / Turnover | 比较换手、持仓路径与假想费用 / Compare turnover, holdings and hypothetical fees | 2 min |
| 专家约束 / Expert capacity | 观察规模、流动性和未知证据下的弃权 / Explore capacity, liquidity and abstention | 3 min |

每页「原理与来源」为名家或研究团队公开观点的短意译与原创教学类比，不是他们的策略、预测或背书。See [lab methods and replay](ui/LAB.md) and [visual classroom details](ui/README.md).

**反馈 / Feedback:** 页脚生成的本地草稿不会自动发送。请自行检查并去除姓名、账号、路径和私人数据，再到 [GitHub Issues](https://github.com/jzz201413-create/Quant_Tutorial/issues) 提交可复现步骤。The local draft is never sent automatically. Review it, omit private information, and share only if you choose.

## 进阶复现 / Advanced reproduction

以下 Python 与固定上游准备仅用于可选命令行复现。The steps below are optional; the browser classroom does not need them. 本项目使用 MIT 开源 [Quant_Platform](https://github.com/jzz201413-create/Quant_Platform) 的 MarketExpert 作为可选共享计算引擎；浏览器只运算合成教学示例，固定上游证据不是在线引擎。

## 中文 · Python 复现

首次准备（如两个仓库已在电脑中，跳过 clone）。使用 Python 3.12，并在该解释器环境中具备 NumPy、scikit-learn、jsonschema，或直接使用已可运行 MarketExpert 的平台解释器。按主平台 README 建立环境；安装依赖本身可能需要联网，**已准备好环境后课堂运行不需要互联网**。

```bash
git clone https://github.com/jzz201413-create/Quant_Platform.git
git -C Quant_Platform checkout --detach 853a5aa89ee1ec7a584b732df5f265afa57d3776
git clone https://github.com/jzz201413-create/Quant_Tutorial.git
cd Quant_Tutorial
python -B course.py --platform-root ../Quant_Platform
```

Windows PowerShell 命令相同；如本机 Python 别名不同，替换为对应的 Python 3.12 路径。两个项目不必必须同级：`--platform-root` 接受显式路径，包括含空格路径（加引号）；如果安装的 Python 环境已经提供兼容 Platform 包，可省略此参数。支持的 Platform 必须包含 `src/quant_platform/market_expert/tutorial/demo.py`，且该模块公开 `demo()`。安装包情形不要求源码目录。

```bash
# JSON证据与同输入重复验证（较慢），可重定向文件
python -B course.py --platform-root ../Quant_Platform --json --verify-replay

# 在项目根目录运行真实上游引擎的课堂集成测试
QUANT_PLATFORM_ROOT=../Quant_Platform python -B -m unittest discover -s tests -v
```

PowerShell 测试命令：

```powershell
$env:QUANT_PLATFORM_ROOT = "../Quant_Platform"
python -B -m unittest discover -s tests -v
```

若没有可用上游模块或依赖，课程给出明确错误并退出，不会静默用伪造指标替代真实引擎。不会自动安装软件、下载数据、写上游仓库或访问交易账户。经核验的公共上游版本：[853a5aa89ee1](https://github.com/jzz201413-create/Quant_Platform/commit/853a5aa89ee1ec7a584b732df5f265afa57d3776)。上面的 checkout 命令仅针对刚克隆的副本；已有开发中的工作树请另外保留，不覆盖未提交修改。其他版本未保证兼容，请重新跑集成测试。

### 课程（约50分钟）

1. [观察、阈值、成本、样本外与复现](docs/tutorial/README.md)：五轴合成状态卡及反例。
2. [研究练习记录](docs/tutorial/WORKSHEET.md)：写一页假设与失败门槛，保存证据哈希。
3. [十项自检](docs/tutorial/RUBRIC.md)：与同学匿名互评。

## English · Python reproduction

Quant_Tutorial is a small, local, MIT-licensed introduction to financial research. It wraps the shared MarketExpert classroom engine in Quant_Platform rather than shipping a second engine. All observations are generated from a named synthetic recipe. No market-data provider, API key, broker, positions, returns, or live trading is used. This is educational material, not investment advice.

Install or prepare **Python 3.12 with NumPy, scikit-learn and jsonschema**, following the upstream setup; the course needs no additional package. The initial dependency setup and clones may need internet access, but the lesson itself runs offline.

```bash
git clone https://github.com/jzz201413-create/Quant_Platform.git
git -C Quant_Platform checkout --detach 853a5aa89ee1ec7a584b732df5f265afa57d3776
git clone https://github.com/jzz201413-create/Quant_Tutorial.git
cd Quant_Tutorial
python -B course.py --platform-root ../Quant_Platform
python -B course.py --platform-root ../Quant_Platform --json --verify-replay
```

The platform root is explicit and can be anywhere. You can omit it only when the same interpreter already imports a compatible installed Platform. The required public interface is `quant_platform.market_expert.tutorial.demo.demo()`. The CLI refuses a missing or mismatched source checkout. It does not clone, install, or contact a network itself. The pinned, verified public upstream revision is [853a5aa89ee1](https://github.com/jzz201413-create/Quant_Platform/commit/853a5aa89ee1ec7a584b732df5f265afa57d3776). The checkout command is for a fresh clone; do not overwrite uncommitted work in an existing checkout. Re-run integration tests for other revisions.

Run integration tests from the tutorial root:

```bash
QUANT_PLATFORM_ROOT=../Quant_Platform python -B -m unittest discover -s tests -v
```

On PowerShell, set `$env:QUANT_PLATFORM_ROOT = "../Quant_Platform"` before running the Python command.

### What you will learn

- Describe five market-state axes without confusing a description with an expected return.
- Change a frozen parameter, inspect classification sensitivity, and distinguish a threshold from an optimized trading rule.
- Calculate a deliberately simple hypothetical fee example; know why actual execution and net return remain unknown.
- Specify chronological training, validation, freeze and unseen testing, with non-overlapping label windows and predefined falsification gates.
- Reproduce the same synthetic result and verify input, registry, profile and snapshot fingerprints. Replay is **not** independent evidence.

The detailed worksheet and rubric are currently Chinese; the JSON evidence is language-neutral.

## License / 许可

[MIT](LICENSE). Quant_Platform remains a separate dependency under its own license; no engine code, frozen datasets, or private research output is bundled here.
