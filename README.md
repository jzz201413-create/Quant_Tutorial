# Quant_Tutorial

**Learn quantitative financial research, not trading signals.**  
面向金融研究初学者的开源课堂：理解市场状态、区分观察和预测、设计可证伪的样本外研究。

本仓库只包含课程、练习、测试和教学入口。使用 MIT 开源 [Quant_Platform](https://github.com/jzz201413-create/Quant_Platform) 的 MarketExpert 模块作为唯一计算引擎，不复制、改写或另行维护它。课堂数据和反例全部为合成，不下载实时或历史行情，不接触个人账户，不下单。不提供投资建议。

## 可视化课堂 / Visual classroom

**[互动金融实验室](ui/LAB.md)**　下载并双击 [Quant_Tutorial.html](ui/Quant_Tutorial.html)，点页眉「实验室」。用同一组合成样本检验异常值、训练期选优与换手费用。原五课和研究记录保留，实验独立导出，可用 Python 复算。

Open the downloaded HTML and select **EN → Lab**. Explore ranking, holdout failure and turnover costs offline. [Methods and replay](ui/LAB.md). Browser exercises only, no engine execution or investment advice.

不想使用命令行？打开 [ui/Quant_Tutorial.html](ui/Quant_Tutorial.html) 即可在本地浏览器完成五节互动课堂，参见 [UI说明](ui/README.md)。不需要联网或运行 Python，合成图表与构建期固定上游证据明确分开。

Prefer a graphical introduction? Open the local [single-file classroom](ui/Quant_Tutorial.html). See [UI details](ui/README.md). All exercises are synthetic, and the upstream evidence is a fixed build-time artifact, not a live engine.

## 中文 · 快速开始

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

## English · Quick start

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
