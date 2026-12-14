# 图片目录说明（新存储架构）

## 为什么分两处存

公开 GitHub 仓库只放**样例图**，完整素材放**飞书云空间**。原因：

1. 全量图（现阶段 100 张、后续目标 1000+）持续入库会让 git 历史膨胀、clone 变慢，
   也不利于控制图片传播面；
2. 样例图随仓库公开，评审打开仓库即可看到每类表情的实际效果与质量；
3. 飞书云空间按链接分享，评审/组员点开即看，且能批量扩充、按需授权。

## 目录内容

| 路径 | 内容 | 是否随仓库公开 |
|---|---|---|
| `images/samples/` | 样例图 19 张，覆盖全部 10 类表情，每类 1–2 张 | ✅ 公开 |
| 飞书云空间「expression-palette 表情素材库（全量）」 | 全量原图 100 张 | ❌ 需链接访问 |

- 飞书文件夹链接：https://nankai.feishu.cn/drive/folder/QdlyfURinlJNh0dD2Hacvt0YnLh
- 每张图的飞书直链记录在 `素材清单.csv` 的 `feishu_url` 列。

## 清单里的 file_path 约定

- `file_path` 指向**本地可直接读取的文件**：样例图为 `images/samples/IMGxxxxxx.jpg`（仓库内真实路径），
  全量图为 `images/IMGxxxxxx.jpg`（下载到 images/ 根目录后的路径）。程序按该字段取图即可。
- `storage` 列区分：`local_sample`=仓库内有样例图；`feishu`=全量图在飞书，本地需下载。
- `sha256` 列用于校验下载到本地的图与入库时一致。

## 需要全量图时（B/D 提特征、C 本地质检）

```bash
# 下载全部到 images/（按清单 feishu_url 逐张下载）
python tools/download_from_feishu.py --manifest 素材清单.csv
# 只下载一张
python tools/download_from_feishu.py --manifest 素材清单.csv --image-id IMG000001
```

下载后可直接跑 `build_manifest.py` 质检；未下载的全量图在质检报告里标为 `not_local`，属正常。
