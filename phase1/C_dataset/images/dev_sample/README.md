# C 联调素材包（真实数据，一小批）

> 用途：响应负责人「先给一小批联调用的真实素材 + 对应 features.jsonl，确认图片路径能打开、数据里有姿态信息」的要求。
> 生成日期：2026-12-19。生成器：`phase1/C_dataset/tools/extract_features.py`。

## 目录内容

```
dev_sample/
├── features.jsonl      # 14 行，每行一张图的完整特征（含姿态）
├── images/             # 14 张真实图片，与 features.jsonl 中的 path 一一对应
│   ├── IMG000001.jpg
│   └── ...
└── README.md           # 本文件
```

- **规模**：14 张（一小批，供联调打通流程用；**不是**全量 200 张，扩充按 `phase2/C_dataset/数据处理流程与扩充计划.md` 另行推进）。
- **图片来源**：阶段一公开样例图（Wikimedia Commons，CC BY 4.0 / CC BY-SA 3.0 / Public domain，署名见 features.jsonl 的 `source`/`license`）。

## 已验证（负责人要求的两点）

1. **路径能打开**：`features.jsonl` 每行的 `path` 为 `images/IMGxxxxx.jpg`，相对本目录（`dev_sample/`）可直接读取，14/14 全部验证存在。
2. **数据里有姿态信息**：每行含 `pose`（yaw/pitch/roll，单位 degree，欧拉序 `R=Rz(roll)·Ry(yaw)·Rx(pitch)`），14/14 全部为真实数值、非 null。

## features.jsonl 字段（符合《C_素材库接口说明.md》2.1）

| 字段 | 说明 |
|---|---|
| `image_id` | 图片编号，与文件名一致 |
| `path` | 相对本目录的图片路径，**可直接打开** |
| `feature_type` | 固定 `blendshapes_52` |
| `vector` | **52 维** Blendshape 值，顺序严格按官方 52 项，0~1 |
| `pose` | `{yaw, pitch, roll, euler, unit}`，真实姿态角（degree） |
| `angle_discrete` | `{yaw, pitch}` 离散档位（yaw 5 档 / pitch 3 档） |
| `pose_class` | 角度可靠性分级 `front/mild/moderate/large` |
| `pose_reliable` | 是否可进核心检索集（front/mild 为 true） |
| `active_dims` | 相似度实际用的 43 个维度索引（排除 `_neutral` 与 gaze 11–18） |
| `model_version` | `face_landmarker_float16_v1@schema1.1` |
| `expression` | 标注用表情（**仅供核对，不参与检索**） |
| `source` / `license` | 来源与授权（署名用） |

> 注意：D 现有 `phase1/D_retrieval/real_features.jsonl` 是实验产物（无姿态、path 为 `images/IMGxxxxx.jpg` 但图片已不在该目录）。**联调请用本包的 `features.jsonl`**，不要混用。

## 数据质量说明

- 已避开 D 真实实验中检不到脸的 IMG000003/010/011/030 与标注不符的 IMG000021。
- 14 张中 12 张 `pose_reliable=true`（front/mild），2 张姿态偏大：IMG000004（yaw 30.5°，moderate）、IMG000077（yaw −48°，large）。按接口 3.4 保留备查、默认不进核心检索，联调时可用 `pose_reliable` 过滤。
- 全部数值由 B 的 `face_landmarker.task` 模型 + `matrix_to_euler_deg()` 真实提取，IMG000001 向量与 D 实验产物逐项一致，可复现、可比。

## 读取示例（D 侧）

```python
import json
from pathlib import Path

base = Path("phase1/C_dataset/images/dev_sample")
for line in (base / "features.jsonl").read_text(encoding="utf-8").splitlines():
    r = json.loads(line)
    img = base / r["path"]           # 能打开
    vec = r["vector"]                # 52 维
    dims = r["active_dims"]          # 43 项掩码
    pose = r["pose"]                 # 姿态信息
    core = r["pose_reliable"]        # 是否进核心检索
```
