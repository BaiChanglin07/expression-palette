# expression-palette（表情调色板）

面向画师的真人表情参考图检索工具：上传照片、开启摄像头或手动调整表情特征，由浏览器识别 52 项表情参数与头部姿态，再通过本机检索后端从真实素材库中查找相似参考图。

当前为**第四阶段 v3 最终整合版**：浅色双栏创作工作台、图片 / 摄像头 / 手动三种输入、整体与局部检索、区域权重、角度筛选、结果大图与来源授权均已接入。

## 当前功能

- **三种输入**
  - 图片：上传、拖入、更换单张图片，识别成功自动载入参数与姿态；无人脸时不沿用旧参数。
  - 摄像头：主动开启、实时检测、锁定参数、截取快照、重新截取、关闭摄像头。
  - 手动：从全 0 的 52 项参数开始，按眉部、眼部、鼻部、面颊、嘴部调整。
- **表情参数**：52 项完整数据；中性基准 `_neutral` 与 8 项视线 `eyeLook*` 不参与相似度，实际使用 43 项；局部检索沿用区域映射规则。
- **检索条件**：整体 / 局部（5 个区域、权重 0–2）、最低相似度、快捷头部角度、精确三轴角度（±15° 容差；快捷“正面”按 yaw/pitch/roll 三轴 ±15° 统一口径）。
- **结果展示**：真实 C 图片墙、宽松/紧凑密度、相似度降序、大图预览、放大/适应窗口、上一张/下一张、授权记录与原始来源链接；输入预览/图片墙/大图均按 contain 完整显示竖幅图片。
- **状态提示**：无脸、无结果、检索中、后端连接失败及重试均有明确提示；修改条件后需用户主动点击「查找参考图」。
- **关于页面**：项目简介、成员分工、素材版权、隐私说明和 GitHub 地址。

## 技术架构

| 模块 | 位置 | 说明 |
| --- | --- | --- |
| 前端页面 | `phase2/phase2/` | HTML + CSS + 原生 JS；`js/standalone` 为直接打开版 |
| 表情识别 | 浏览器内 | MediaPipe Face Landmarker `face_landmarker_float16_v1`，`@mediapipe/tasks-vision` 1.4.0 |
| 检索后端 | `phase2/D_retrieval/` | Python Flask；`POST /api/search`、`GET /api/health`、`GET /api/image/<id>` |
| 素材库 | `phase2/C_dataset/dev_sample/` | 当前 **315 张**真实素材、对应 `features.jsonl` 与来源/授权记录 |
| 来源授权元数据 | `phase2/C_dataset/sync/assetMeta.js` | C 官方导出，同步到前端 `js/data/assetMeta.js` |
| 第四阶段产品文档 | `phase4/A_product/` | A 的 v3 界面与交互要求 |

浏览器只把 52 项表情参数和头部姿态发送到本机 `http://localhost:5000`，不上传原始图片或视频；图片识别、摄像头画面处理均在本地浏览器内完成。

## 目录结构

```text
expression-palette-final/
├─ index.html                 # 根目录入口，跳转到 phase2/phase2/index.html
├─ README.md                  # 本文件
├─ 运行说明.md                 # 快速运行与排错
├─ phase1/                    # 第一阶段归档
├─ phase2/
│  ├─ C_dataset/dev_sample/   # 315 张图片 + features.jsonl + 清单
│  ├─ D_retrieval/            # Flask 检索后端
│  ├─ phase2/                 # 第四阶段前端（v3 工作台）
│  │  ├─ index.html
│  │  ├─ css/main.css
│  │  ├─ js/app4.js           # 核心交互逻辑
│  │  ├─ js/standalone/       # app/vision/embedded 预打包脚本
│  │  └─ B/                   # B 的功能测试记录、运行说明和截图
│  └─ shared/                 # B/C 接口说明
├─ phase4/A_product/          # A 的第四阶段要求
├─ project_management/        # 项目管理与阶段验收
├─ LICENSE
└─ TEAM.md
```

