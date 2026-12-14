# B：MediaPipe 表情识别技术验证

第一阶段的可运行验证代码：用 **MediaPipe Face Landmarker** 做摄像头实时表情识别和静态图片表情识别，
输出 **52 项 Blendshapes 表情参数**（固定顺序），可直接作为 D 组「表情相似检索」的特征向量。

```
phase1/B_mediapipe/
├─ expression_features.py   核心模块：建模型、解析 52 维参数、JSON 序列化、平滑、粗标签
├─ viz.py                   可视化：478 个关键点 + 参数条形图
├─ run_image.py             ① 静态图片识别（输出 JSON + 标注图）
├─ run_camera.py            ② 摄像头实时识别（LIVE_STREAM，可打标签存样本、录演示视频）
├─ verify.py                ③ 采样汇总：均值/标准差表、热力图、自动结论（验收标准 2）
├─ batch_extract.py         ④ 批量提取：给 C 组建库 / D 组实验用（特征表 + 头部姿态）
├─ models/face_landmarker.task   官方 float16 模型（3.6 MB）
├─ samples/                 实测输出样例（JSON、标注图、实时帧）
├─ docs/                    技术选型与验证说明、问题与局限（验收标准 3、4）
├─ requirements.txt
└─ README.md                本文件
```

## 1. 环境与安装

本机已验证环境（Windows 11 + Python 3.15）：

| 组件 | 版本 |
| --- | --- |
| mediapipe | 1.1.0（0.10.9 及以上 API 相同，代码通用） |
| opencv-python | 5.0.0（≥4.8 即可） |
| numpy | 2.5.4 |
| Pillow | 12.3.0（仅用于按 EXIF 摆正手机照片，可不装） |

```bash
pip install -r requirements.txt
```

模型已随代码放在 `models/face_landmarker.task`，无需再下载。若要重新获取：

```
https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
```

- 大小 3,758,596 字节
- SHA256 `64184E229B263107BC2B804C6625DB1341FF2BB731874B0BCC2FE6544E0BC9FF`

> **版本必须统一（B/C/D 三方）**：换了模型（lite/full、float16/float32）或换了 MediaPipe 大版本，
> 同一张脸算出的数值会有差异，彼此的特征向量就不能直接比距离。请锁定上面这个模型文件，
> 并在交付文档里写明版本号。

## 2. 运行

建议先切到本目录（示例里的图片路径按当前目录解析）：

```bash
cd C:\Users\melod\Desktop\python\phase1\B_mediapipe
```

即使忘了 `cd` 也不会写错地方：**模型和输出目录默认都相对脚本所在目录**（`models/`、`samples/`、`verify_out/`），
保存时会打印绝对路径。只有你显式传的图片路径是按当前终端目录解析的。

静态图片（可一次传多张，支持中文路径）：

```bash
python run_image.py portrait.jpg
python run_image.py a.jpg b.jpg --out-dir samples
python run_image.py photo.jpg --with-landmarks --num-faces 2   # 附带 478 点 / 多人
```

输出 `samples/<图片名>_blendshapes.json` 和 `samples/<图片名>_annotated.png`。

批量提取（C 组建库 / D 组做实验，一行一张图的特征表）：

```bash
python batch_extract.py D:\dataset\images --out extract_out
python batch_extract.py D:\dataset\images --out extract_out --recursive --take-largest
```

输出 `extract_out/features.csv`（含 52 项 + yaw/pitch/roll + 人脸框）、`features.jsonl`、
`rejected.csv`（未入库原因：`no_face` / `multiple_faces` / `small_face`）、`manifest.json`（模型 SHA256、参数顺序、统计）。

摄像头实时（默认 0 号摄像头）：

```bash
python run_camera.py
python run_camera.py --camera 1 --width 1280 --height 720 --smoothing 0.6
```

按键：`q` 退出 · `s` 把当前 52 维参数存成 JSON（采集验证样本用）· `m` 镜像 · `p` 暂停 · `h` 关面板。

采集验证样本时用 `--label` 打标签，文件会自动编号到 `samples/verify/`（`s` 键每按一次存一个）：

