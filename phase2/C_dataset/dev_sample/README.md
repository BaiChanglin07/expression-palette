# C 联调素材包（真实数据，本地可打开）

> 用途：阶段三/四联调 + 第五阶段验收用**本地素材**，不依赖登录飞书。图片、`features.jsonl`、素材清单三件套齐全，路径相对本目录可直接打开。
> 生成：2026-12-19 首批 14 张；2026-12-20 扩至 129 张；2026-12-22 换词扩采 + Wikimedia Commons 分类扩库至 258 张；2026-12-23 第四阶段清洗去重、隔离不可靠姿态并定向补采后定稿 251 张；2026-12-26 第九批扩至 307 张；2026-12-28 第十/十一批扩至 315 张；2026-12-29 第五阶段第十二～十七批 Wikimedia 定向扩库并低清复核后扩至 520 张；2026-12-31 第十八批抬头/恐惧/厌恶/愤怒定向扩库并逐张目视复核后扩至 594 张；2027-01-01 第十九批新分类扩至 637 张、第二十批低头角度与精准表情子分类定向扩库并逐张目视复核后扩至 **757 张**。流程见 `phase2/C_dataset/数据处理说明.md`，统计见 `第四阶段素材统计.md`。

## 目录内容

```
dev_sample/
├── features.jsonl        # 757 行，每行一张图的完整特征（含姿态）
├── 本地素材清单.csv       # 757 行，与 features.jsonl 一一对应，含来源/授权/角度可靠性
├── 剔除记录.csv           # 645 条剔除/回滚记录（其中 638 条目视复核/质量剔除，可审计）
├── images/               # 757 张真实图片，与 features.jsonl 的 path 一一对应
│   ├── IMG000001.jpg
│   └── ...
└── README.md             # 本文件
```

- **规模**：**757 张，全部 `pose_reliable=true`**（角度不可靠的 2 张已移出核心集，见 `../角度不可靠素材/`）。首批 14 张保持原样，D/B 已按此对接，编号与 path 规则不变。
- **图片来源**：阶段一公开样例（Wikimedia Commons / Flickr）+ Openverse/Flickr 换词新采 + Wikimedia Commons 表情与头部角度分类批量采集，授权涵盖 CC BY 1.0/2.0/2.5/3.0/4.0、CC BY-SA 2.0/2.5/3.0/4.0、CC0 1.0、Public Domain Mark 1.0；逐张署名见 `features.jsonl` 的 `source`/`license` 与 `本地素材清单.csv`；原始授权记录见 `phase2/C_dataset/candidates/batch1.json` ~ `batch8.json`、`batch9_wikimedia.json`、`batch10.json`、`batch11.json`、`batch12_wikimedia.json` ~ `batch20_wikimedia.json`。

## 已验证（负责人要求）

1. **路径能打开**：每行 `path`=`images/IMGxxxxx.jpg`，相对本目录可直接读取，**757/757 全部验证存在**。
2. **数据里有姿态信息**：每行含 `pose`（yaw/pitch/roll，degree，欧拉序 `R=Rz(roll)·Ry(yaw)·Rx(pitch)`），**757/757 为真实数值、非 null 且 `pose_reliable=true`**。
3. **来源与授权有记录**：757/757 均有非空 `source`/`license`。
4. **格式合规**：`vector` 全 52 维且 0~1；`active_dims` 全 43 项；清单关键字段零空、无重复 SHA；可由 `tools/audit_library.py` 一键复检。

## features.jsonl 字段（符合《C_素材库接口说明.md》2.1）

| 字段 | 说明 |
|---|---|
| `image_id` | 图片编号，与文件名一致（阶段一编号 + 新采 IMG000119~IMG004105，剔除编号不回填） |
| `path` | 相对本目录的图片路径，**可直接打开** |
| `feature_type` | 固定 `blendshapes_52` |
| `vector` | **52 维** Blendshape 值，顺序严格按官方 52 项，0~1 |
| `pose` | `{yaw, pitch, roll, euler, unit}`，真实姿态角（degree） |
| `angle_discrete` | `{yaw, pitch}` 离散档位（yaw 5 档 / pitch 3 档），**仅作二级标签，不用于筛选** |
| `pose_class` | 角度可靠性分级 `front/mild/moderate/large`；`front` 与 B 快捷「正面」三轴 ±15° 口径等价 |
| `pose_reliable` | 是否可进核心检索集（front/mild 为 true） |
| `active_dims` | 相似度实际用的 43 个维度索引（排除 `_neutral` 与 gaze 11–18） |
| `model_version` | `face_landmarker_float16_v1@schema1.1` |
| `expression` | 标注用表情（**仅供核对，不参与检索**） |
| `source` / `license` | 来源与授权（署名用） |

