# C 模块接口说明：素材库（阶段二）

> 供主负责人汇总进统一接口规范。C 提供素材库字段、图片 ID/路径、表情特征存储格式、角度分类标准及数据样例。
> 阶段一已有成果（《素材清单.csv》《数据集调研文档.md》《后续素材库建设方案.md》等）可直接沿用，本文件是阶段二的正式定稿版。
> **状态（2026-12-18 更新）：B、D 两侧全部确认闭环，无待确认项。** B 的提特征代码 `phase1/B_mediapipe/batch_extract.py`、模型 `models/face_landmarker.task`、角度验证报告 `phase2/phase2/B/头部角度提取与可靠性验证.md` 均已交付；D 已按本说明 2.3/3.2 实现（`phase1/D_retrieval/blendshape_names.py`，群内已确认）。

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
{"image_id":"IMG000001","path":"images/IMG000001.jpg",
 "feature_type":"blendshapes_52","vector":[0.0,0.7025,0.7245,0.0003, ... ],
 "pose":{"yaw":-1.26,"pitch":-11.86,"roll":1.07,"euler":"R=Rz(roll)*Ry(yaw)*Rx(pitch)","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},
 "pose_class":"front","pose_reliable":true,
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker_float16_v1@schema1.1","source":"https://commons.wikimedia.org/...","license":"cc by 4.0"}
```

- **`vector`（字段名就是 `vector`，不是 `blendshape_vector`）**：**长度固定 52**，MediaPipe Face Landmarker 原生 Blendshapes，**顺序严格按官方 52 项（见 2.2）**，每个元素 0~1 浮点。默认值：无表情时 `_neutral`(索引0)≈1.0，其余≈0.0。由 C 适配层从 B 输出的 `faces[0].blendshape_vector` 原样转存，**不重排、不删项**。
  > ⚠️ **联调必读**：B 原始输出里的字段名是 `faces[0].blendshape_vector`（见 2.1.1），C 正式库里的字段名是 `vector`。D 群内说"读 jsonl 里的 blendshape_vector"应理解为 C 库里的 **`vector`**——按 C 接口 2.1 读取即可，别按 B 的嵌套层级取值。
- `pose`：连续头部角度，单位 **degree**，欧拉顺序 **`R = Rz(roll)·Ry(yaw)·Rx(pitch)`（ZYX）**。**符号已由 B 实测确定**（见 3.1），直接消费 B 输出的 `pose_deg`，不要自行重分解。大角度或漏检时可为 `null`（对应 D 实验中 4 张检不到脸的图）。
- `angle_discrete`：由 pose 离散化得到的档位（见 3.2），与清单 `angle` 字段语义一致。
- `pose_class` / `pose_reliable`：**角度可靠性分级**（新增，来自 B 验证报告 5.2，见 3.4）。`pose_class ∈ {front, mild, moderate, large}`，`pose_reliable = (pose_class ∈ {front, mild})`。核心检索集合默认只含 `pose_reliable=true`；大角度图保留备查、不默认参与检索。
- `active_dims`：**相似度计算实际使用的维度索引列表**——默认排除 `_neutral`(0) 与视线 gaze(11–18)，共排除 9 项，剩 43 项。**这是给 D 的现成掩码**，D 做整体检索时按此取子集即可；局部检索再按区域分组（2.3）取更细子集。**vector 本身保留完整 52 项**，排除只发生在计算阶段。**D 已确认采用此口径**（见第四节）。
- `model_version`：填 B 代码常量 `model = "face_landmarker_float16_v1"` + `schema_version = "1.1"`；运行环境 `mediapipe 1.1.0`，模型文件校验值见 B 的 `manifest.json`。

### 2.1.1 B 组输出 → C 特征格式的字段映射（已核实）

B 已交付的 `phase1/B_mediapipe/batch_extract.py` 直接产出 `features.csv` / `features.jsonl` / `rejected.csv` / `manifest.json`。其 `features.jsonl` 每行形如：

```json
{"schema_version":"1.1","file":"IMG000001.jpg","image_size":{"width":820,"height":1024},
 "detected_faces":1,"model":"face_landmarker_float16_v1","mediapipe_version":"1.1.0",
 "blendshape_order":[...52项...],"pose_deg_convention":{"unit":"degree",...},
 "faces":[{"face_index":0,"blendshapes":{...},"blendshape_vector":[...52...],
           "bbox_normalized":{...},"pose_deg":{"yaw":1.79,"pitch":3.89,"roll":0.89}}]}
```

C 侧 `tools/extract_features.py`（**已实现，2026-12-19**；已用 14 张真实样例联调跑通，产物见 `phase1/C_dataset/images/dev_sample/`）的职责是「调用 B 工具 + 适配」，不是从零调模型：

| B 输出字段 | → C features.jsonl 字段 | 处理 |
|---|---|---|
| `file` | `path` | 按文件名与清单 `image_id` 关联 |
| （清单 `image_id`） | `image_id` | C 适配层回填 |
| `faces[0].blendshape_vector` | **`vector`** | 原样转存 52 项，不重排；注意改字段名 |
| `faces[0].pose_deg` | `pose.{yaw,pitch,roll}` | 原样转存，单位已是 degree；符号语义见 3.1 |
| （C 按 3.2/3.4 计算） | `angle_discrete`、`pose_class`、`pose_reliable` | C 适配层新增 |
| `blendshape_order` | （写入 `features_meta.json`） | 校验与 2.2 一致 |
| `model` + `schema_version` | `model_version` | 拼接为 `face_landmarker_float16_v1@schema1.1` |
| （C 按 2.1/2.3 固定） | `active_dims` | C 适配层新增 |
| （清单 `source`/`license`） | `source`/`license` | C 适配层回填 |
| `rejected.csv` | — | 交 C 清洗：`no_face`/`multiple_faces` 淘汰，`decode_error` 删文件 |

> 环境校准：先用 `python run_image.py samples/portrait_demo.jpg --out-dir _check` 对照已知数值（±0.02），确认模型/mediapipe 版本一致后再批量提特征。

### 2.2 52 项 Blendshapes 名称与顺序（0–51，MediaPipe 官方顺序）

0 `_neutral`；1 `browDownLeft`；2 `browDownRight`；3 `browInnerUp`；4 `browOuterUpLeft`；5 `browOuterUpRight`；6 `cheekPuff`；7 `cheekSquintLeft`；8 `cheekSquintRight`；9 `eyeBlinkLeft`；10 `eyeBlinkRight`；11 `eyeLookDownLeft`；12 `eyeLookDownRight`；13 `eyeLookInLeft`；14 `eyeLookInRight`；15 `eyeLookOutLeft`；16 `eyeLookOutRight`；17 `eyeLookUpLeft`；18 `eyeLookUpRight`；19 `eyeSquintLeft`；20 `eyeSquintRight`；21 `eyeWideLeft`；22 `eyeWideRight`；23 `jawForward`；24 `jawLeft`；25 `jawOpen`；26 `jawRight`；27 `mouthClose`；28 `mouthDimpleLeft`；29 `mouthDimpleRight`；30 `mouthFrownLeft`；31 `mouthFrownRight`；32 `mouthFunnel`；33 `mouthLeft`；34 `mouthLowerDownLeft`；35 `mouthLowerDownRight`；36 `mouthPressLeft`；37 `mouthPressRight`；38 `mouthPucker`；39 `mouthRight`；40 `mouthRollLower`；41 `mouthRollUpper`；42 `mouthShrugLower`；43 `mouthShrugUpper`；44 `mouthSmileLeft`；45 `mouthSmileRight`；46 `mouthStretchLeft`；47 `mouthStretchRight`；48 `mouthUpperUpLeft`；49 `mouthUpperUpRight`；50 `noseSneerLeft`；51 `noseSneerRight`。

> **三方已统一（2026-12-18）**：C 与 B 的 `expression_features.py::BLENDSHAPE_NAMES`、D 的 `phase1/D_retrieval/blendshape_names.py` 逐项一致。D 曾因自己写了一份 51 项（漏 `_neutral`）导致维度错位，现已统一引用 B 的定义——**三方共用一份，不得各写各的**。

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

合计 52。**D 已确认采用本表 8 组口径**（`blendshape_names.py::REGIONS_C`，群内 12-18 确认）：整体/局部检索按 `active_dims`（默认 43 项）与本表取子集，区域权重即对选中组分量加权。B 文档早期 `REGIONS` 的 7 组 + gaze 降权 0.3 方案**以本表为准、作废**。

### 2.4 特征元数据 features_meta.json

记录模型版本、task 文件 SHA256、mediapipe 版本、52 项名称顺序、`active_dims`、区域分组、提取日期与 B 工具的运行参数，供 D 复现和对齐。

## 三、角度分类标准（连续 + 离散双轨）

### 3.1 连续值 pose（符号已实测确定）

`pose = {yaw, pitch, roll}`，单位 **degree**，欧拉顺序 **`R = Rz(roll)·Ry(yaw)·Rx(pitch)`（ZYX）**。B 用 MAPIR 数据集 768 张多角度真脸实测并对齐标注后，**符号已定稿**（见 `phase2/phase2/B/头部角度提取与可靠性验证.md` 2.2）：

| 维度 | 正值 | 负值 | 与 C 档位对应 |
|---|---|---|---|
| yaw | 头向**画面右侧**转 | 头向画面左侧转 | 正→`yaw_right_*`，负→`yaw_left_*` |
| pitch | **低头** | 抬头 | 正→`pitch_down`，负→`pitch_up` |
| roll | 画面内**逆时针**（头向画面左侧倾） | 顺时针 | 暂不分类 |

姿态估计精度（对齐符号后）：yaw MAE 6.0°、pitch 5.7°、roll 5.0°——**适合做筛选，不能当精确量角器**。

### 3.2 离散档 angle（与清单 `angle` 字段一致）

- **yaw 5 档**（左右偏转）：`yaw_left_30`（≤−30°）、`yaw_left_15`（−30°~−15°）、`front`（−15°~15°）、`yaw_right_15`（15°~30°）、`yaw_right_30`（≥30°）。
- **pitch 3 档**（俯仰）：`pitch_up`（≤−15°）、`level`（−15°~15°）、`pitch_down`（≥15°）。
- **roll**：暂只存连续值，不分类（阶段二不涉及歪头筛选）。

> ✅ **方向档已可启用**：3.1 的符号实测确认后，`yaw_left_*`/`yaw_right_*`、`pitch_up`/`pitch_down` 的方向语义已确定，无需再标 `direction_pending`。C 写档位、D 做筛选统一按 3.1 的符号表。阈值可在联调时微调，**档位名保持不变**，避免 D 改代码。D 的界面快捷选项已按此语义设置（偏左 yaw −45~−15 / 偏右 15~45 / 仰视 pitch −45~−15 / 俯视 15~45）。

### 3.3 数据样例（真实清单行 + 真实特征数值）

清单真实行（IMG000001，摘自阶段一 `素材清单.csv`）：

```csv
IMG000001,images/samples/IMG000001.jpg,sad,front,1280,1572,328.0,,dbec6ecc1674a59335dd9d6570d5e40c4815d154150d8e0191c8672c36e884b9,local_sample,https://nankai.feishu.cn/file/JHylbxLTxoMMRHxFvW2ckErrnne,https://commons.wikimedia.org/wiki/File%3A...jpg,cc by 4.0,ok,Wellcome/Duchenne 表情研究...
```

特征样例（**全部字段为真实值**，取自 C 联调包 `phase1/C_dataset/images/dev_sample/features.jsonl` 的 IMG000001，由 C 适配层用 B 模型真实重提，2026-12-19；`vector` 与 D 实验产物逐项一致，`pose` 为 D 产物所缺、本次补齐）：

```json
{"image_id":"IMG000001","path":"images/IMG000001.jpg","feature_type":"blendshapes_52",
 "vector":[0.0,0.7025,0.7245,0.0003,0.0005,0.0003,0.0001,0.0,0.0,0.2158,0.0898,0.2157,0.2028,0.0066,0.2208,0.2798,0.0257,0.0444,0.0479,0.5128,0.5085,0.005,0.0043,0.0001,0.0088,0.1303,0.0001,0.0066,0.0102,0.0023,0.0016,0.0026,0.0013,0.0043,0.0088,0.0145,0.0257,0.0248,0.0138,0.0001,0.3381,0.1023,0.0148,0.0045,0.0,0.0,0.0002,0.0025,0.0002,0.0001,0.0,0.0],
 "pose":{"yaw":-1.26,"pitch":-11.86,"roll":1.07,"euler":"R=Rz(roll)*Ry(yaw)*Rx(pitch)","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},"pose_class":"front","pose_reliable":true,
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker_float16_v1@schema1.1","expression":"sad","source":"https://commons.wikimedia.org/wiki/File%3A...","license":"cc by 4.0"}
```

> 环境校准基准（B 文档，±0.02）：`mouthSmileLeft=0.9597`、`mouthSmileRight=0.9340`、`eyeSquintLeft=0.7410`、`browDownLeft=0.8392`、`pose_deg=1.79/3.89/0.89`（样例图 portrait_demo.jpg）。批量建库前先跑通此校准。

### 3.4 角度可靠性分级（B 验证报告给 C 的结论）

B 用 768 张多角度真脸验证：检出率随角度下降（|yaw| 0–15° 95.7% → 15–30° 92.6% → 30–45° 87.9% → >45° 66.8%；|pitch| >30° 76.5%），且**表情参数随角度漂移**（同人 43 维余弦相似度：正面 0.73 → |yaw|>45° 0.65 → |pitch|>30° 0.57）。据此定 `pose_class`：

| pose_class | 判定条件 | 用途 |
|---|---|---|
| `front` 正面 | \|yaw\|≤15 且 \|pitch\|≤15 且 \|roll\|≤15 | 核心检索库 |
| `mild` 轻度 | 15<\|yaw\|≤30 或 15<\|pitch\|≤20 或 15<\|roll\|≤20 | 可检索，标 pose_class |
| `moderate` 中度 | 30<\|yaw\|≤45 或 20<\|pitch\|≤30 | 降权/仅在角度筛选命中时展示 |
| `large` 大角度 | \|yaw\|>45 或 \|pitch\|>30 | 默认不进核心检索，保留备查 |

- **核心库（默认检索）建议以 front + mild 为主**；大角度图保留但不默认参与，避免"检得到但参数不可靠"污染结果。
- 每张素材至少存 `yaw/pitch/roll` + `pose_class`；缺姿态记 `null`，`pose_reliable=false`。
- B 提示：大角度下 `eyeBlink*`、`eyeSquint*`、`browOuterUp*`、`browInnerUp`、`mouthPucker`、`mouthShrugLower` 混入姿态噪声明显，D 可在大角度时对这些组降权（与角度筛选独立）。
- 该分级影响 C 的扩充计划：阶段三补角度素材时**优先覆盖 front/mild 的可靠区间**，不以追求大角度数量为目标。

## 四、三方接口对齐结论（全部闭环）

| # | 项目 | 结论 | 证据 |
|---|---|---|---|
| 1 | 52 项名称/顺序 | 三方统一 52 项，C/B/D 逐项一致 | B `BLENDSHAPE_NAMES`、D `blendshape_names.py`、本说明 2.2 |
| 2 | 角度单位/欧拉序/符号 | degree，`R=Rz·Ry·Rx`（ZYX）；yaw 正=画面右转、pitch 正=低头、roll 正=逆时针 | B 角度验证报告 2.2（实测） |
| 3 | 模型版本 | `face_landmarker_float16_v1@schema1.1`，mediapipe 1.1.0 | B 代码常量与 `manifest.json` |
| 4 | 区域分组与掩码 | **采用本说明 2.3 的 8 组 + active_dims 43 项**；B 的 7 组 + gaze 降权 0.3 作废 | D 群内确认（12-18）+ `REGIONS_C` |
| 5 | 特征读取格式 | **D 只读 `features.jsonl`，不需要 `.npy`**；用 numpy 读 `vector` 拼矩阵即可 | D 群内确认（12-18） |
| 6 | 角度筛选 | 独立于相似度；实测前按幅度档验证，现符号已定可启用方向档，档位名不变 | D 群内确认 + 本说明 3.1/3.2 |

**阶段三联调注意**：
1. C 产出的正式 `features.jsonl` 按本说明 2.1 **完整格式**（含 `vector`/`pose`/`pose_class`/`source`/`license`）；D 现有 `real_features.jsonl` 是实验产物（仅 `vector`/`active_dims`/`expression` 等，无姿态），两者不要混用。
2. D 实验中 IMG000003/010/011/030 检不到脸、IMG000021 标注 disgust 但参数近似开心（电极干扰老照片）——C 需在阶段三清洗/替换这几张，避免污染检索结果。