```bash
python run_camera.py --label smile      # 按 3 次 s → smile_01.json / smile_02.json / smile_03.json
python run_camera.py --record demo.mp4  # 顺便把带标注的画面录成演示视频
```

采集完用 `verify.py` 一键出表格、热力图和结论：

```bash
python verify.py samples/verify --out verify_out
# → verify_out/means.csv、summary.csv、summary.md、heatmap.png
```

没有摄像头也能验证整条实时链路（把视频当摄像头喂进去，走同一个 LIVE_STREAM 回调）：

```bash
python run_camera.py --video test.mp4 --headless --max-frames 100
```

## 3. 原理：MediaPipe 怎么把一张脸变成 52 个数字

Face Landmarker 不是"情绪分类器"，它输出的是**表情动作强度**。整条链路是三级级联：

```
输入帧
  │
  ├─① 人脸检测器 BlazeFace（短距离模型）
  │     输出人脸 ROI + 6 个关键点（双眼中心、鼻尖、嘴中心、双耳）
  │     作用：把人脸裁出来，并确定正脸/侧脸朝向
  │
  ├─② Face Mesh 关键点回归（468 点）+ 虹膜（10 点）= 478 点
  │     归一化坐标 (x, y, z)，x/y 是相对整帧的比例，z 与 x 同尺度、以头部中心为原点
  │     作用：定位每一块面部肌肉的几何位置，也是我们画网格的依据
  │
  └─③ Blendshape 回归头
        以 ① 的 ROI 和 ② 的关键点为条件，回归 52 个 ARKit 风格系数，取值 0~1
```

第③步才是"表情参数"。52 个系数对应面部肌肉的**动作单元**（嘴角上扬、下颌张开、眉毛下压……），
形如 `mouthSmileLeft = 0.96`、`jawOpen = 0.12`。这是 3D 动画（ARKit / Live2D / VTube Studio）里通用的
Blend Shape 体系，所以也叫 ARKit 兼容系数。

它和"七情分类"的关系是：**52 个数是原料，情绪是再加工**。同一句"开心"，可能是
`mouthSmileLeft/Right` 高 + `cheekSquint` 高（杜兴式真笑），也可能只是嘴角上扬（社交性假笑）。
所以本项目把它当作**连续表情向量**，而不是离散标签——这正是 D 组做相似度检索需要的形态。

代码里对应三个 API：

```python
import mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision

options = vision.FaceLandmarkerOptions(
    base_options=mp_tasks.BaseOptions(model_asset_path="models/face_landmarker.task"),
    running_mode=vision.RunningMode.IMAGE,   # IMAGE / VIDEO / LIVE_STREAM
    num_faces=1,
    output_face_blendshapes=True,            # ★ 默认是 False，不开就没有表情参数
)
landmarker = vision.FaceLandmarker.create_from_options(options)

mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_uint8)  # 注意是 RGB
result = landmarker.detect(mp_image)        # 图片用 detect
# result.face_landmarks         -> List[List[478 个 NormalizedLandmark]]
# result.face_blendshapes       -> List[List[52 个 Category(name, score)]]
```

## 4. 数据格式（与 C/D 组的接口约定）

`schema_version 1.1`，所有文件都带 `blendshape_order`，拿到文件即可知道向量的每一维是什么：

```json
{
  "schema_version": "1.1",
  "source": "samples/portrait_demo.jpg",
  "mediapipe_version": "1.1.0",
  "model": "face_landmarker_float16_v1",
  "blendshape_order": ["_neutral", "browDownLeft", "...", "noseSneerRight"],
  "num_faces": 1,
  "image_size": {"width": 820, "height": 1024},
  "faces": [
    {
      "face_index": 0,
      "blendshapes": {"_neutral": 0.0, "browDownLeft": 0.8392, "...": 0.0},
      "blendshape_vector": [0.0, 0.8392, "...", 0.0],
      "bbox_normalized": {"x": 0.37, "y": 0.10, "w": 0.23, "h": 0.24},
      "pose_deg": {"yaw": 1.79, "pitch": 3.89, "roll": 0.89}
    }
  ]
}
```

