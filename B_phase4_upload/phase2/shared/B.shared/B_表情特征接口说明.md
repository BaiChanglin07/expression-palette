# B 接口说明：MediaPipe 表情特征、参数与头部姿态

> 提供者：B（应用开发与系统集成）
> 日期：2026-12-16
> 适用：C 组素材特征提取与入库、D 组检索算法与后端、A 组统一接口规范
> 权威实现：浏览器端 `phase2/phase2/js/services/faceDetector.js`、`phase2/phase2/js/constants/blendshapeSpec.js`、
> `phase2/phase2/js/constants/poseConfig.js`；Python 参考实现随阶段一归档移出本精简仓库，接口以本说明与样例 JSON 为准。

## 1. 模型版本（必须锁死）

| 项 | 值 |
| --- | --- |
| 模型文件 | `face_landmarker.task`（MediaPipe Face Landmarker，float16，v1） |
| 模型标识 | `face_landmarker_float16_v1` |
| SHA256 | `64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF` |
| 浏览器端 | `@mediapipe/tasks-vision` **1.4.0**（本地打包/内嵌在 `phase2/phase2/js/standalone/`；源 vendor 已移出，许可证见 `phase2/phase2/assets/licenses/tasks-vision/`） |
| 后端参考实现 | Python + `mediapipe` 1.1.0（阶段一参考实现已移出；同源算法与输出格式以本说明与样例 JSON 为准） |
| 输出开关 | `outputFaceBlendshapes=true`、`outputFacialTransformationMatrixes=true` |
| 输出规模 | 每张脸：52 个 blendshape + 478 个关键点（468 网格 + 10 虹膜）+ 1 个 4×4 面部变换矩阵 |

**约束**：C 组入库、D 组检索、B 组查询必须使用上述同一个模型文件。换模型或换 MediaPipe 大版本会让同一张脸
的数值发生偏移，已有库特征与查询特征将不再可比。浏览器端与后端参考实现的同图对比见第 8 节。

## 2. 52 项参数：名称、顺序、范围、默认值

固定顺序（`schema_version 1.1`，顺序常量 `BLENDSHAPE_ORDER`，**不可重排、不可删项**）。

- **取值范围**：模型原始输出，约 `0 ~ 1` 的连续值（浮点），**不做任何二次归一化**；
  界面显示保留 2 位小数，存储保留 4 位小数（Python JSON）/ 完整浮点（浏览器对象）。
- **默认值**：
  - 纯手动输入模式：52 项全部默认 `0.0`；
  - 实时/图片检测：无默认值，由输入决定；检测不到人脸时整组记为 `null`/不可用，
    **不得用 0 冒充检测结果**；
  - `_neutral`：模型基准分量，UI 只读，不属于任何表情区域，检索基础权重为 0；不要当“中性概率”。
- **方向**：名称里的 `Left / Right` 是**被拍者本人**的左右（画面镜像时与观者左右相反）。

