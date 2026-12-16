# C 模块接口说明：素材库（阶段二）

> 供主负责人汇总进统一接口规范。C 提供素材库字段、图片 ID/路径、表情特征存储格式、角度分类标准及数据样例。
> 阶段一已有成果（《素材清单.csv》《数据集调研文档.md》《后续素材库建设方案.md》等）可直接沿用，本文件是阶段二的正式定稿版。
> **状态（2026-12-16 更新）**：B 侧 3 项已通过核对 B 组交付代码确认闭环，欧拉顺序已按 B 实现修正；现仅 D 侧 2 处待确认（见文末）。B 的提特征代码 `phase1/B_mediapipe/batch_extract.py` 与模型 `models/face_landmarker.task` 均已交付在仓库中。

## 一、素材库字段及含义

素材库 = `素材清单.csv`（元数据，权威源）+ `features/features.jsonl`（表情特征）+ 飞书全量图（图片本体）。

### 1.1 素材清单.csv 字段（共 15 列，阶段一沿用）

| 字段 | 类型 | 含义 | 取值/示例 | 必填 |
|---|---|---|---|---|
| image_id | string | 图片唯一编号，与文件名一一对应 | `IMG000001` | 是 |
| file_path | string | 相对路径（相对 C_dataset），程序按此直接取图 | `images/samples/IMG000001.jpg` 或 `images/IMG000001.jpg` | 是 |
| expression | string | 标注用表情类别（**保留但不参与检索/筛选**，见决策1） | `happy/sad/neutral/...` | 否 |
| angle | string | 角度离散档位（见第三节），**检索筛选先用离散档** | `front` / `yaw_left_30` 等 | 是 |
| width | int | 像素宽 | `1280` | 是 |
| height | int | 像素高 | `1572` | 是 |
| blur_score | float | 拉普拉斯方差，越大越清晰；入库阈值 ≥40 | `328.0` | 是 |
| duplicate_of | string | 若判为重复，指向原图 image_id；否则空 | 空 / `IMG000012` | 否 |
| sha256 | string | 图片内容 SHA-256，校验下载一致性 | 64 位十六进制 | 是 |
| storage | string | 存储位置 | `local_sample` / `feishu` | 是 |
| feishu_url | string | 飞书单图直链（组织内可读） | `https://nankai.feishu.cn/file/...` | 是 |
| source | string | 来源 URL（署名/溯源） | Commons/Flickr 链接 | 是 |
| license | string | 授权许可 | `cc by 4.0` 等 | 是 |
| status | string | 记录状态 | `ok` | 是 |
| notes | string | 备注：摄影者、标题等署名信息 | 自由文本 | 否 |

### 1.2 数据字典要点

- **无 person_id 字段**（阶段一评审已删除，对检索无意义）。
- **文件名不含标签**：标签只存 CSV，改标签无需改文件/飞书名。
- **图片 ID 规则**：`IMG` + 6 位零填充序号，从 `IMG000001` 起连续、唯一、不复用。序号是全局唯一键，不代表表情/角度。
- **路径统一**：无论样例图还是全量图，`file_path` 都指向「下载到本地后可直接读取」的相对路径；调用方用同一逻辑取图，无需关心图来自仓库还是飞书。全量图用 `tools/download_from_feishu.py` 按清单下载到 `images/` 根目录后即得到该路径。

## 二、表情特征存储格式

### 2.1 features.jsonl（权威源，每行一张图）

```json
{"image_id":"IMG000001","path":"images/samples/IMG000001.jpg",
 "feature_type":"blendshapes_52","vector":[0.00,0.05,0.02,0.10, ... ],
 "pose":{"yaw":1.79,"pitch":3.89,"roll":0.89,"euler":"R=Rz(roll)*Ry(yaw)*Rx(pitch)","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker_float16_v1@schema1.1","source":"https://commons.wikimedia.org/...","license":"cc by 4.0"}
```