| 字段 | 说明 |
| --- | --- |
| `blendshapes` | 52 项 `{名称: 分数}`，可读，用于排查 |
| `blendshape_vector` | 52 维 `float`，**顺序 = `blendshape_order`**，检索时直接用这个 |
| `bbox_normalized` | 人脸外接框，可按它裁图，供检索结果展示 |
| `pose_deg` | 头部姿态角（度）：`yaw` 左右转头、`pitch` 抬头/低头、`roll` 歪头。`roll` 正值为画面内逆时针；`yaw/pitch` 用绝对值做角度筛选 / 分级，正负方向用实测转头照片确认一次 |
| `landmarks_normalized` | 仅 `--with-landmarks` 时输出，478×3，体积大，检索不需要 |

> `1.0 → 1.1` 只新增了可选的 `pose_deg`，52 维向量的含义与顺序**完全没变**，旧的 1.0 文件仍能直接使用。

完整实测样例见 `samples/portrait_demo_blendshapes.json`（一张笑脸：`mouthSmileLeft 0.9597`、
`mouthSmileRight 0.9340`、`eyeSquintLeft 0.7410`，`_neutral` 接近 0）。

**给 D 组的建议**：向量各维量纲天然一致（都在 0~1），可以直接算余弦相似度或欧氏距离；
但不同人的"表情幅度基线"不同（有人笑起来 0.95，有人只有 0.6），建议先做 L2 归一化或每人减均值，
再做跨人物匹配。

## 5. 如何验证"不同表情下参数确实在变"（验收标准 2）

`guess_emotion()` 只是用规则做的粗标签（`expression_features.py` 里的 `EMOTION_RULES`），
用来在屏幕上快速核对，**不是模型输出，不要当分类器结论写进报告**。

真正要提交的验证是：同一人对着摄像头做 6~8 种表情，每种保持 2 秒并各保存 3 次（按 `s`），
然后对比 JSON 里哪些参数显著升高/降低。参考下表（括号内为经验阈值，仅作核对起点）：

| 表情 | 应显著升高（>0.5） | 应保持较低（<0.2） | 备注 |
| --- | --- | --- | --- |
| 微笑 | `mouthSmileLeft/Right`、`cheekSquintLeft/Right` | `jawOpen`、`browDownLeft/Right` | 真笑时 `eyeSquint*` 也会升高 |
| 大笑 | `jawOpen`、`mouthSmile*`、`cheekSquint*` | `mouthPress*` | 下颌张开最直观 |
| 惊讶 | `jawOpen`、`browInnerUp`、`browOuterUpLeft/Right`、`eyeWide*` | `mouthSmile*` | 眉毛整体上抬 |
| 愤怒 | `browDownLeft/Right`、`noseSneer*`、`mouthPress*` | `mouthSmile*` | 皱眉 + 鼻翼上提 |
| 悲伤 | `mouthFrownLeft/Right`、`browInnerUp`、`mouthShrugUpper` | `cheekSquint*` | 嘴角下垂、眉内侧上抬 |
| 厌恶 | `noseSneerLeft/Right`、`mouthUpperUpLeft/Right` | `mouthSmile*` | 上唇上提 + 皱鼻 |
| 恐惧 | `browInnerUp`、`eyeWide*`、`jawOpen`、`mouthStretch*` | — | 与惊讶相近，靠 `mouthStretch` 区分 |
| 闭眼 | `eyeBlinkLeft/Right`（>0.6） | — | 用于验证眼部参数是否有效 |

验证截图已有：`samples/portrait_demo_annotated.png`（静态图）、
`samples/realtime_demo_frame.png`（实时链路输出帧，用视频文件回放截取，无摄像头时也能看效果）。
摄像头实拍截图/演示视频需要你在本机录一段，随第一阶段一起提交（`--record demo.mp4` 可直接录）。

### 一键汇总

按上面的协议采集完，用 `verify.py` 生成报告用的表和图：

```bash
python verify.py samples/verify --out verify_out --top 14
```