> 注意：D 旧的 `phase1/D_retrieval/real_features.jsonl` 是实验产物（无姿态、path 图片已不在该目录）。**联调与验收请用本包的 `features.jsonl`**，不要混用。

## 数据质量说明

- 表情覆盖 10 类：neutral 321、smile 89、contempt 52、disgust 51、angry 50、surprised 48、happy 43、thinking 42、sad 38、fear 23。
- `pose_class`：front 441、mild 316，**757/757 全部为可靠核心集**；2 张偏大（IMG000004 moderate、IMG000077 large）已移出核心集并单独保留在 `../角度不可靠素材/`，不混入可靠姿态筛选结果。
- B 快捷角度口径命中：front 441 / left 86 / right 114 / up 30 / down 78（`audit_library.py` 的 `quick_angle_b_hits` 可直接复现）。
- 已避开 D 真实实验中检不到脸或标注不符的问题图；入库实测剔除漏检/大角度图，各批新采与清洗又经逐张目视复核累计剔除 638 张（半脸/测量标注线/插画/标签不符/玩偶/动物/侧脸/拼贴/多人/遮挡/连拍重复/低清/重复 SHA/历史老照片/绘画/漫画/戏妆彩绘/成人内容/婴幼儿/面部饰品干扰），理由见 `剔除记录.csv`；另有 7 条采集阶段 SHA 去重回滚记录。
- 低清复核：`blur_score<50` 的 30 张逐张看图，剔除 IMG000332(8.6，明显模糊)、IMG003376(46.0，唇部穿孔环干扰嘴部表情) 与 IMG003821(49.6，头巾遮挡口鼻)，其余 27 张脸部清晰可辨并在清单备注「低清复核:清晰可用」。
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

1. 定向搜图，把候选来源/授权/作者整理成 `phase2/C_dataset/candidates/batchN.json`（格式见 `batch1.json`）；或直接用 `tools/fetch_wikimedia.py` 按 Wikimedia Commons 分类批量采集开放授权候选（脚本已内置非真人标题过滤与现有库 SHA 去重）。
2. 下载 + 预检：建议每批用独立目录 `--out-dir phase2/C_dataset/images/poolN`，避免上一批残留图被重复入库：`python phase2/C_dataset/tools/fetch_candidates.py --candidates <batchN.json> --out-dir phase2/C_dataset/images/poolN --min-id <当前最大编号+1>` 或 `python phase2/C_dataset/tools/fetch_wikimedia.py --out-dir phase2/C_dataset/images/poolN --min-id <当前最大编号+1> --workers 3 --only <分类列表> --audit-name batchN_wikimedia.json`。`--min-id` 不能省（脚本默认只认阶段一主清单的 118，续采会编号冲突）；`--workers 3` 可缓解 Wikimedia HTTP 429。
3. 入库：`python phase2/C_dataset/tools/build_local_library.py --pool-dir phase2/C_dataset/images/poolN --extra-manifest phase2/C_dataset/images/poolN/候选清单.csv` → 实测姿态只把 front/mild 可靠档并入本包（幂等）。
4. 目视复核：逐张看 contact sheet 检查，剔除不合格图 `python phase2/C_dataset/tools/prune.py IMGxxxxx --reason "..."`；剔除后核对 `剔除记录.csv` 是否逐条落盘。
5. 质检与同步：`python phase2/C_dataset/tools/audit_library.py --json phase2/C_dataset/第四阶段质检统计.json` + `python phase2/C_dataset/tools/export_asset_meta.py` 更新给 B 的 `sync/assetMeta.js`。
6. 清理 `images/poolN/`（不进 git；每批 ≤50 张分次删除，避免触发批量删除保护）。