- `vector`：**长度固定 52**，MediaPipe Face Landmarker 原生 Blendshapes，**顺序严格按官方 52 项（见 2.2）**，每个元素 0~1 浮点。默认值：无表情时 `_neutral`(索引0)≈1.0，其余≈0.0。由 C 适配层从 B 输出的 `faces[0].blendshape_vector` 原样转存，**不重排、不删项**。
- `pose`：连续头部角度，单位 **degree（已由 B 代码确认）**，欧拉顺序为 B 组 `matrix_to_euler_deg()` 的实际实现 **`R = Rz(roll)·Ry(yaw)·Rx(pitch)`（即 ZYX）**——**不是早期草案写的 YXZ**。D/C 直接消费 B 输出的 `pose_deg` 即可，不要自行重分解矩阵。yaw/pitch 正负方向 B 尚未固定（只保证绝对值=偏离正脸角度），方向档待实测，见 3.2。
- `angle_discrete`：由 pose 离散化得到的档位（见第三节），与清单 `angle` 字段语义一致。
- `active_dims`：**相似度计算实际使用的维度索引列表**——默认排除 `_neutral`(0) 与视线 gaze(11–18)，共排除 9 项，剩 43 项。**这是给 D 的现成掩码**，D 做整体检索时按此取子集即可；局部检索再按区域分组（2.3）取更细子集。**注意：vector 本身保留完整 52 项，排除只发生在计算阶段**，方便日后换用不同掩码而不必重提特征。
- `model_version`：填 B 代码常量 `model = "face_landmarker_float16_v1"` + `schema_version = "1.1"`；运行环境 `mediapipe 1.1.0`，模型文件校验值见 B 的 `manifest.json`。**此项已无需 B 再确认。**

### 2.1.1 B 组输出 → C 特征格式的字段映射（已核实）

B 已交付的 `phase1/B_mediapipe/batch_extract.py` 直接产出 `features.csv` / `features.jsonl` / `rejected.csv` / `manifest.json`。其 `features.jsonl` 每行形如：

```json
{"schema_version":"1.1","file":"IMG000001.jpg","image_size":{"width":820,"height":1024},
 "detected_faces":1,"model":"face_landmarker_float16_v1","mediapipe_version":"1.1.0",
 "blendshape_order":[...52项...],"pose_deg_convention":{"unit":"degree",...},
 "faces":[{"face_index":0,"blendshapes":{...},"blendshape_vector":[...52...],
           "bbox_normalized":{...},"pose_deg":{"yaw":1.79,"pitch":3.89,"roll":0.89}}]}
```

C 侧 `tools/extract_features.py`（**阶段三实现**）的职责是「调用 B 工具 + 适配」，不是从零调模型：

| B 输出字段 | → C features.jsonl 字段 | 处理 |
|---|---|---|
| `file` | `path` | 按文件名与清单 `image_id` 关联 |
| （清单 `image_id`） | `image_id` | C 适配层回填 |
| `faces[0].blendshape_vector` | `vector` | 原样转存 52 项，不重排 |
| `faces[0].pose_deg` | `pose.{yaw,pitch,roll}` | 原样转存，单位已是 degree |
| `blendshape_order` | （写入 `features_meta.json`） | 校验与 2.2 一致 |
| `model` + `schema_version` | `model_version` | 拼接为 `face_landmarker_float16_v1@schema1.1` |
| （C 按 3.2 计算） | `angle_discrete` | C 适配层新增 |
| （C 按 2.1/2.3 固定） | `active_dims` | C 适配层新增 |
| （清单 `source`/`license`） | `source`/`license` | C 适配层回填 |
| `rejected.csv` | — | 交 C 清洗：`no_face`/`multiple_faces` 淘汰，`decode_error` 删文件 |

> 环境校准：B 文档要求先用 `python run_image.py samples/portrait_demo.jpg --out-dir _check` 对照已知数值（±0.02），确认模型/mediapipe 版本一致后再批量提特征，否则 C 建的库和 B 查询的向量不在同一空间。

### 2.2 52 项 Blendshapes 名称与顺序（0–51，MediaPipe 官方顺序）