| 产物 | 用途 |
| --- | --- |
| `verify_out/summary.md` | 完整报告：52 维可区分性检验、全 52 项均值矩阵、参数区分能力排名、逐表情明细、易混表情对 |
| `verify_out/means.csv` | 每个表情的 52 项均值，宽表，可直接给 D 组做特征对照 |
| `verify_out/summary.csv` | 长表 `label,param,mean,std,n`，透视/画图都方便 |
| `verify_out/param_stats.csv` | 每个参数的 F 值、跨表情极差、最高/最低对应哪个表情 |
| `verify_out/heatmap.png` | 表情 × 关键参数热力图，报告里一张图说明问题 |
| `verify_out/confusion.png` | 留一法分类的混淆矩阵，看哪两个表情被认错 |
| `verify_out/pca.png` | 52 维降到 2 维的散点图，直观看表情能不能分开 |

`summary.md` 第一节能直接回答"**这 52 项参数能不能区分不同表情**"：它把每个样本当作
52 维空间的一个点，做**留一法 + 最近质心**分类（不用训练模型），给出全部 52 项、F 值前 20 项、
前 10 项的准确率，以及混淆矩阵；再用单因素方差分析的 F 值给 52 个参数排"区分能力"。
这些结论都是**同一人**的数据得出的，只能说明同人不同表情可分，跨人物泛化要另测。

标签建议用 `neutral / smile / laugh / surprise / anger / sadness / disgust / fear / blink`，
与 `EMOTION_RULES` 同名时，`summary.md` 会自动核对"该高的参数是否真的高了"。
`--drop-eye-look` 可以把只反映视线方向的 8 个 `eyeLook*` 排除在分析和图表外。

## 6. 实测性能（本机 CPU，i7 级别）

| 项目 | 数值 |
| --- | --- |
| 模型加载 | ≈ 75 ms（只需一次） |
| 单帧推理（图片模式，960×540） | ≈ 21 ms → 约 45 FPS 上限 |
| 单帧回调（实时模式） | 约 30 FPS，与摄像头帧率一致 |
| 输出 | 478 点 + 52 参数 |

实时模式用异步回调（`detect_async`），MediaPipe 会主动丢帧保低延迟，所以**回调次数少于送帧次数**是正常现象。
上表是本机（无独显的轻薄本）实测值；换机器请用 `run_camera.py --headless` 跑 100 帧读 FPS，把数字补进
[docs/技术选型与验证说明.md](docs/技术选型与验证说明.md) 第 6 节。

## 7. 已知问题与局限（验收标准 4）

完整版（分类整理、对产品的影响、3 个可量化的补充实验）见 [docs/问题与局限.md](docs/问题与局限.md)，
这里只列最常被问到的 10 条。
1. **不是情绪分类**：得到的是肌肉动作强度，没有"开心/生气"标签。要离散标签，得自己定阈值
   （本仓库的规则法）或拿这 52 维训练一个小分类器（如 SVM/逻辑回归）。
2. **个体差异大**：同一种表情，不同人的绝对值不同；跨人物比较前必须归一化。
3. **侧脸与遮挡**：偏航角大约超过 ±30°，或口罩/手遮住半张脸时，关键点漂移、参数不可信。
   检测不到脸时脚本会提示并跳过，不会输出假数据。
4. **眼镜反光/强逆光/低分辨率**：都会让眼部与眉部参数抖动。实测中 `eyeLook*`、`eyeBlink*`
   最容易受干扰，做检索时可以考虑降低这几维权重（52 维里有一部分是眼球朝向，与"表情"关系不大）。
5. **抖动**：逐帧结果有噪声，实时模式加了 EMA 平滑（`--smoothing`，默认 0.5）。
   平滑会引入约 1~2 帧延迟，且**静态图片不要平滑**，否则同一张图两次结果不一致。
6. **`_neutral` 不是"中性概率"**：它是模型的一个基准分量，通常接近 0，别拿它当置信度。
7. **坐标只到整帧**：`bbox_normalized` 和关键点都是相对整幅图的，裁剪后要重新映射。
8. **镜像**：摄像头画面做了水平翻转时，关键点是基于翻转后的图算的，标注要画在翻转后的帧上
   （代码里已按这个顺序处理）；但左右侧参数（`*Left/*Right`）会跟着画面互换，
   如果要在界面上写"左眉"，记得和镜像状态一起考虑。