| # | 名称 | 中文释义 | 检索区域 | 默认基础权重 |
| --- | --- | --- | --- | --- |
| 0 | `_neutral` | 中性基准 | 无（基准） | 0 |
| 1 | `browDownLeft` | 左眉下压 | 眉部 | 1.0 |
| 2 | `browDownRight` | 右眉下压 | 眉部 | 1.0 |
| 3 | `browInnerUp` | 眉间上抬 | 眉部 | 1.0 |
| 4 | `browOuterUpLeft` | 左眉上抬 | 眉部 | 1.0 |
| 5 | `browOuterUpRight` | 右眉上抬 | 眉部 | 1.0 |
| 6 | `cheekPuff` | 鼓腮 | 面颊 | 1.0 |
| 7 | `cheekSquintLeft` | 左面颊收紧 | 面颊 | 1.0 |
| 8 | `cheekSquintRight` | 右面颊收紧 | 面颊 | 1.0 |
| 9 | `eyeBlinkLeft` | 左眼闭合 | 眼部 | 1.0 |
| 10 | `eyeBlinkRight` | 右眼闭合 | 眼部 | 1.0 |
| 11 | `eyeLookDownLeft` | 左眼向下看 | 眼部 | 0（视线不参与检索） |
| 12 | `eyeLookDownRight` | 右眼向下看 | 眼部 | 0（视线不参与检索） |
| 13 | `eyeLookInLeft` | 左眼向内看 | 眼部 | 0（视线不参与检索） |
| 14 | `eyeLookInRight` | 右眼向内看 | 眼部 | 0（视线不参与检索） |
| 15 | `eyeLookOutLeft` | 左眼向外看 | 眼部 | 0（视线不参与检索） |
| 16 | `eyeLookOutRight` | 右眼向外看 | 眼部 | 0（视线不参与检索） |
| 17 | `eyeLookUpLeft` | 左眼向上看 | 眼部 | 0（视线不参与检索） |
| 18 | `eyeLookUpRight` | 右眼向上看 | 眼部 | 0（视线不参与检索） |
| 19 | `eyeSquintLeft` | 左眼眯起 | 眼部 | 1.0 |
| 20 | `eyeSquintRight` | 右眼眯起 | 眼部 | 1.0 |
| 21 | `eyeWideLeft` | 左眼睁大 | 眼部 | 1.0 |
| 22 | `eyeWideRight` | 右眼睁大 | 眼部 | 1.0 |
| 23 | `jawForward` | 下颌前伸 | 嘴部 | 1.0 |
| 24 | `jawLeft` | 下颌左移 | 嘴部 | 1.0 |
| 25 | `jawOpen` | 张口 | 嘴部 | 1.0 |
| 26 | `jawRight` | 下颌右移 | 嘴部 | 1.0 |
| 27 | `mouthClose` | 闭唇 | 嘴部 | 1.0 |
| 28 | `mouthDimpleLeft` | 左嘴角内收 | 嘴部 | 1.0 |
| 29 | `mouthDimpleRight` | 右嘴角内收 | 嘴部 | 1.0 |
| 30 | `mouthFrownLeft` | 左嘴角下压 | 嘴部 | 1.0 |
| 31 | `mouthFrownRight` | 右嘴角下压 | 嘴部 | 1.0 |
| 32 | `mouthFunnel` | 撮唇 | 嘴部 | 1.0 |
| 33 | `mouthLeft` | 嘴角左移 | 嘴部 | 1.0 |
| 34 | `mouthLowerDownLeft` | 左下唇下沉 | 嘴部 | 1.0 |
| 35 | `mouthLowerDownRight` | 右下唇下沉 | 嘴部 | 1.0 |
| 36 | `mouthPressLeft` | 左唇收紧 | 嘴部 | 1.0 |
| 37 | `mouthPressRight` | 右唇收紧 | 嘴部 | 1.0 |
| 38 | `mouthPucker` | 嘟嘴 | 嘴部 | 1.0 |
| 39 | `mouthRight` | 嘴角右移 | 嘴部 | 1.0 |
| 40 | `mouthRollLower` | 下唇内卷 | 嘴部 | 1.0 |
| 41 | `mouthRollUpper` | 上唇内卷 | 嘴部 | 1.0 |
| 42 | `mouthShrugLower` | 下唇上耸 | 嘴部 | 1.0 |
| 43 | `mouthShrugUpper` | 上唇上耸 | 嘴部 | 1.0 |
| 44 | `mouthSmileLeft` | 左嘴角上扬 | 嘴部 | 1.0 |
| 45 | `mouthSmileRight` | 右嘴角上扬 | 嘴部 | 1.0 |
| 46 | `mouthStretchLeft` | 左嘴角拉伸 | 嘴部 | 1.0 |
| 47 | `mouthStretchRight` | 右嘴角拉伸 | 嘴部 | 1.0 |
| 48 | `mouthUpperUpLeft` | 左上唇上抬 | 嘴部 | 1.0 |
| 49 | `mouthUpperUpRight` | 右上唇上抬 | 嘴部 | 1.0 |
| 50 | `noseSneerLeft` | 左皱鼻 | 鼻部 | 1.0 |
| 51 | `noseSneerRight` | 右皱鼻 | 鼻部 | 1.0 |