0 `_neutral`；1 `browDownLeft`；2 `browDownRight`；3 `browInnerUp`；4 `browOuterUpLeft`；5 `browOuterUpRight`；6 `cheekPuff`；7 `cheekSquintLeft`；8 `cheekSquintRight`；9 `eyeBlinkLeft`；10 `eyeBlinkRight`；11 `eyeLookDownLeft`；12 `eyeLookDownRight`；13 `eyeLookInLeft`；14 `eyeLookInRight`；15 `eyeLookOutLeft`；16 `eyeLookOutRight`；17 `eyeLookUpLeft`；18 `eyeLookUpRight`；19 `eyeSquintLeft`；20 `eyeSquintRight`；21 `eyeWideLeft`；22 `eyeWideRight`；23 `jawForward`；24 `jawLeft`；25 `jawOpen`；26 `jawRight`；27 `mouthClose`；28 `mouthDimpleLeft`；29 `mouthDimpleRight`；30 `mouthFrownLeft`；31 `mouthFrownRight`；32 `mouthFunnel`；33 `mouthLeft`；34 `mouthLowerDownLeft`；35 `mouthLowerDownRight`；36 `mouthPressLeft`；37 `mouthPressRight`；38 `mouthPucker`；39 `mouthRight`；40 `mouthRollLower`；41 `mouthRollUpper`；42 `mouthShrugLower`；43 `mouthShrugUpper`；44 `mouthSmileLeft`；45 `mouthSmileRight`；46 `mouthStretchLeft`；47 `mouthStretchRight`；48 `mouthUpperUpLeft`；49 `mouthUpperUpRight`；50 `noseSneerLeft`；51 `noseSneerRight`。

> **已核对一致（2026-12-16）**：与 B 组代码 `phase1/B_mediapipe/expression_features.py::BLENDSHAPE_NAMES` 及样例 JSON 的 `blendshape_order` 逐项相同。任何重排都会导致 D 的向量比较错位，三方均不得改动。

### 2.3 区域分组映射（供 D 局部检索 / 区域权重）

| 区域组 | 索引 | 项数 | 说明 |
|---|---|---:|---|
| brow 眉毛 | 1–5 | 5 | browDown/InnerUp/OuterUp |
| cheek 脸颊 | 6–8 | 3 | cheekPuff/Squint |
| eyelid 眼睑 | 9–10, 19–22 | 6 | Blink/Squint/Wide |
| gaze 视线 | 11–18 | 8 | eyeLook，**默认不参与相似度** |
| jaw 下颌 | 23–26 | 4 | jawOpen/Left/Right/Forward |
| mouth 嘴 | 27–49 | 23 | Smile/Frown/Close/Pucker… |
| nose 鼻 | 50–51 | 2 | noseSneer |
| neutral 中性 | 0 | 1 | `_neutral`，**默认不参与相似度** |

合计 52。D 的局部检索按组名取索引子集；区域权重即对所选组的向量分量加权后计算距离。

> ⚠️ **口径差异（待 D 确认）**：B 组 `C_D使用说明.md` 中的 `REGIONS` 示例分 **7 组**（`eye` 为 14 项且 `gaze` 是其子集、无独立 `neutral` 组，并建议 `{"gaze":0.3}` 降权），与本表 **8 组**（`eyelid` 与 `gaze` 互斥拆分、`neutral` 单列、gaze 默认排除）不同。**C 以本表为准**，理由是视线与中性项不应参与表情距离；请 D 确认采用本口径，统一后 B 文档中的降权建议作废。

### 2.4 特征元数据 features_meta.json

记录模型版本、task 文件 SHA256、mediapipe 版本、52 项名称顺序、`active_dims`、区域分组、提取日期与 B 工具的运行参数，供 D 复现和对齐。

## 三、角度分类标准（连续 + 离散双轨）

### 3.1 连续值 pose

`pose = {yaw, pitch, roll}`，单位 **degree（B 代码已确认）**。欧拉顺序为 B 组 `matrix_to_euler_deg()` 的实际实现 **`R = Rz(roll)·Ry(yaw)·Rx(pitch)`（ZYX）**，不是早期草案的 YXZ；C/D 直接消费 B 输出的 `pose_deg`，不要自行重分解。roll 正值=画面内逆时针（B 已用旋转图片验证）。供 D 做可调阈值的精确筛选。

### 3.2 离散档 angle（与清单 `angle` 字段一致）

- **yaw 5 档**（左右偏转）：`yaw_left_30`（≤−30°）、`yaw_left_15`（−30°~−15°）、`front`（−15°~15°）、`yaw_right_15`（15°~30°）、`yaw_right_30`（≥30°）。
- **pitch 3 档**（俯仰）：`pitch_up`（≤−15°）、`level`（−15°~15°）、`pitch_down`（≥15°）。
- **roll**：暂只存连续值，不分类（阶段二不涉及歪头筛选）。

