# 给 C、D 组的接入说明（MediaPipe 表情特征）

## 注意事项

2. **52 维的顺序以 `blendshape_order` 为准**，不要重排，也不要删掉其中的 `_neutral`。
   `expression_features.py` 里的 `BLENDSHAPE_NAMES` 是唯一真值，CSV 的 52 列就是它。
3. 这些数字是 **0~1 的肌肉动作强度**，不是概率，也不是“开心/生气”标签。
   `_neutral` 接近 0 是正常的（它不是“中性表情概率”）

## 需要哪些文件

| 文件 | 谁用 | 作用 |
| --- | --- | --- |
| `expression_features.py` | C、D | 核心：加载模型、52 项顺序、提取、JSON 序列化 |
| `batch_extract.py` | C | 批量提特征，**C 建库就用它** |
| `models/face_landmarker.task` | C、D | 锁死的模型文件（3.6 MB） |
| `requirements.txt` | C、D | 依赖 |
| `README.md` | C、D | 完整格式说明（本文件是精简版） |
| `samples/portrait_demo_blendshapes.json` | C、D | 格式样例 + 环境校准基准 |

D 组只需要读特征文件和算相似度，**不需要安装 mediapipe**（只要 numpy）。

##  环境

```bash
pip install -r requirements.txt
```

本机验证组合：Windows 11 + Python 3.15 + mediapipe 1.1.0 + opencv 5.0 + numpy 2.5.4。
如果你们的环境不一样（比如 Python 3.11 + mediapipe 0.10.x），**先做第 3 步的校准**再建库。

> 已知现象：本机 mediapipe 1.1.0 的 `FaceLandmarker.close()` 固定等约 40 秒（与图片数无关），
> 所以 `batch_extract.py` 跑完会“卡”一会儿再退出。不是你的程序慢了，也不是卡死。换版本可能没有。

##  环境校准（2 分钟）

用样例图跑一遍，对照已知数值：

```bash
python run_image.py samples/portrait_demo.jpg --out-dir _check
```

打开 `_check/portrait_demo_blendshapes.json`，看这几个值（容许 ±0.02）：

| 字段 | 期望值 |
| --- | --- |
| `mouthSmileLeft` | 0.9597 |
| `mouthSmileRight` | 0.9340 |
| `eyeSquintLeft` | 0.7410 |
| `browDownLeft` | 0.8392 |
| `pose_deg.yaw / pitch / roll` | 1.79 / 3.89 / 0.89 |

对得上 → 环境和 B 组一致，可以放心建库；偏差超过 0.02 → 模型或 mediapipe 版本不一致，
先统一环境再继续，否则 C 建的库和 B 查询用的向量不在一个空间里。

## C：批量提特征、建库

###  命令

```bash
python batch_extract.py D:\素材目录 --out extract_out --recursive
```

常用选项：

| 选项 | 说明 |
| --- | --- |
| `--recursive` | 递归子目录 |
| `--take-largest` | 多人图取面积最大的脸入库；**默认拒绝多人图** |
| `--min-face-ratio 0.2` | 人脸框高度 / 图高 低于 0.2 判为太小，拒绝 |
| `--annotated` | 额外存带关键点的标注图（慢、占空间，一般不用） |
| `--num-faces 2` | 检测上限，默认 2（用来识别多人图）；不要改成 1，否则多人图认不出来 |

### 产出（都在 `--out` 目录）

| 文件 | 内容 |
| --- | --- |
| `features.csv` | **一行一张图**：`file,width,height,yaw,pitch,roll,bbox_x,bbox_y,bbox_w,bbox_h` + 52 列参数（列名就是参数名） |
| `features.jsonl` | 一图一条完整 JSON，格式同样例文件（含 `blendshapes` 字典、`blendshape_vector`、`pose_deg`） |
| `rejected.csv` | 未入库图片及原因：`no_face` / `multiple_faces` / `small_face` / `decode_error` |
| `manifest.json` | 本次运行信息：模型 SHA256、mediapipe 版本、参数顺序、统计、处理用时 |