> 检索区域口径：数据保留完整 52 项，但相似度默认只使用 **43 项**：`_neutral`（索引 0）与
> 视线 gaze（`eyeLook*`，索引 11–18）**不参与检索（权重恒为 0）**。这与 C 组 `active_dims`（43 项）
> 和 D 组 `blendshape_names.py` 一致。
>
> 区域分组按 C/D 的统一口径（8 组）：`brow` 眉(5)、`cheek` 面颊(3)、`eyelid` 眼睑
> (`eyeBlink*`/`eyeSquint*`/`eyeWide*`，6 项)、`gaze` 视线(8，不参与)、`jaw` 下颌(4)、
> `mouth` 嘴(23)、`nose` 鼻(2)、`neutral` 中性(1，不参与)。B 的网页仍按原界面显示 5 个区域
> （眉/眼/鼻/嘴/面颊），局部检索时映射为 `眼睛→eyelid`、`嘴部→mouth+jaw`；`gaze` 任何情况下都不参与。
> 上表“默认基础权重”给 C/D 对齐用；整体/局部检索均为 `_neutral`=0、`eyeLook*`=0、其余=1.0
> （再乘以区域权重）。

## 3. 头部姿态（角度）的表示方式

| 项 | 规定 |
| --- | --- |
| 字段 / 类型 | `pose_deg`（Python JSON） / `pose`（浏览器对象）：`{ "yaw": number, "pitch": number, "roll": number }` 或 `null` |
| 单位 | 度（degree） |
| 来源 | 面部变换矩阵 `facialTransformationMatrixes[0]` 的左上 3×3 旋转矩阵 R |
| 分解公式 | `R = Rz(roll) · Ry(yaw) · Rx(pitch)`；`yaw = asin(-R[2][0])`、`pitch = atan2(R[2][1], R[2][2])`、`roll = atan2(R[1][0], R[0][0])` |
| 数据布局 | tasks-vision 的 `Matrix.data` 为列主序：`R[r][c] = data[c*4+r]`；Python 端矩阵按行主序读取 |
| 符号（已实测确认） | `yaw` 正值 = 头向**画面右侧**转（被拍者自身向左转）；负值 = 向画面左侧转。 `pitch` 正值 = **低头**；负值 = 抬头。 `roll` 正值 = 画面内**逆时针**（头向画面左侧倾） |
| 数值范围 | yaw、pitch 约 ±90°，roll 约 ±180°；本方案只使用实际可检测范围（见第五节可靠性建议） |
| 缺失处理 | 矩阵缺失/换算失败 → `null`；界面显示“姿态估计未配置”，角度筛选按未知姿态处理（默认排除） |
| 快速档位 | 正面：三段绝对值均 ≤15°；偏左/偏右：`|yaw|` 15~45°；仰视/俯视：`|pitch|` 15~45°（配置见 `poseConfig.js` 的 `QUICK_POSE_PRESETS`） |

**符号说明**：`yaw`/`pitch` 的正负方向不是通用惯例，必须写死在本规范里。B 组用 MAPIR 头部姿态数据集
（16 人 × 48 张，带 yaw/pitch/roll 标注）实测确认：本实现输出的 yaw 与数据集 yaw 异号
（数据集 yaw 正=画面左）、pitch 异号（数据集 pitch 正=抬头）、roll 同号；据此得到上表语义。
角度筛选与检索相似度相互独立：角度是**硬过滤**，不参与加权余弦的打分。

