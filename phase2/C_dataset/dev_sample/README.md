# C 联调素材包（真实数据，本地可打开）

> 用途：阶段三联调 + 验收用**本地素材**，不依赖登录飞书。图片、`features.jsonl`、素材清单三件套齐全，路径相对本目录可直接打开。
> 生成：2026-12-19 首批 14 张；2026-12-20 飞书回拉扩至 103 张、Openverse/Flickr 两批扩至 129 张；2026-12-22 换词扩采 + Wikimedia Commons 分类扩库至 **258 张**。生成器：`phase2/C_dataset/tools/extract_features.py`、`build_local_library.py`、`fetch_candidates.py`、`fetch_wikimedia.py`。

## 目录内容

```
dev_sample/
├── features.jsonl        # 258 行，每行一张图的完整特征（含姿态）
├── 本地素材清单.csv       # 258 行，与 features.jsonl 一一对应，含来源/授权
├── 剔除记录.csv           # 150 条目视复核剔除记录（可审计）
├── images/               # 258 张真实图片，与 features.jsonl 的 path 一一对应
│   ├── IMG000001.jpg
│   └── ...
└── README.md             # 本文件
```

- **规模**：258 张（256 张 `pose_reliable=true` 核心检索集 + 2 张备查）。首批 14 张保持原样，D/B 已按此对接，编号与 path 规则不变。
- **图片来源**：阶段一公开样例（Wikimedia Commons / Flickr）+ Openverse/Flickr 换词新采 + Wikimedia Commons 表情分类批量采集，授权涵盖 CC BY 2.0/3.0/4.0、CC BY-SA 2.0/3.0/4.0、CC0 1.0、Public Domain Mark 1.0；逐张署名见 `features.jsonl` 的 `source`/`license` 与 `本地素材清单.csv`；原始授权记录见 `phase2/C_dataset/candidates/batch1.json` ~ `batch4.json`、`batch5_wikimedia.json`、`batch6_wikimedia.json`。

## 已验证（负责人要求）

1. **路径能打开**：每行 `path`=`images/IMGxxxxx.jpg`，相对本目录可直接读取，**258/258 全部验证存在**。
2. **数据里有姿态信息**：每行含 `pose`（yaw/pitch/roll，degree，欧拉序 `R=Rz(roll)·Ry(yaw)·Rx(pitch)`），**258/258 为真实数值、非 null**。
3. **来源与授权有记录**：258/258 均有非空 `source`/`license`。
4. **格式合规**：`vector` 全 52 维且 0~1；`active_dims` 全 43 项；字段齐全；清单与 jsonl 行数一致。

## features.jsonl 字段（符合《C_素材库接口说明.md》2.1）

| 字段 | 说明 |
|---|---|
| `image_id` | 图片编号，与文件名一致（阶段一编号 + 新采 IMG000119~IMG000624，剔除编号不回填） |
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

> 注意：D 旧的 `phase1/D_retrieval/real_features.jsonl` 是实验产物（无姿态、path 图片已不在该目录）。**联调与验收请用本包的 `features.jsonl`**，不要混用。

## 数据质量说明

- 表情覆盖 10 类：neutral 118、happy 38、sad 22、smile 19、angry 14、surprised 14、thinking 10、contempt 8、disgust 8、fear 7。
- `pose_class`：front 178、mild 78、moderate 1、large 1。前两类共 256 张为可靠核心集；2 张偏大（IMG000004 moderate、IMG000077 large）按接口 3.4 保留备查、默认不进检索，可用 `pose_reliable` 过滤。
- 已避开 D 真实实验中检不到脸或标注不符的问题图；入库实测剔除漏检/大角度图，各批新采又经逐张目视复核累计剔除 150 张（半脸/测量标注线/插画/标签不符/玩偶/动物/侧脸/拼贴/多人/遮挡/连拍重复），理由见 `剔除记录.csv`。
- 全部数值由 B 的 `face_landmarker.task` 模型 + `matrix_to_euler_deg()` 真实提取，IMG000001 向量与 D 实验产物逐项一致，可复现、可比。

## 读取示例（D 侧）

```python
import json
from pathlib import Path

base = Path("phase2/C_dataset/dev_sample")
for line in (base / "features.jsonl").read_text(encoding="utf-8").splitlines():
    r = json.loads(line)
    img = base / r["path"]           # 能打开
    vec = r["vector"]                # 52 维
    dims = r["active_dims"]          # 43 项掩码
    pose = r["pose"]                 # 姿态信息
    core = r["pose_reliable"]        # 是否进核心检索
```

## 增量扩库（可复现流程）

1. 定向搜图，把候选来源/授权/作者整理成 `phase2/C_dataset/candidates/batchN.json`（格式见 `batch1.json`）；或直接用 `tools/fetch_wikimedia.py` 按 Wikimedia Commons 分类批量采集开放授权候选。
2. **先清空 `images/pool/`**（避免上一批残留图被重复入库），再下载 + 预检：`python phase2/C_dataset/tools/fetch_candidates.py --candidates <batchN.json> --min-id <当前最大编号+1>` → 候选图进 `images/pool/`，产出 `候选清单.csv`。`--min-id` 不能省（脚本默认只认阶段一主清单的 118，续采会编号冲突）。
3. 入库：`python phase2/C_dataset/tools/build_local_library.py --extra-manifest images/pool/候选清单.csv` → 实测姿态只把 front/mild 可靠档并入本包（幂等）。
4. 目视复核：逐张检查，剔除不合格图 `python phase2/C_dataset/tools/prune.py IMGxxxxx --reason "..."`。
5. 清理 `images/pool/`（不进 git）。
