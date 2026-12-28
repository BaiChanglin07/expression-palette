# 第四阶段前端与 MediaPipe 实现说明

本文对应最终整合版（2026-12-28，C 当前 315 张素材），说明浏览器端前端、摄像头、MediaPipe 识别和 D 检索后端之间的实现关系，并给出关键代码位置、运行截图和测试结果。

## 1. 总体数据流

```text
图片 / 摄像头 / 手动 52 维参数
          │
          ▼
浏览器内 MediaPipe Face Landmarker
  - 图片：IMAGE 模式
  - 摄像头：VIDEO 模式（约 10fps）
  - 52 项 blendshape + 头部姿态（yaw / pitch / roll）
          │
          ▼
前端状态（state）
  vector / baseVector / pose / 锁定、截取、筛选状态
          │  仅发送参数与姿态；不发送图片/视频
          ▼
POST http://localhost:5000/api/search
          │
          ▼
D 的 Flask 检索后端（读 C 当前 315 张 features.jsonl）
          │
          ▼
结果图片墙 / 大图 / 来源授权
```

隐私边界：图片和视频帧只在浏览器内解析；请求体只有 `query.parameters`（52 项）和 `query.pose`，没有原图、视频帧或 base64 图片字段。

## 2. 文件与模块

| 位置 | 说明 |
| --- | --- |
| `phase2/phase2/index.html` | v3 双栏工作台 DOM；加载 standalone 三个 classic script |
| `phase2/phase2/css/main.css` | v3 界面样式；包含竖幅图片完整显示修复 |
| `phase2/phase2/js/app4.js` | 前端主逻辑：输入、识别调度、参数/角度/筛选、检索结果 |
| `phase2/phase2/js/main.js` | 应用入口 |
| `phase2/phase2/js/services/faceDetector.js` | MediaPipe 适配层（模型/WASM、IMAGE/VIDEO、52 项映射、姿态） |
| `phase2/phase2/js/services/faceSearchService.js` | 调 D `/api/search` 的接口层；局部区域映射 |
| `phase2/phase2/js/constants/blendshapeSpec.js` | 52 项顺序、中文标签、区域映射、视线基础权重 0 |
| `phase2/phase2/js/constants/poseConfig.js` | 姿态矩阵 → yaw/pitch/roll 欧拉角 |
| `phase2/phase2/js/data/assetMeta.js` | 同步 C 官方 `C_dataset/sync/assetMeta.js` 的 315 条来源/授权/姿态元数据 |
| `phase2/phase2/js/standalone/` | 直接打开版：app / vision / 内嵌模型与 WASM |
| `phase2/D_retrieval/server.py` | Flask：`/api/search`、`/api/health`、`/api/image/<id>` |

### 直接打开版

`index.html` 不使用 ES Module 入口，而是加载：

```html
<script src="./js/standalone/embedded-assets.js"></script>
<script src="./js/standalone/vision.bundle.js"></script>
<script src="./js/standalone/app.bundle.js"></script>
```

`embedded-assets.js` 以 base64 嵌入 `face_landmarker_float16_v1` 模型、`vision_wasm_internal.js` 与 `vision_wasm_internal.wasm`。`faceDetector.js` 在 `file://` 下把它们转成内存模型和 data URL fileset，避免浏览器拦截本地模型 fetch。重新打包时：

```powershell
npx esbuild phase2/phase2/js/main.js --bundle --format=iife --target=es2020 --platform=browser --outfile=phase2/phase2/js/standalone/app.bundle.js
```

## 3. 前端实现

### 3.1 三种输入与状态

前端使用 `inputMode`（`upload / camera / manual`）和 `inputState` 两个维度管理输入：

- 图片：`empty → loading-image → ready-image / noface / error`
- 摄像头：`empty → camera-starting → camera-live → camera-frozen / error`
- 手动：`manual`

图片识别成功后写入：

- `vector`：52 项查询参数；
- `baseVector`：本次识别基准，用于「恢复识别值」；
- `pose`：当前头部姿态；
- `initialPose`：精确角度滑杆初始位置。

图片的 52 项与前端编辑区：中性基准 `_neutral` 不放进编辑分组，8 项 `eyeLook*` 放在眼部并标注「不参与检索」；实际送入后端的仍是完整 52 项。无人脸或识别失败会清空旧参数/姿态，并在请求前阻止检索。

### 3.2 图片输入

- 文件选择、拖入都调用同一个 `receiveFile()`。
- 使用 `URL.createObjectURL(file)` 只在本机预览；图片通过 `faceDetector.detectImage(img)` 在浏览器中识别。
- 文件名中的 `IMGxxxxxx` 会作为 `queryImageId`，检索结果中排除当前输入图。
- 无脸时显示「未识别到人脸」，清空参数、姿态和锁定状态，不沿用上一张照片的参数。

### 3.3 摄像头输入