`rejected.csv` 建议交给 C 组清理流程：`no_face` 和 `multiple_faces` 基本可以直接淘汰，
`small_face` 看素材要求，`decode_error` 是坏文件。

速度参考：单张约 20 ms，1000 张的有效处理时间约 30 秒（不含最后那一次约 40 秒的 close）。

### 入库最小示例（SQLite）

```python
import csv, json, sqlite3
from pathlib import Path

con = sqlite3.connect("library.db")
con.execute("""
CREATE TABLE IF NOT EXISTS features (
  file TEXT PRIMARY KEY, width INT, height INT,
  yaw REAL, pitch REAL, roll REAL,
  bbox_x REAL, bbox_y REAL, bbox_w REAL, bbox_h REAL,
  vector TEXT,          -- 52 个数存成 JSON 串
  source TEXT, license TEXT
)""")

# 52 个参数名：从样例 JSON 里读，保证顺序正确
names = json.loads(Path("samples/portrait_demo_blendshapes.json").read_text(encoding="utf-8"))["blendshape_order"]
rows = list(csv.DictReader(open("extract_out/features.csv", encoding="utf-8-sig")))
for r in rows:
    vec = [float(r[n]) for n in names]          # 顺序 = 列名顺序 = blendshape_order
    con.execute(
        "INSERT OR REPLACE INTO features VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (r["file"], int(r["width"]), int(r["height"]),
         float(r["yaw"]), float(r["pitch"]), float(r["roll"]),
         float(r["bbox_x"]), float(r["bbox_y"]), float(r["bbox_w"]), float(r["bbox_h"]),
         json.dumps(vec), None, None),
    )
con.commit()
```

> 素材来源/授权字段（`source`、`license`）留给你们建库时填；B 组不碰 C 的库结构，只是提供特征列。

## D：读特征、算相似度

### 读成 numpy 矩阵

```python
import json, numpy as np

records = [json.loads(line) for line in open("extract_out/features.jsonl", encoding="utf-8")]
names = records[0]["blendshape_order"]                     # 52 项顺序，勿改
X = np.array([r["faces"][0]["blendshape_vector"] for r in records], dtype=np.float32)   # (N, 52)

# 或者读 CSV（列名就是参数名）
import csv
rows = list(csv.DictReader(open("extract_out/features.csv", encoding="utf-8-sig")))
X = np.array([[float(r[n]) for n in names] for r in rows], dtype=np.float32)
meta = [{k: r[k] for k in ("file", "yaw", "pitch", "roll", "bbox_x", "bbox_y", "bbox_w", "bbox_h")} for r in rows]
```

### 表情区域分组（局部检索 / 权重检索用）

```python
REGIONS = {
    "brow":  [i for i, n in enumerate(names) if n.startswith("brow")],      # 5 项：眉毛
    "eye":   [i for i, n in enumerate(names) if n.startswith("eye")],       # 14 项：眼睑/睁闭/视线
    "mouth": [i for i, n in enumerate(names) if n.startswith("mouth")],     # 23 项：嘴部
    "nose":  [i for i, n in enumerate(names) if n.startswith("nose")],      # 2 项：皱鼻
    "jaw":   [i for i, n in enumerate(names) if n.startswith("jaw")],       # 4 项：下颌
    "cheek": [i for i, n in enumerate(names) if n.startswith("cheek")],     # 3 项：脸颊
    "gaze":  [i for i, n in enumerate(names) if n.startswith("eyeLook")],   # 8 项：视线（与表情无关）
}
```

注意 `gaze` 是 `eye` 的子集。D 做区域检索时，可以把非目标区域的权重设 0（等价于只比这几个维度）。

###  加权余弦相似度（建议第一版）