## 快速运行

### 1. 启动检索后端

在仓库根目录执行：

```powershell
cd .\phase2\D_retrieval
python server.py
```

确认本机 `http://localhost:5000/api/health` 返回：

```json
{"status":"ok","librarySize":315,"imageDirExists":true}
```

D 的 `server.py` 会直接读取 C 的 `phase2/C_dataset/dev_sample/features.jsonl`（当前 315 张）；D 目录下旧的 `features.jsonl` 不参与服务，以 C 最新库为准。

### 2. 打开网页

- 直接双击根目录 `index.html`（会自动跳转），或直接双击 `phase2/phase2/index.html`；
- 也可在 `phase2/phase2` 下运行 `python -m http.server 8000`，访问 `http://localhost:8000/`。

页面不依赖 npm、不需要手动构建或额外前端脚本。模型与 WASM 已内嵌在 `js/standalone/embedded-assets.js`。

### 3. 使用

- 点击「图片」上传或拖入真人表情照片，识别后点击「查找参考图」；
- 点击「摄像头」→「开启摄像头」→ 截取当前表情；截取后参数固定，可重新截取或关闭；
- 点击「手动」并展开参数区，按眉部、眼部、鼻部、面颊、嘴部调整后检索；
- 锁定、调整、恢复识别值后，检索使用当前界面参数；点击「清除」只清除当前输入，点击右侧「重置全部筛选」只重置筛选条件。

> GitHub Pages / GitHub 网页不能替代本机后端：页面可打开，但没有本机 `localhost:5000` 时搜索会提示无法连接。请在本地运行方式下验收。

更详细步骤和故障处理见 [运行说明.md](./运行说明.md)。

## 测试与交付文档

- B 第四阶段运行说明：[phase2/phase2/B/第四阶段运行说明.md](./phase2/phase2/B/第四阶段运行说明.md)
- B 前端与 MediaPipe 实现说明、关键代码和截图索引：[phase2/phase2/B/第四阶段前端与MediaPipe实现说明.md](./phase2/phase2/B/第四阶段前端与MediaPipe实现说明.md)
- B 第四阶段功能测试记录：[phase2/phase2/B/第四阶段功能测试记录.md](./phase2/phase2/B/第四阶段功能测试记录.md)
- B 第四阶段界面改版说明：[phase2/phase2/B/第四阶段界面改版说明.md](./phase2/phase2/B/第四阶段界面改版说明.md)
- D 第四阶段测试方案（315 张素材版）：[phase2/D_retrieval/第四阶段测试方案.md](./phase2/D_retrieval/第四阶段测试方案.md)
- 关键截图：`phase2/phase2/B/screenshots/07*` 至 `16*`
- A 的第四阶段要求：[phase4/A_product/第四阶段界面及交互要求.md](./phase4/A_product/第四阶段界面及交互要求.md)

## 成员分工

- 孟维贺（A）：项目总负责人 —— 需求调研、产品设计、项目统筹、阶段验收
- 戚霁鹏（B）：应用开发与系统集成 —— 界面与前端、MediaPipe 识别、系统集成
- 朱奕（C）：数据与素材库 —— 素材收集、授权核查、特征提取、素材库建设
- 白长林（D）：算法与测试 —— 检索算法、后端接口、测试记录

## 数据与版权

- 当前素材库为 C 的 `phase2/C_dataset/dev_sample`，共 **315 张**，全部带特征、姿态、来源和授权记录。
- 素材来自 Wikimedia Commons、Flickr 等开放授权来源；具体作者、来源和许可信息以 `features.jsonl` 的 `source` / `license` 字段与 C 的 `本地素材清单.csv` 为准。使用或转载素材时请按对应许可保留署名。
- 本项目代码采用 MIT License；图片素材按其各自授权使用。

更完整的素材说明见 [phase2/C_dataset/dev_sample/README.md](./phase2/C_dataset/dev_sample/README.md)。