- 用户点击「开启摄像头」后调用 `navigator.mediaDevices.getUserMedia`。
- 每 100ms 调用一次 `faceDetector.detectVideoFrame(video, timestamp)`，更新当前参数。
- 实时状态下参数可锁定；点击「截取当前表情」后：
  - 将视频当前帧画到 canvas，保存 JPEG 快照；
  - 将当前参数（`vector`）、姿态（`pose`）冻结；
  - 停止实时更新，预览切换为快照；
  - 后续检索使用冻结值，不再随实时画面变化。
- 「重新截取」恢复实时预览；「关闭摄像头」停止视频流。
- 实时状态未截取且未锁定时，检索会提示先固定表情。

关键片段（`app4.js`）：

```js
const wasLocked = state.locked;
stopCameraLoop();
revokeObjectUrl();
state.queryImg = snapshot;
state.queryId = null;
state.cameraHasFace = true;
if (!wasLocked) {
  state.baseVector = state.vector.slice();
}
state.inputState = 'camera-frozen';
state.locked = true;
```

### 3.4 手动输入

- 切到手动时从全 0 的 52 项向量开始，`pose=null`，角度初始 0°。
- 参数按眉部、眼部、鼻部、面颊、嘴部分组，外层 `details` 默认折叠。
- 「恢复初始值」回到本次输入基准（手动为全 0）。

### 3.5 锁定、调整、复位和检索

- 锁定只阻止实时识别自动覆盖，不禁止手动调整。
- 参数滑杆直接写入 `state.vector`；检索时直接从 `state.vector` 生成请求。
- 「恢复识别值」使用 `state.baseVector`，保证复位后仍使用恢复后的参数。
- 检索只由用户点击「查找参考图」触发；筛选、重置、数量变化都不自动检索。

### 3.6 检索条件与局部区域映射

`faceSearchService.js` 中：

```js
const B_TO_BACKEND_REGIONS = {
  brow: ['brow'],
  eye: ['eyelid'],
  nose: ['nose'],
  mouth: ['mouth', 'jaw'],
  cheek: ['cheek'],
};
```

前端 5 个区域映射到 D 的 8 组区域；视线 `eyeLook*` 不属于局部检索权重，`mouth` 包含 `mouth` 与 `jaw`。局部至少保留一个区域且至少一个权重大于 0，权重范围 0–2。

### 3.7 角度口径与换算

- 界面方向：`yaw` 正 = 画面右；`pitch` 正 = 低头；`roll` 正 = 画面内逆时针。
- 滑杆方向与后端值换算：yaw 保持；pitch = 滑杆 × −1；roll = 滑杆 × −1。
- **快捷「正面」与 C 的 `pose_class=front` 统一：三轴都使用 ±15° 区间**：

```js
if (state.angle === 'front') return {
  yaw: [-15, 15],
  pitch: [-15, 15],
  roll: [-15, 15],
  tolerance: 0,
  unknownPolicy: 'exclude',
};
```

- 快捷左右转/抬头低头只限制对应方向轴。
- 精确角度时，前端把目标值预展开成 `[target-15, target+15]` 三轴区间，并传 `tolerance:0`，避免后端重复放宽：

```js
return {
  yaw: [yaw - ANGLE_TOLERANCE, yaw + ANGLE_TOLERANCE],
  pitch: [pitch - ANGLE_TOLERANCE, pitch + ANGLE_TOLERANCE],
  roll: [roll - ANGLE_TOLERANCE, roll + ANGLE_TOLERANCE],
  tolerance: 0,
  unknownPolicy: 'exclude',
};
```

### 3.8 竖幅图片完整显示修复

问题原因：`input-photo`、图片墙 `.photo`、`.modal-image` 是固定高度 Grid 容器；图片的 `height:100%` 解析到自动行高度，导致图片盒高于容器，被 `overflow:hidden` 截掉上下部分。

修复：把输入预览/卡片图片约束为绝对 `inset:0`，大图改为弹性容器，统一使用 `object-fit:contain`：

```css
.input-photo img,
.input-photo video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.card .photo { position: relative; }
.card .photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.modal-image { display: flex; align-items: center; justify-content: center; }
.modal-image img {
  display: block;
  flex: 0 0 auto;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  object-position: center;
}
```

回归数据：竖幅 `IMG000001`（1280×1572）输入预览图片盒 295×185；竖幅结果 `IMG000008`（1280×1555）卡片图片盒 383×265；大图图片盒 900×560；三处 `object-fit` 均为 `contain`，完整人像可见。放大后图片盒 1125×1366.69，容器可滚动。

### 3.9 结果、弹窗、来源与错误处理

- 结果图片通过 D 的 `/api/image/<id>` 加载；图片墙支持宽松/紧凑密度。
- 点击卡片打开 `<dialog>`，上一张/下一张、放大/适应窗口；详情显示相似度、素材编号、授权记录、原始来源链接。
- 素材来源/授权/姿态来自 `js/data/assetMeta.js`（与 C 的 `phase2/C_dataset/sync/assetMeta.js` 一致，315 条）。
- 无脸、无结果、检索中、后端不可用分别显示独立提示；后端失败后可点击「重试检索」。

## 4. MediaPipe 实现

### 4.1 版本与模型

