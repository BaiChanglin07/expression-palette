# C 组：数据集与素材库（阶段一）

负责人：C（数据与素材库）
阶段一截止：2026-12-14 24:00

本目录只放 C 的产出，不修改 A/B/D 的目录。

## 存储架构（重要）

采用「**公开仓库只留样例图 + 清单，全量图在飞书云空间**」的分层方案：

| 内容 | 位置 | 访问方式 |
|---|---|---|
| 代码、清单、文档、样例图（19 张，覆盖 10 类表情） | 本公开仓库 | 直接 clone |
| 全量原图（118 张，后续扩至 1000+） | 飞书云空间 | [文件夹链接](https://nankai.feishu.cn/drive/folder/QdlyfURinlJNh0dD2Hacvt0YnLh) 或清单 `feishu_url` 列；**需登录南开飞书账号** |

这样做的原因：全量二进制持续入库会撑大 git 历史、拖慢 clone，也不利于控制图片传播面；
样例图随仓库公开可满足评审查看，飞书便于批量扩充与按需授权。详见 `images/README.md`。

> **全量图访问权限**：飞书链接已设为「组织内获得链接的人可阅读」。南开飞书组织的成员（组员、本校老师）
> 登录后点开链接即可看全量图，无需单独加协作者；组织外人员点开会显示无权限。样例图不受此限制，随仓库公开可见。

## 阶段一任务对照（来自《第一阶段任务安排》C 部分）

| 编号 | 任务要求 | 交付位置 | 状态 |
|---|---|---|---|
| C-1 | 调研至少 2 个候选真人表情数据集并对比 | 数据集调研文档.md | 已完成 |
| C-2 | 实际获取至少 100 张有效图片并初步筛选 | 素材清单.csv + 飞书全量图 | 已完成：118 张有效图（Commons 95 张 + Flickr 授权图 23 张；均经人脸检测+人工复核） |
| C-3 | 确认扩充至 1000+ 的可行途径 | 后续素材库建设方案.md | 已完成（含多条扩充途径与批量脚本） |
| C-4 | 注意绘画参考价值，避免只有基础表情/低分辨率 | 素材采集指南.md | 已完成 |
| 共享 | 提供图片给 B、D | 飞书云空间 + 样例图 | 已完成：飞书文件夹链接 + 清单逐张链接 |
| 共享 | 统一 MediaPipe 模型版本、参数名、顺序、数据格式 | 接口对接说明.md | 建议统一为 52 项 Blendshapes，待 B/D 确认 |

## 文件索引

| 文件 | 说明 |
|---|---|
| 数据集调研文档.md | 7 个候选数据集的对比、授权核查与选型结论 |
| 素材采集指南.md | 采集方案、命名规范（IMG 编号）、表情标签表 |
| 来源与授权说明.md | 授权红线、引用格式、共享方式、肖像授权模板 |
| 后续素材库建设方案.md | 100→1000 扩充途径、清洗、特征入库与存储设计 |
| 接口对接说明.md | 给 B/D 的数据格式提案（52 Blendshapes）与待确认项 |
| 阶段总结.md | 阶段一完成情况、缺口、下一步 |
| 素材统计.md | **自动生成的统计**（数量/表情/角度/授权），避免手工维护数字 |
| 素材清单.csv | 正式清单：118 行；含 sha256、storage、feishu_url、来源/许可 |
| images/samples/ | 样例图 19 张，覆盖 10 类表情，随仓库公开 |
| images/README.md | 存储架构说明、全量图下载方式 |
| tools/import_assets.py | 批量导入新图：质检+去重+算 sha256，只追加不覆盖 |
| tools/sync_to_feishu.py | 把本地新图批量上传飞书并回填 feishu_url |
| tools/download_from_feishu.py | 按清单从飞书下载全量图到本地 |
| tools/build_manifest.py | 只读质检工具：检测重复/低分辨率/模糊，输出独立报告 |
| tools/generate_stats.py | 从清单生成素材统计 |
| tools/requirements.txt | 上述脚本的依赖 |

## 当前素材状态

统计以 `素材统计.md` 为准（由 `tools/generate_stats.py` 从清单自动生成）：

- 清单共 **118 张**有效真人表情图，全部为单人正面特写、经人脸检测+人工复核：
  - 前 95 张（IMG000001–000095）：Wikimedia Commons 的 CC0 / CC BY / CC BY-SA / 公有领域图片；
  - 新增 23 张（IMG000096–000118）：Flickr 的 CC BY 2.0 图片（经 Openverse 聚合），2026-12-14 补充，以 happy/neutral 为主。
- 覆盖 **10 类**表情；授权、角度分布见 `素材统计.md`。
- 命名统一为独立唯一编号 `IMG000001.jpg` … `IMG000118.jpg`；**文件名不含表情/角度等标签**，这些信息只存于 CSV。
- 清单**无 person_id 字段**；`file_path` 全部为逻辑相对路径 `images/IMGxxxxxx.jpg`，下载到本地后同名存放，程序无需区分存储位置。
- 素材经过 OpenCV YuNet 人脸检测 + 人工复核：剔除动物图、绘画/插图、表情符号、多人场景、背影、舞台妆容、侧脸、墨镜遮挡图，只保留单人正面、脸占比足够的真人特写。

## 快速开始

```bash
pip install -r tools/requirements.txt

# 1. 质量复查（只读，输出独立报告，不会改动正式清单）
python tools/build_manifest.py --manifest 素材清单.csv --output _quality.csv

# 2. 生成统计（数量/表情/角度/授权）
python tools/generate_stats.py --manifest 素材清单.csv --output 素材统计.md

# 3. 需要全量图时（B/D 提特征、本地质检）
python tools/download_from_feishu.py --manifest 素材清单.csv

# 4. 扩充素材：本地导入 -> 上传飞书 -> 刷新统计
python tools/import_assets.py --input-dir ./new_images --manifest 素材清单.csv \
    --expression happy --angle front --source "<URL>" --license "cc by 4.0"
python tools/sync_to_feishu.py --manifest 素材清单.csv --folder-token <飞书文件夹token>
python tools/generate_stats.py --manifest 素材清单.csv --output 素材统计.md
```

> **授权红线**：经典表情数据集（KDEF/RaFD/NimStim/RAF-DB/AffectNet/CK+）禁止再分发，不进公开仓库，也不进飞书共享空间。本仓库图片仅来自 Commons 开放许可图片；逐张来源见清单。