9. **性能**：纯 CPU 足够跑 30 FPS；想更快可换 `face_landmarker` 的 lite 模型，
   但**换模型就会改变数值分布，B/C/D 必须同步换**。
10. **多线程**：`FaceLandmarker` 内部有串行调度，回调在 MediaPipe 线程执行，
    不要在回调里做耗时操作（本代码只在回调里画图，主线程负责显示）。

## 8. 52 项参数速查（按部位分组）

| 部位 | 参数 |
| --- | --- |
| 基准 | `_neutral` |
| 眉 | `browDownLeft/Right`、`browInnerUp`、`browOuterUpLeft/Right` |
| 颊 | `cheekPuff`、`cheekSquintLeft/Right` |
| 眼（闭合/睁大） | `eyeBlinkLeft/Right`、`eyeWideLeft/Right`、`eyeSquintLeft/Right` |
| 眼（视线） | `eyeLookDown/In/Out/Up` × `Left/Right`（8 项，与表情无关，可降权） |
| 颌 | `jawOpen`、`jawForward`、`jawLeft`、`jawRight` |
| 口（笑/撇/压） | `mouthSmile*`、`mouthFrown*`、`mouthPress*`、`mouthDimple*`、`mouthStretch*` |
| 口（形变） | `mouthPucker`、`mouthFunnel`、`mouthClose`、`mouthRollUpper/Lower`、`mouthShrugUpper/Lower` |
| 口（方向/上下） | `mouthLeft`、`mouthRight`、`mouthUpperUp*`、`mouthLowerDown*` |
| 鼻 | `noseSneerLeft/Right` |

命名规则：`*Left/*Right` 是**被拍者本人的左右**（画面镜像时会与你看到的左右相反）。

## 9. 常见坑清单

- `output_face_blendshapes` 默认 `False`，不开就只拿到 478 点，`face_blendshapes` 是空列表。
- 忘记 `close()`：TFLite 在解释器退出时可能异常退出（返回码 1）。代码里都用 `try/finally` 关闭。
- 实时模式时间戳必须严格递增，否则抛 `ValueError`；代码用 `max(now_ms(), last+1)` 兜底。
- 图片模式不能调 `detect_for_video`，反之亦然，否则报 running mode 不匹配。
- `mp.Image` 要 RGB 且内存连续；`bgr[:, :, ::-1]` 是负步长视图，必须 `np.ascontiguousarray`。
- `cv2.imread` 读不了中文路径（返回 None），代码改用 `np.fromfile + cv2.imdecode`；
  写文件同样用 `cv2.imencode + tofile`。
- 手机竖拍照片带 EXIF 旋转，OpenCV 会忽略，导致标注错位；代码用 Pillow 的 `exif_transpose` 修正。
- **PowerShell 里路径带空格的程序必须加 `&`**：`"C:\Program Files\Python315\python.exe" verify.py` 会报
  `ParserError: 意外的标记`，正确写法是 `& "C:\Program Files\Python315\python.exe" verify.py`，
  或者干脆先进目录用 `python verify.py`（VS Code 右上角 Run 按钮的工作目录常不是脚本目录，优先用终端）。
- `verify.py` 只认**打过标签**的样本（`run_camera.py --label smile` 生成，落在 `samples/verify/`）。
  没打标签的 `camera_*.json` 会全部归到 `unlabeled` 一组，无法比较表情。

## 10. 第一阶段交付物对照

| 验收要求 | 本目录对应产物 |
| --- | --- |
| 摄像头实时 + 静态图片表情识别 | `run_camera.py`、`run_image.py` |
| 完整 52 项 Blendshapes 提取 | `expression_features.py`，JSON 含 `blendshape_order` 与 52 维向量 |
| 不同表情下参数变化验证 | `run_camera.py --label` 采集 + `verify.py` 汇总（表格/热力图/自动结论） |
| 技术栈 / 接入方式 / 运行环境 | `docs/技术选型与验证说明.md`；纯 Python 单进程，无需 GPU |
| 问题与局限 | `docs/问题与局限.md`（含 3 个可量化的补充实验） |
| 参数输出样例（JSON） | `samples/portrait_demo_blendshapes.json` |
| 运行截图 / 演示视频 | `samples/*.png`；`run_camera.py --record demo.mp4` 录屏 |
| 依赖与运行说明 | `requirements.txt` + 本 README |