- `@mediapipe/tasks-vision`：**1.4.0**
- 模型：`face_landmarker_float16_v1`（`face_landmarker.task`）
- 模型 SHA256：`64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF`
- 浏览器识别，不链接公网 CDN；模型/WASM 使用本仓库 standalone 资源。

### 4.2 配置与初始化

`faceDetector.js` 的 `optionsFor()`：

```js
return {
  baseOptions: { delegate: 'CPU', modelAssetBuffer: standalone.modelBytes /* 或 modelAssetPath */ },
  runningMode,
  numFaces,
  outputFaceBlendshapes: true,
  outputFacialTransformationMatrixes: true,
  minFaceDetectionConfidence: 0.5,
  minFacePresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
};
```

`init()` 同时创建 VIDEO（1 张脸）和 IMAGE（最多 5 张脸）两个 FaceLandmarker 实例；图片模式多脸时取面积最大的一张。

### 4.3 52 项映射

类别不按下标取值，而是按 `categoryName` 映射到固定顺序：

```js
export function mapCategoriesToVector(categories) {
  const byName = new Map();
  if (Array.isArray(categories)) {
    for (const c of categories) {
      if (c && typeof c.categoryName === 'string' && typeof c.score === 'number') {
        byName.set(c.categoryName, c.score);
      }
    }
  }
  return BLENDSHAPE_ORDER.map((name) => (byName.has(name) ? byName.get(name) : null));
}
```

缺失维度保持 `null`，不补 0；原始值 0–1 不做前端二次归一化。

### 4.4 相似度维度

- 数据始终保留 52 项；
- 相似度只用 43 项：排除 `_neutral`（索引 0）和 8 项 `eyeLook*`（索引 11–18）；
- 局部检索按 C 的区域映射传 `regions` 和 `regionWeights`；
- 视线和中性基准的基础权重为 0，权重由 D 统一应用。

### 4.5 姿态

姿态由 Face Landmarker 的 `facialTransformationMatrixes` 经 `poseConfig.matrixToPoseDeg()` 转为 `{yaw,pitch,roll}`。实测方向约定为：yaw 正 = 画面右转，pitch 正 = 低头，roll 正 = 画面内逆时针；该约定同时写入角度滑杆和 D 的硬过滤区间。

## 5. D 后端接口约定

前端只调用：

- `GET /api/health` → 当前 `librarySize:315`
- `POST /api/search` → 请求：

```json
{
  "query": {"parameters": [52项], "pose": {"yaw": 0, "pitch": 0, "roll": 0}},
  "options": {
    "mode": "overall",
    "minSimilarity": 0,
    "limit": 24,
    "sort": "similarity-desc",
    "angle": {"yaw": [-15, 15], "pitch": [-15, 15], "roll": [-15, 15], "tolerance": 0}
  }
}
```

- `GET /api/image/<assetId>` → 真实图片。
- 当前 D 的 `server.py` 直接读取 C 的 `phase2/C_dataset/dev_sample/features.jsonl`（315 行），D 目录下旧的 129 行样例不参与服务。

## 6. 运行与测试截图

关键运行截图（均在本目录 `screenshots/`）：

| 文件 | 内容 |
| --- | --- |
| `07_v4_image_results_1920.png` | 图片输入、竖幅完整显示、图片墙与 315 素材库 |
| `08_v4_local_angle_1600.png` | 局部检索 + 精确角度 |
| `08b_v4_local_weights_1600.png` | 局部区域权重 |
| `09_v4_manual_1600.png` | 手动参数输入与检索 |
| `10_v4_camera_capture_1600.png` | 摄像头截取与结果 |
| `10b_v4_camera_live_315.png` | 摄像头实时检测状态 |
| `11_v4_no_face_1366.png` | 1366×768 无脸提示 |
| `12_v4_no_result_1600.png` | 无结果提示 |
| `13_v4_backend_error_1600.png` | 后端连接失败与重试 |
| `14_v4_detail_modal_1600.png` | 竖幅大图完整显示、来源/授权 |
| `15_v4_about_1600.png` | 关于页面 |
| `16_v4_real_camera_retrieval_redacted.png` | 真实摄像头完整检索（输入预览已打码） |

补充的真实摄像头完整检索测试：本机 `Integrated Camera (174f:246f)` 1280×720 开启成功，检测到人脸后完成「截取 → 检索」；请求 52 项参数 + 姿态，无图片字段；返回 24 条，Top 3 为 `IMG000286` 89.15%、`IMG000072` 87.53%、`IMG000622` 86.48%，素材库 315 张。原始真实摄像头画面未放入公开仓库，截图 `16_v4_real_camera_retrieval_redacted.png` 对输入预览做了打码。

![图片输入与整体检索](screenshots/07_v4_image_results_1920.png)

![竖幅大图完整显示](screenshots/14_v4_detail_modal_1600.png)

![真实摄像头完整检索（输入预览已打码）](screenshots/16_v4_real_camera_retrieval_redacted.png)

详细执行记录见 `第四阶段功能测试记录.md`，测试方案见 `phase2/D_retrieval/第四阶段测试方案.md`。