## 4. 输出结构

### 4.1 Python / JSON（入库与检索的权威格式）

字段见本目录 `B_表情特征样例.json`，`schema_version 1.1`。摘要：

```json
{
  "schema_version": "1.1",
  "source": "samples/portrait_demo.jpg",
  "mediapipe_version": "1.1.0",
  "model": "face_landmarker_float16_v1",
  "blendshape_order": ["_neutral", "browDownLeft", "...52项..."],
  "pose_deg_convention": {
    "unit": "degree",
    "yaw": "正值=头向画面右侧转；负值=头向画面左侧转",
    "pitch": "正值=低头；负值=抬头",
    "roll": "正值=画面内逆时针（头向画面左侧倾）",
    "source": "facial_transformation_matrix 欧拉分解（R=Rz·Ry·Rx）"
  },
  "num_faces": 1,
  "image_size": {"width": 820, "height": 1024},
  "faces": [{
    "face_index": 0,
    "blendshapes": {"_neutral": 0.0, "mouthSmileLeft": 0.9597, "...": 0.0},
    "blendshape_vector": [0.0, 0.8392, "...52项..."],
    "bbox_normalized": {"x": 0.3744, "y": 0.0998, "w": 0.2338, "h": 0.2398},
    "pose_deg": {"yaw": 1.79, "pitch": 3.89, "roll": 0.89}
  }]
}
```

`faces[]` 还有可选的 `landmarks_normalized`（478×3，仅 `--with-landmarks` 时输出，检索不需要）。
C 组入库时用 `blendshape_vector`（或按名称取的 `blendshapes`）与 `pose_deg`；D 组检索时用同一向量。

### 4.2 浏览器端 `faceDetector` 的统一对象（与 UI 对接）