> `samples/portrait_demo.jpg` 来自 MediaPipe 官方示例素材，仅用于功能演示，不计入 C 组素材库。

## 10.1 共享给 C/D 的文件与接入方式

> 给 C、D 的完整操作说明见 **[docs/C_D使用说明.md](docs/C_D使用说明.md)**（环境校准、批量建库、
> 读特征算相似度、区域分组、常见问题）。下面只列文件清单。

**必须上传**（缺一样别人就跑不起来/对不上）：

| 文件 | 作用 |
| --- | --- |
| `expression_features.py` | 唯一真值：模型创建、52 项顺序 `BLENDSHAPE_NAMES`、解析、JSON |
| `batch_extract.py` | C 组批量提特征用，产出 `features.csv/jsonl` + 拒绝清单 |
| `models/face_landmarker.task` | 锁死的模型文件（SHA256 `64184E22…C9FF`） |
| `requirements.txt` | 依赖 |
| `README.md` | 运行说明 + 数据格式 |
| `samples/portrait_demo_blendshapes.json` | 格式样例，也是环境校准基准 |

**建议上传**：`run_image.py`、`run_camera.py`、`viz.py`、`verify.py`、`docs/`、`verify_out/summary.md` 与图。
**不要上传**：`mediapipe-master/`（官方源码，几 GB，与项目无关）、`__pycache__/`、
`extract_out/`、`samples/verify/`（个人采集样本，且可能无效）、演示视频（太大，放网盘给链接）。

**C 组建库**：

```bash
python batch_extract.py D:\dataset\images --out extract_out --recursive
```

**D 组直接用向量**（只依赖 numpy，不需要导入本模块）：

```python
import json, csv, numpy as np

# 方式一：读 JSONL（含完整元数据）
records = [json.loads(line) for line in open("extract_out/features.jsonl", encoding="utf-8")]
names = records[0]["blendshape_order"]            # 52 项顺序
X = np.array([r["faces"][0]["blendshape_vector"] for r in records], dtype=np.float32)

# 方式二：读 CSV（列名就是参数名，前 10 列是元数据）
rows = list(csv.DictReader(open("extract_out/features.csv", encoding="utf-8-sig")))
X = np.array([[float(r[n]) for n in names] for r in rows], dtype=np.float32)
```

**环境校准（很重要）**：C/D 装好环境后，先跑一次自己的图片目录，
再拿 `samples/portrait_demo.jpg` 的结果对照本目录 README 里写的样例值
（`mouthSmileLeft 0.9597`），若差超过 0.01–0.02，说明 mediapipe 版本/模型不一致，先统一环境再建库。

**已知环境问题**：本机 mediapipe 1.1.0 + Python 3.15 的 `FaceLandmarker.close()` 固定要等约 40 秒
（与图片数无关），所以 `batch_extract.py` 报告的处理用时不含它；进程退出时会再等这一次。
换 Python 3.11/3.12 或其他 mediapipe 版本可能不会出现，C 组若遇到不用以为是程序卡死。

## 11. 最小示例（30 行看结果）

```python
import cv2, mediapipe as mp
from mediapipe.tasks import python as mp_tasks
from mediapipe.tasks.python import vision

image = cv2.imread("portrait.jpg")
rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

options = vision.FaceLandmarkerOptions(
    base_options=mp_tasks.BaseOptions(model_asset_path="models/face_landmarker.task"),
    running_mode=vision.RunningMode.IMAGE,
    output_face_blendshapes=True,
)
with vision.FaceLandmarker.create_from_options(options) as landmarker:
    result = landmarker.detect(mp_image)

for name, score in sorted(
    ((c.category_name, c.score) for c in result.face_blendshapes[0]),
    key=lambda kv: kv[1], reverse=True,
)[:8]:
    print(f"{name:22s}{score:.4f}")
```

---

有问题先看第 9 节的坑清单；跨组对接（模型版本、参数顺序、JSON 格式）以第 1、4 节为准。
