# 第一阶段 D：检索算法可行性验证

负责人：白长林

本目录验证「用表情特征向量做相似检索」这条技术路线是否可行。只做算法实验，不做正式软件和界面。

## 目录内容

| 文件 | 作用 |
|---|---|
| 算法调研与方案设计.md | 相似度方法调研、方案设计、接口约定、实验设计 |
| blendshape_names.py | **52 项参数顺序（引用 B）+ 43 维 active_dims + 8 组区域映射** |
| similarity.py | 三种相似度计算：余弦、欧氏、曼哈顿 |
| search.py | 检索主程序（支持 dims 掩码、region_dims 局部检索） |
| extract_real_features.py | 用 B 的模型对 C 的真实图片提取 52 维特征 |
| experiment.py | 用真实数据跑 5 组检索实验 |
| 实验结果.md | 5 组检索结果（文字表格） |
| 实验结果.html | 5 组检索结果（**带真实图片的直观页面**） |
| 实验分析（真实数据）.md | 真实数据的效果分析、发现的问题、改进方向 |
| 阶段总结.md | 本阶段完成情况、问题、下阶段计划 |
| real_data/ | 真实图片（19 张）+ 提取的特征 jsonl + 模型文件 |

## 运行环境

- Anaconda Python 3.13（已验证）
- 依赖：`pip install mediapipe==1.1.0 opencv-python numpy`
- **版本必须与 B 一致**：mediapipe 1.1.0，模型 face_landmarker_float16_v1，否则向量不可比

## 怎么复现（从零跑到结果）

```bash
# 1. 提取真实图片特征（已提好可跳过；图片和模型在 real_data/ 下）
python extract_real_features.py

# 2. 跑 5 组检索实验，生成 实验结果.md 和 实验结果.html
python experiment.py

# 3. 打开 实验结果.html 看带图片的结果
```

## 数据来源与对齐说明

- **图片**：C 的公开样例图 19 张，来自 `phase1/C_dataset/images/samples/`（经飞书下载）；其中 15 张成功检测人脸。
- **特征**：用 B 的 `face_landmarker.task` 模型 + mediapipe 1.1.0 提取，52 维，顺序严格按 B 的 `BLENDSHAPE_NAMES`（已在 `blendshape_names.py` 统一引用，修正了原先 51 项漏 `_neutral` 的错误）。
- **相似度维度**：按 C 接口说明 2.1 的 `active_dims`，排除 `_neutral`(0) 与视线 gaze(11–18)，用 43 项。
- **区域分组**：按 C 接口说明 2.3 的 8 组映射（brow/cheek/eyelid/gaze/jaw/mouth/nose/neutral）。

## 两项确认（已回复，见群消息）

1. 区域分组口径 → 采用 C 接口 2.3 的 8 组 + active_dims 43 维，B 文档的 7 组降权方案作废。
2. 特征读取格式 → 读 `features.jsonl` 即可，不需转 `.npy`（D 侧只需 numpy 读 jsonl 成矩阵）。
