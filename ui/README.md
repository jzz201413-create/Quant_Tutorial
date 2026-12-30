# Quant_Tutorial · 可视化离线研究课堂

**双击 [Quant_Tutorial.html](Quant_Tutorial.html)**，即可在现代浏览器使用。也可保留完整目录打开 index.html。手机需使用支持本地 HTML 脚本的浏览器，文件预览器可能无法运行。运行时不需要 Node、Python、联网、密钥或登录。

## 五节交互课程
1. 假想毛收益路径：调整 0–10bp 的单边费用。
2. 交易费用：观察 +5 元假想终点在 5bp 后的差额为零。
3. 参数敏感性：固定 0.75 的分位，变化低界，等号归 LOW。
4. 样本外与反证：四个假想情景，区分冻结、数据泄漏、反例与缺失。
5. 核验与记录：变动本地副本一分钱，对照哈希；查看**上游固定证据（构建期）**，答题后导出本地 JSON 研究记录。

图表均为固定算法生成的 **QT-FIXED-01** 合成路径，不对应市场、日期、账户或上游持仓。费用只在终点扣一次，退出费用、真实成交、税费、滑点、未来收益标签未知。分位实验和流程只是教学；没有实际收益、策略估计、市场效果或投资建议。

第五节上游证据是另一份固定合成材料，由此仓库已公开的 course.py（commit 2438f620688096ee38a12a091f91b208d15a72a7）配合 Quant_Platform commit 853a5aa89ee1ec7a584b732df5f265afa57d3776 实际离线运行后生成。构建器核对 course.py SHA256 与上游22项模块资产的 SHA256，要求 SYNTHETIC_ONLY/no execution、实际成本与未来标签 UNKNOWN、风险覆盖 DISABLED、重复核验通过且不是独立样本。页面只显示五轴、两套配置、输入/registry/snapshot 指纹、实际生成环境和重复核验结果，**浏览器不运行引擎、不读取任何新数据**。浏览器自己核对的 QT-FIXED-01 摘要不是上游的快照。导出中 engineReplay 始终为 null，upstreamEvidence 是静态构建期记录。

操作支持 Tab、方向键、Enter/空格、Esc、触摸、减少动态效果。顶部 EN 切换英文，本地浏览器保存进度；不同页面/设备不保证共享。记录可导出 JSON，不支持导入。WebCrypto 不支持 file URL 时，可在 ui 目录用已安装 Python 启动仅本机预览：

```bash
python -B -m http.server 8080 --bind 127.0.0.1
```

浏览器打开 http://127.0.0.1:8080，完成后 Ctrl+C 停止。不会连接第三方服务。

## 复现和开发（可选）
在本仓库根目录依照主 README 准备固定版本的 Quant_Platform；用已具备依赖的 Python 3.12：

```bash
python -B ui/build_evidence.py --platform-root ../Quant_Platform
node ui/build.cjs
```

第一条运行真实的共享上游合成课程并重新生成 evidence.js；不同数值库版本可能产生不同指纹，保留实际环境记录。第二条依本地脚本重新生成单文件 HTML，CSP 对所有脚本计算哈希。缺失、版本不符、安全门或重复验证不通过时构建失败，不会伪造证据；已存在的固定材料仍需依其原标注解释。

自动 UI 验收采用已有 Node 22+、Playwright 与已安装 Edge（不要求运行者用这些来打开课程）：

```bash
node ui/tests/qa.cjs
```

测试启动无界面临时 Edge 并断网，不读取个人浏览器资料、不会下载浏览器。移动端验收是触摸与视口模拟，不等于实体设备全兼容。可以提供独立截图目录参数，不覆盖项目图片。具体测试包括 11个费率、21个阈值、两种摘要、五节完整问答、四个情景、JSON、加载/损坏/禁止存储、上游静态证据显示及 90 个布局组合。

## English
Open **Quant_Tutorial.html** for a self-contained offline graphical lesson. The five lessons use only the fixed synthetic path QT-FIXED-01 and hypothetical fee, cutoff, falsification and content-fingerprint exercises. The fifth lesson also displays a distinct, fixed build-time artifact from the exact released Quant_Tutorial course and pinned Quant_Platform source. Its successful repeat is not an independent sample, and the browser never runs the engine. No actual returns, real market data, broker, credentials, or investment advice.

The notebook is local to the browser; export is JSON, not an account sync. After preparing the upstream Python environment, optional commands are: `python -B ui/build_evidence.py --platform-root ../Quant_Platform`, `node ui/build.cjs`, and `node ui/tests/qa.cjs` from the repository root. Read the parent README for the pinned dependency; no extra installation is needed for the HTML itself.

MIT — see repository LICENSE. Style, icons and charts are local authored HTML/CSS/SVG; no bundled external images, fonts, analytics or vendor assets.

## 新用户引导 / First time

从课堂点击「新手导览」可完成两个可选实验；每页「原理与来源」是原创建议案例与一手来源短意译，不表示背书。页脚本地反馈只由用户主动复制或下载，不自动发出。请先阅读 [主仓库60–90秒入门](../README.md)。

Quick guide provides two optional experiments. Each Principle & source card offers a teaching analogy, never a named investor’s actual strategy or endorsement. Local feedback remains local until you choose to share it.
