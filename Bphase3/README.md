# expression-palette（表情调色板）

真人表情参考图检索系统：对着摄像头或上传一张真人表情照片，MediaPipe 提取 52 项面部 blendshape，
再由本地 Python 检索后端按 43 项表情特征（不含中性基准与视线）从真人素材库中找出相似参考图，给画师提供灵感。
所有识别与检索都在本机完成，不调用外部网络。

## 当前状态（第三阶段，2026-12-22）

- 网页已完成：摄像头/图片输入、52 维参数查看与手动编辑、锁定/快照、检索结果展示与真实图片显示。
- 浏览器端识别：`@mediapipe/tasks-vision` 1.4.0 + `face_landmarker_float16_v1`，本地模型/WASM 已打包内嵌。
- **`index.html` 可直接双击打开**（file://）；上传识别后只发送 52 维特征 + 姿态给本机 Python 后端，不发送原图。
- 检索后端：D 组 `phase2/D_retrieval/server.py`（Flask），素材库为 C 组 129 张真实图；
  已实测：上传 `IMG000001.jpg` → 49 条真实参考图（按编号排除查询图自身），无脸/无匹配均有提示。
- 真实摄像头识别已验证；整体检索链路已通过，局部检索/区域权重/角度筛选接口已接，验收前可再复测。

## 功能

- 摄像头实时识别（MediaPipe Face Landmarker，52 项 blendshape + 478 关键点 + 头部姿态）
- 上传 jpg/png/webp 图片识别；一张图多张脸时取最大人脸
- 手动编辑 52 维表情参数、锁定/恢复实时、截取快照、保存参数组合
- 整体检索（43 项加权余弦）；局部区域检索/区域权重/角度筛选（后端已支持）
- 结果按相似度展示真实参考图；无脸/无匹配结果提示；隐私说明与本地数据清理

## 运行方式

1. 启动检索后端（需要 Python 与 Flask）：

   ```powershell
   cd phase2\D_retrieval
   pip install flask        # 只需一次
   python server.py
   ```

   看到 `素材库 129 条`、`http://localhost:5000` 即成功。健康检查：`http://localhost:5000/api/health`。

2. 打开网页（三选一）：

   - **直接双击项目根目录的 `index.html`**（会自动跳转到 `phase2/phase2/index.html`）；
   - 或直接双击 `phase2\phase2\index.html`；
   - 或 `cd phase2\phase2 && python -m http.server 8000`，浏览器访问 `http://localhost:8000/`。

3. 上传/拖入一张真人表情照片，点击「开始检索」。默认最低相似度 0%，可在筛选面板调高。

> 后端默认地址 `http://localhost:5000`，可在 `js/constants/appConfig.js` 或浏览器
> `localStorage['afrs.apiBase']` / `window.__AFRS_API_BASE__` 中覆盖。

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `index.html` | 项目根入口，自动跳转到 `phase2/phase2/index.html` |
| `phase2/phase2/` | 前端网页：`index.html`、CSS、JS 源码、`js/standalone/`（双击直开打包脚本）、B 组文档与截图 |
| `phase2/D_retrieval/` | D 组检索后端（Flask）、检索引擎、129 条 `features.jsonl` 与接口文档 |
| `phase2/C_dataset/` | C 组素材库（`dev_sample/images/` 129 张图、特征、清单与扩充工具） |
| `phase2/shared/` | C/D/B 的接口说明与样例 |
| `phase2/A_product/` | A 组需求与验收记录 |
| `project_management/` | 项目计划、分工、阶段记录 |
| `精简说明.md` | 本次精简记录：阶段一归档与源模型/WASM 已移出仓库，备份位置与影响说明 |

## 模型与接口

- 模型：`face_landmarker_float16_v1`（SHA256 `64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF`）
- 参数：固定顺序 52 项（`BLENDSHAPE_ORDER`），范围 0~1；相似度默认使用 43 项，`_neutral` 与 `eyeLook*` 视线不参与
- 姿态：`{yaw, pitch, roll}`（度）；yaw 正=画面右转、pitch 正=低头、roll 正=画面内逆时针
- 接口说明：[phase2/shared/B.shared/B_表情特征接口说明.md](phase2/shared/B.shared/B_表情特征接口说明.md)
- 第三阶段联调记录：[phase2/phase2/B/第三阶段联调记录.md](phase2/phase2/B/第三阶段联调记录.md)

## 隐私

摄像头画面、上传图片、快照均只在浏览器内存中处理，不落盘、不上传；检索只向 `localhost` 发送 52 维特征与姿态。
本地 `localStorage` 仅在用户操作时保存数字参数、收藏编号与偏好，可在设置里一键清除。

## 素材与授权

素材图片来自 C 组整理的开放许可来源（Wikimedia Commons / Flickr 等），逐张来源与许可记录见
`phase2/C_dataset/` 下的清单、`来源与授权说明` 等文档；仅供课程设计学习使用。

## 成员分工

- 孟维贺：项目总负责人 —— 需求调研、产品设计、项目统筹、报告撰写
- 戚霁鹏：应用开发与系统集成 —— 界面、前端、表情采集、系统集成
- 朱奕：数据与素材库 —— 素材收集、授权核查、特征提取、数据库建设
- 白长林：算法与测试 —— 检索算法、后端接口、算法实验、系统测试

## 已知限制

- D 当前检索结果只返回 `assetId / score / poseDiff / imageUrl`，卡片用姿态差展示；素材详情/52 维参数暂未随结果返回，
  对比弹窗中参考素材参数显示为「—」。
- 阶段一归档（`phase1/`）已按精简要求移出本仓库；阶段二部分文档仍有指向它的引用，如需查看阶段一材料请联系组内或使用本地备份。
