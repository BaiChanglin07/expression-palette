# C 模块接口说明：素材库（阶段二）

> 供主负责人汇总进统一接口规范。C 提供素材库字段、图片 ID/路径、表情特征存储格式、角度分类标准及数据样例。
> 阶段一已有成果（《素材清单.csv》《数据集调研文档.md》《后续素材库建设方案.md》等）可直接沿用，本文件是阶段二的正式定稿版。
> 状态：C 侧已定稿；其中与 B/D 耦合的 3 处见文末「待 B/D 确认」。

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
 "pose":{"yaw":0.0,"pitch":0.0,"roll":0.0,"angle_order":"YXZ","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker@<ver>","source":"https://commons.wikimedia.org/...","license":"cc by 4.0"}
```

- `vector`：**长度固定 52**，MediaPipe Face Landmarker 原生 Blendshapes，**顺序严格按官方 52 项（见 2.2）**，每个元素 0~1 浮点。默认值：无表情时 `_neutral`(索引0)≈1.0，其余≈0.0。
- `pose`：连续头部角度，角度制（degree），欧拉顺序 `YXZ`（待 B 确认，见文末），三项均浮点。当前 118 张正面图理论上接近 `(0,0,0)`，实际值待 B 的提特征代码产出。
- `angle_discrete`：由 pose 离散化得到的档位（见第三节），与清单 `angle` 字段语义一致。
- `active_dims`：**相似度计算实际使用的维度索引列表**——默认排除 `_neutral`(0) 与视线 gaze(11–18)，共排除 9 项，剩 43 项。**这是给 D 的现成掩码**，D 做整体检索时按此取子集即可；局部检索再按区域分组（2.3）取更细子集。**注意：vector 本身保留完整 52 项，排除只发生在计算阶段**，方便日后换用不同掩码而不必重提特征。

### 2.2 52 项 Blendshapes 名称与顺序（0–51，MediaPipe 官方顺序）

0 `_neutral`；1 `browDownLeft`；2 `browDownRight`；3 `browInnerUp`；4 `browOuterUpLeft`；5 `browOuterUpRight`；6 `cheekPuff`；7 `cheekSquintLeft`；8 `cheekSquintRight`；9 `eyeBlinkLeft`；10 `eyeBlinkRight`；11 `eyeLookDownLeft`；12 `eyeLookDownRight`；13 `eyeLookInLeft`；14 `eyeLookInRight`；15 `eyeLookOutLeft`；16 `eyeLookOutRight`；17 `eyeLookUpLeft`；18 `eyeLookUpRight`；19 `eyeSquintLeft`；20 `eyeSquintRight`；21 `eyeWideLeft`；22 `eyeWideRight`；23 `jawForward`；24 `jawLeft`；25 `jawOpen`；26 `jawRight`；27 `mouthClose`；28 `mouthDimpleLeft`；29 `mouthDimpleRight`；30 `mouthFrownLeft`；31 `mouthFrownRight`；32 `mouthFunnel`；33 `mouthLeft`；34 `mouthLowerDownLeft`；35 `mouthLowerDownRight`；36 `mouthPressLeft`；37 `mouthPressRight`；38 `mouthPucker`；39 `mouthRight`；40 `mouthRollLower`；41 `mouthRollUpper`；42 `mouthShrugLower`；43 `mouthShrugUpper`；44 `mouthSmileLeft`；45 `mouthSmileRight`；46 `mouthStretchLeft`；47 `mouthStretchRight`；48 `mouthUpperUpLeft`；49 `mouthUpperUpRight`；50 `noseSneerLeft`；51 `noseSneerRight`。

> 该顺序须与 B 的输出逐项一致（B 负责在接口说明中给出同样 52 项的名称/顺序/取值/样例）。任何重排都会导致 D 的向量比较错位。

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

### 2.4 特征元数据 features_meta.json

记录模型版本、task 文件版本、52 项名称顺序、`active_dims`、区域分组、提取日期，供 D 复现和对齐。

## 三、角度分类标准（连续 + 离散双轨）

### 3.1 连续值 pose

`pose = {yaw, pitch, roll}`，单位度，欧拉顺序待 B 确认（建议 YXZ）。供 D 做可调阈值的精确筛选。

### 3.2 离散档 angle（与清单 `angle` 字段一致）

- **yaw 5 档**（左右偏转）：`yaw_left_30`（≤−30°）、`yaw_left_15`（−30°~−15°）、`front`（−15°~15°）、`yaw_right_15`（15°~30°）、`yaw_right_30`（≥30°）。
- **pitch 3 档**（俯仰）：`pitch_up`（≤−15°）、`level`（−15°~15°）、`pitch_down`（≥15°）。
- **roll**：暂只存连续值，不分类（阶段二不涉及歪头筛选）。

> 阈值可在阶段三联调时按 B 实际输出微调；档位名保持不变，避免 D 改代码。

### 3.3 数据样例（真实清单行 + 特征格式）

清单真实行（IMG000001，摘自阶段一 `素材清单.csv`）：

```csv
IMG000001,images/samples/IMG000001.jpg,sad,front,1280,1572,328.0,,dbec6ecc1674a59335dd9d6570d5e40c4815d154150d8e0191c8672c36e884b9,local_sample,https://nankai.feishu.cn/file/JHylbxLTxoMMRHxFvW2ckErrnne,https://commons.wikimedia.org/wiki/File%3A...jpg,cc by 4.0,ok,Wellcome/Duchenne 表情研究...
```

对应特征（vector 为格式示意，实际数值待 B 的提特征代码产出；118 张当前均为 front）：

```json
{"image_id":"IMG000001","path":"images/samples/IMG000001.jpg","feature_type":"blendshapes_52",
 "vector":[0.00,0.05,0.02,0.10,0.03,0.01,0.00,0.02,0.01,0.04,0.00,0.00,0.01,0.00,0.00,0.00,0.00,0.00,0.02,0.01,0.03,0.02,0.05,0.00,0.08,0.00,...],
 "pose":{"yaw":0.0,"pitch":0.0,"roll":0.0,"angle_order":"YXZ","unit":"degree"},
 "angle_discrete":{"yaw":"front","pitch":"level"},
 "active_dims":[1,2,3,4,5,6,7,8,9,10,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],
 "model_version":"face_landmarker@<ver>","source":"https://commons.wikimedia.org/wiki/File%3A...","license":"cc by 4.0"}
```

## 四、待 B/D 确认（C 侧已定稿，仅这 3 处需外部对齐）

1. **B**：pose 的角度制 + 欧拉顺序（C 暂定 degree + YXZ），以及 52 项名称顺序与 C 逐项一致。
2. **B**：`face_landmarker.task` 具体版本填入 `model_version`。
3. **D**：确认按 `active_dims`（默认掩码）和 2.3 区域分组实现整体/局部检索；确认读取 JSONL 还是需 C 另转 `.npy`（见「先写方案、实现等 B 代码」——特征提取脚本 `tools/extract_features.py` 将在拿到 B 的提特征代码后补，阶段二只定格式）。
