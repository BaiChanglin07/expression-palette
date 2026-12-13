# C 组：数据集与素材库（阶段一）

负责人：C（数据与素材库）
阶段一截止：2026-12-14 24:00 ｜ 首批约 30 张共享节点：2026-12-13 22:00

本目录只放 C 的产出，不修改 A/B/D 的目录。

## 阶段一任务对照（来自《第一阶段任务安排》C 部分）

| 编号 | 任务要求 | 交付位置 | 状态 |
|---|---|---|---|
| C-1 | 调研至少 2 个候选真人表情数据集并对比 | 数据集调研文档.md | 已完成 |
| C-2 | 实际获取至少 100 张有效图片并初步筛选 | images/ + 素材清单.csv | 已入库 64 张，待补至 100 |
| C-3 | 确认扩充至 1000+ 的可行途径 | 后续素材库建设方案.md | 已完成 |
| C-4 | 注意绘画参考价值，避免只有基础表情/低分辨率 | 素材采集指南.md | 已完成 |
| 共享 | 12/13 22:00 前提供约 30 张图片给 B、D | 群内/网盘 | 待执行 |
| 共享 | 统一 MediaPipe 模型版本、参数名、顺序、数据格式 | 接口对接说明.md | 待 B/D 确认 |

## 文件索引

| 文件 | 说明 |
|---|---|
| 数据集调研文档.md | 7 个候选数据集的对比、授权核查与选型结论 |
| 素材采集指南.md | 今晚 30 张 / 阶段一 100 张的采集方案与命名规范 |
| 来源与授权说明.md | 授权红线、引用格式、共享方式、肖像授权模板 |
| 后续素材库建设方案.md | 100→1000 扩充、清洗、特征入库与存储设计 |
| 接口对接说明.md | 给 B/D 的数据格式提案与待确认项 |
| 阶段总结.md | 阶段一完成情况、缺口、下一步 |
| 素材清单.csv | 正式清单（已建表头，运行 tools/build_manifest.py 自动填充） |
| tools/fetch_commons.py | 从 Wikimedia Commons 抓取授权干净的表情图（自动过滤 NC/ND）并生成清单 |
| tools/build_manifest.py | 扫描图片目录 → 去重/过滤 → 生成 CSV |
| tools/requirements.txt | 上述脚本的依赖 |

## 当前素材状态

- `images/` 已有 **64 张**授权干净的真人表情图片，来源为 Wikimedia Commons 的 CC0/CC BY/CC BY-SA/公有领域图片；逐张的作者、来源 URL、许可记录在 `素材清单.csv`。
- 覆盖 7 种表情（angry/sad/happy/smile/contempt/surprised/disgust），约 42 个来源人物。
- **局限**：Commons 图片多为场景抓拍（合影、妆容、多人、脸占比小），质量参差，定位为"授权干净的兜底素材"。最终素材库仍需按采集指南补入正面、清晰、单人特写的自建图片，并补足 fear 和复合表情。

## 快速开始

1. `pip install -r tools/requirements.txt`
2. 继续抓取（可选）：`python tools/fetch_commons.py --limit 90 --per-category 9 --out images --csv 素材清单.csv`
3. 质量复查：`python tools/build_manifest.py --input images --output _quality.csv`，筛掉 status≠ok 的图。
4. 人工复核表情标注，剔除不合格图，补 source/license，再把图片和清单发给 B、D。

> **授权红线**：经典表情数据集（KDEF/RaFD/NimStim/RAF-DB/AffectNet/CK+）禁止再分发，不进公开仓库。本仓库图片仅来自自建授权素材与 Commons 开放许可图片。