```json
{
  "source": "wasm",
  "faceCount": 1,
  "multipleFaces": false,
  "blendshapeVector": [0.0000223, 0.839213, "...52项..."],
  "landmarkCount": 478,
  "landmarks": [{"x": 0.496, "y": 0.250, "z": -0.033}, "..."],
  "pose": {"yaw": 1.79, "pitch": 3.89, "roll": 0.89},
  "faceRect": {"x": 0.3744, "y": 0.0998, "w": 0.2338, "h": 0.2398}
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `source` | `'wasm' | 'backend' | 'demo' | 'manual'` | 数据来源；浏览器原型为 `wasm`，本地后端接入后为 `backend` |
| `faceCount` | int | 本帧检测到的人脸数；0 表示无人脸 → 上层不得产生参数 |
| `multipleFaces` | bool | 图片模式是否多人；多人时取面积最大的脸 |
| `blendshapeVector` | `(number|null)[52]` | 按第 2 节顺序；缺失维度 `null`，不补 0 |
| `landmarkCount` / `landmarks` | int / `{x,y,z}[]` | 通常 478 点，归一化坐标 |
| `pose` | `{yaw,pitch,roll}` 或 `null` | 第 3 节的姿态角（度） |
| `faceRect` | `{x,y,w,h}` 或 `null` | 归一化人脸框 |

## 5. 实际输出样例（真实检测结果）

- Python 端完整样例：`phase2/shared/B_表情特征样例.json`（原始输入图随阶段一归档移出；样例值保留）
- 浏览器端完整对象样例：`phase2/shared/B_faceDetector_result_sample.json`

关键值核对（同一张 `portrait_demo.jpg`，Python 1.1.0 与浏览器 tasks-vision 1.4.0 对比）：

| 项 | Python | 浏览器 | 差 |
| --- | --- | --- | --- |
| `mouthSmileLeft` | 0.9597（JSON 4 位小数） | 0.959667 | < 8.3e-5 |
| `browDownLeft` | 0.8392 | 0.839213 | < 1e-4 |
| `pose.yaw / pitch / roll` | 1.79 / 3.89 / 0.89 | 1.7925 / 3.8935 / 0.8856 | 基本一致 |
| 52 维向量最大绝对差 | — | — | 8.3e-5（Python JSON 舍入造成） |

## 6. 一致性（C/D 必读）

1. **只能用锁定的模型文件**，不要用自己下载的模型或默认模型；浏览器端 tasks-vision 版本固定 1.4.0。
2. **按名称映射 52 项，不能按下标**：MediaPipe 返回的 categories 用 `categoryName` 对齐本表顺序。
3. **不做二次归一化**：原始输出即 0~1；缺失维度记 `null`；全缺素材不参与检索。
4. **建库与查询同环境**：C 用 Python 提取的向量与浏览器查询向量要能比；同图实测差 < 1e-4，
   如换版本先跑 `portrait_demo.jpg` 对照本节表值，偏差 > 0.02 必须统一环境。
5. **C 入库字段与角度分类**建议直接存 `vector(52) + yaw/pitch/roll`（缺姿态存 null）；
   角度阈值/分类标准以 C 文档和统一接口为准（B 的角度可靠性结论见
   `phase2/B/头部角度提取与可靠性验证.md`）。
6. **D 检索**：`searchParameters` 始终是完整 52 维；局部检索/区域权重按第 2 节区域口径；
   姿态筛选是独立硬过滤；相似度仅为排序分，不是概率，也不是人脸身份相似度。

## 7. 默认值与异常约定（汇总）

| 场景 | `blendshapeVector` | `pose` | 备注 |
| --- | --- | --- | --- |
| 纯手动输入 | 全 `0.0` | `null`（除非用户手动设） | 界面 `inputSource='manual'` |
| 摄像头实时、有人脸 | 52 个 0~1 | `{yaw,pitch,roll}` | 约 10 fps 更新 |
| 摄像头实时、无人脸 | 上次值保留为“实时值”，但 `faceDetected=false`；不得伪造新值 | 置 `null` | 界面显示“未检测到人脸” |
| 图片输入、有人脸 | 52 个 0~1 | `{yaw,pitch,roll}` | 多人取最大脸并提示 |
| 图片输入、无人脸 | `null`/清空 | `null` | 明确提示“未检测到人脸”，本次不入检索 |
| 引擎未就绪 | `null` | `null` | 来源 `unavailable`/`error`，不产生假数据 |

## 8. 调用示例

浏览器（与 UI 一致）：

```js
import { faceDetector } from './js/services/faceDetector.js';
await faceDetector.init();                       // status 变为 'running'
const imgRes = await faceDetector.detectImage(imageEl);   // 图片（IMAGE 模式）
const vidRes = await faceDetector.detectVideoFrame(videoEl, performance.now()); // 视频（VIDEO 模式）
const vec = imgRes.blendshapeVector;             // 52 维，顺序见第 2 节
const pose = imgRes.pose;                        // {yaw,pitch,roll} 度
```

Python（C 组建库/复核）：

```python
from expression_features import create_landmarker, extract_expressions, to_mp_image
lm = create_landmarker(running_mode="IMAGE", with_pose=True)
faces = extract_expressions(lm.detect(to_mp_image(cv2_img)))
vec52 = faces[0].vector          # np.float32 (52,)
pose = faces[0].pose_deg         # {"yaw":..., "pitch":..., "roll":...}
```

## 9. 版本记录

| 日期 | 变更 |
| --- | --- |
| 2026-12-12 | 52 项顺序 v1、JSON schema 1.0、模型 SHA256 锁定 |
| 2026-12-14 | schema 1.1：新增 `pose_deg`；其余字段不变 |
| 2026-12-16 | 姿态符号实测确认并写入 `pose_deg_convention`；浏览器端 tasks-vision 1.4.0 与 Python 输出对齐验证；接口说明定稿 |

**疑问**：参数名/顺序/模型问题找 B；素材字段与授权找 C；检索算法与接口参数找 D。