> ⚠️ **方向符号待实测（B 的限制）**：B 组明确 yaw/pitch 的**正负方向尚未固定**，只保证绝对值=偏离正脸角度。因此 `yaw_left_*`/`yaw_right_*`、`pitch_up`/`pitch_down` 的方向判定需阶段三用明确转头/抬头样本实测后才能启用；在此之前按 |yaw|、|pitch| 归入对应幅度档，方向标注 `direction_pending`。阈值可在联调时微调，**档位名保持不变**，避免 D 改代码。

### 3.3 数据样例（真实清单行 + 真实特征数值）

清单真实行（IMG000001，摘自阶段一 `素材清单.csv`）：

```csv
IMG000001,images/samples/IMG000001.jpg,sad,front,1280,1572,328.0,,dbec6ecc1674a59335dd9d6570d5e40c4815d154150d8e0191c8672c36e884b9,local_sample,https://nankai.feishu.cn/file/JHylbxLTxoMMRHxFvW2ckErrnne,https://commons.wikimedia.org/wiki/File%3A...jpg,cc by 4.0,ok,Wellcome/Duchenne 表情研究...
```

特征真实样例：**数值全部取自 B 组校准样例 `phase1/B_mediapipe/samples/portrait_demo_blendshapes.json`**（820×1024，非 IMG000001；IMG000001 的真实向量待阶段三批量提取），这里只演示 C 的目标字段结构：

```json
{"image_id":"<待与清单关联>","path":"images/portrait_demo.jpg","feature_type":"blendshapes_52",
 "vector":[0.0,0.8392,0.818,0.0005,0.0003,0.0004,0.0011,0.0,0.0,0.2695,0.2571,0.1518,0.1777,0.0332,0.135,0.1768,0.0742,0.1009,0.1203,0.741,0.6576,0.003,0.0048,0.0024,0.0013,0.1227,0.0001,0.026,0.0143,0.0143,0.0007,0.0007,0.0068,0.0005,0.0255,0.0845,0.1567,0.0996,0.0026,0.0022,0.0083,0.0573,0.0059,0.0043,0.9597,0.934,0.1538,0.1631,0.7633,0.7556,0.0,0.0],
 "pose":{"yaw":1.79,"pitch":3.89,"roll":0.89,"euler":"R=Rz(roll)*Ry(yaw)*Rx(pitch)","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker_float16_v1@schema1.1","source":"B组校准样例","license":"内部样例"}
```

该样例的已知校准值（B 文档，容许 ±0.02）：`mouthSmileLeft=0.9597`、`mouthSmileRight=0.9340`、`eyeSquintLeft=0.7410`、`browDownLeft=0.8392`、`pose_deg=1.79/3.89/0.89`。**批量建库前必须先跑通此校准**，否则向量不可比。

## 四、待 D 确认（B 侧已闭环，仅剩 2 处）

**B 侧 3 项已通过核对代码确认，无需再回复**（证据均在上述链接指向的仓库文件中）：
1. ~~52 项名称/顺序~~：`expression_features.py::BLENDSHAPE_NAMES` 与 2.2 逐项一致。
2. ~~角度单位与欧拉顺序~~：单位 degree；实际 `R=Rz(roll)·Ry(yaw)·Rx(pitch)`（ZYX），C 文档已据此修正，不再用 YXZ。
3. ~~模型版本~~：`face_landmarker_float16_v1`，`schema_version=1.1`，`mediapipe 1.1.0`，模型 SHA256 见 B 的 `manifest.json`。

**请 D 回复以下 2 项：**

4. **区域分组与掩码口径**：整体/局部检索是否按 `active_dims`（默认排除 gaze 11–18 与 neutral 0，用 43 项）和 **2.3 的 C 侧 8 组映射**实现？注意 B 文档中的 `REGIONS` 是 7 组、gaze 为 eye 子集且建议降权，与本口径不同——请明确以哪套为准（C 建议以 2.3 为准）。区域权重即对选中组分量加权算距离。
5. **特征读取格式**：D 读 `features.jsonl` 即可，还是需要 C 另转 `.npy` 矩阵？（真实向量将在阶段三由 B 的 `batch_extract.py` 提取、C 的适配层转换后产出；阶段二已定死格式。）

> 另需 D 知悉：yaw/pitch 正负方向 B 尚未固定（见 3.2），阶段三会实测后补左右/上下方向标签；角度筛选在实测前只能按幅度档验证。