```python
def search(X, q, names, weights=None, k=20):
    """X 为库 (N,52)，q 为查询 (52,)，返回按相似度降序的索引与分数。"""
    w = np.ones(len(names), dtype=np.float32)
    if weights:
        for region, value in weights.items():
            w[REGIONS[region]] = value
    Xw = X * w
    qw = q * w
    Xw /= np.linalg.norm(Xw, axis=1, keepdims=True) + 1e-8
    qw /= np.linalg.norm(qw) + 1e-8
    scores = Xw @ qw                        # 余弦相似度，[-1, 1]
    order = np.argsort(-scores)[:k]
    return order, scores[order]

# 建议的起手权重：视线不参与表情匹配
weights = {"gaze": 0.3}
order, scores = search(X, q, names, weights=weights)
```

- 查询向量 `q` 来自 B 组的实时/静态提取结果，直接 `np.array(face["blendshape_vector"])`；
- 必做 **L2 归一化**再做比较：不同人的“表情幅度基线”差别很大（有人笑到 0.95，有人只有 0.6）；
- 第一阶段的 `verify_out/param_stats.csv` 里有每个参数的 F 值，想进一步调权重时可以按 `sqrt(F)` 加权；
- 结果是余弦分数，5,000 条 × 52 维的矩阵乘法在 numpy 里是毫秒级，满足 D06 的性能要求。

###  角度筛选（对应 D05）

每行都有 `yaw / pitch / roll`（度）：

```python
# 只看正脸素材
mask = (np.abs(X_meta["yaw"]) < 25) & (np.abs(X_meta["pitch"]) < 20) & (np.abs(X_meta["roll"]) < 15)
```

- `roll` 正值为画面内逆时针（已验证）；
- `yaw / pitch` 用**绝对值**做阈值/分级；正负方向要用于“左转/右转”区分前，
  请先拿一张明确转头的人脸实测一次（B 还没固定这个符号方向）；
- 阈值（25°/20°/15°）是建议起点，C 入库时可以用它做“正脸素材”筛选。

## 字段速查

| 字段 | 位置 | 含义 |
| --- | --- | --- |
| `blendshape_order` | JSON 顶层 / jsonl 每条 | 52 项的唯一顺序 |
| `blendshapes` | `faces[0]` | 52 项 `{名称: 分数}` 字典，给人看 |
| `blendshape_vector` | `faces[0]` | 52 个数的数组，给程序用，顺序同上 |
| `bbox_normalized` | `faces[0]` | 人脸框，归一化 (x, y, w, h) |
| `pose_deg` | `faces[0]` | `{yaw, pitch, roll}`，单位度 |
| `schema_version` | 顶层 | 当前 `1.1`（1.0 是未加姿态的旧格式，向量相同） |
| `model` | 顶层 | `face_landmarker_float16_v1` |
| `mediapipe_version` | 顶层 / jsonl | 环境版本，排查问题时看它 |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| `face_blendshapes` 是空列表 | 直接用 MediaPipe 原生 API 时忘记开 `output_face_blendshapes=True`；用 B 的函数不会 |
| CSV 用 Excel 打开乱码 | 文件带 BOM（utf-8-sig），Excel 直接打开不会乱；用 pandas 读请写 `encoding="utf-8-sig"` |
| 中文路径读不了 | `batch_extract.py` / `run_image.py` 已用 `np.fromfile + imdecode` 处理，直传即可 |
| 跑完等很久才退出 | mediapipe 1.1.0 的 `close()` 约 40 秒，正常现象 |
| `no_face` 比例很高 | 素材多为侧脸、遮挡、太小或模糊；先用样例确认环境正常，再决定筛选标准 |
| 多人图被拒 | 默认行为；想取最大脸加 `--take-largest`，或让 C 先裁成单人图 |
| 两边向量对不上 | 模型或 mediapipe 版本不一致，回到第 3 步校准 |
| 想按人分组比较 | CSV 没有人物字段，用 C 的素材清单按文件名/目录关联 |

