# 检索后端对接说明（给 B / 帮 B 接的 AI 看）

后端已经写好并跑通了，B 前端按下面的接口调用即可。**第四阶段整体检索、局部检索、区域权重、角度硬筛选、最低相似度全部已支持**，可直接对接完整界面。

## 一、启动后端

```bash
cd phase2/D_retrieval
python server.py
```

看到这几行就成了：
```
检索服务启动中 ... 素材库 315 条（以 C 当前库为准）
素材文件：.../phase2/C_dataset/dev_sample/features.jsonl
图片目录：.../phase2/C_dataset/dev_sample/images （存在）
检索接口：http://localhost:5000/api/search
图片接口：http://localhost:5000/api/image/<图片编号>
```

依赖：只需要 Flask（`pip install flask`）。跨域我已处理，不用装别的。

**后端直接读 C 的最新库**（`phase2/C_dataset/dev_sample/features.jsonl`），D 这边不再另存特征拷贝。C 以后扩库，后端重启就自动跟上，不用手动同步。

联调前先访问 `http://localhost:5000/api/health`，返回 `{"status":"ok","librarySize":315,"imageDirExists":true}` 就说明后端活着、C 的最新素材读到了、图片目录能访问（条数会随 C 扩库增长，以实际返回为准）。

## 二、前端怎么调

把 `faceSearchService.search()` 里原来调本地原型的部分，改成 `fetch` 调后端：

```js
const res = await fetch('http://localhost:5000/api/search', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: {
      parameters: searchParameters,        // 52 维数组，缺失为 null
      pose: currentSnapshot?.pose ?? null, // 姿态，有就传，可先传 null
    },
    options: {
      mode: 'overall',
      limit: 20,
      minSimilarity: 0.0,   // 最低相似度，默认 0%，按页面滑杆取值
    },
  }),
});
const data = await res.json();
if (data.status !== 'ok') { /* 显示 data.meta.message */ }
// data.results -> [{ assetId, score, poseDiff, path, imageUrl }, ...]
```

**显示图片**：直接用返回里的 `imageUrl`，不用自己拼路径：
```js
results.filter(r => r.assetId !== queryImageId).forEach(r => {
  // <img src={r.imageUrl}>  ← http://localhost:5000/api/image/IMG000008
});
```
- 按 `assetId` 排除查询图自己（score=1.0 那张），避免显示原图。
- `score` 按 `Math.round(score*100)%` 显示，文案叫"相似度"。

## 三、返回格式（已和接口文档对齐）

```json
{
  "source": "backend",
  "status": "ok",
  "results": [
    { "assetId": "IMG000001", "score": 1.0, "poseDiff": 0.0,
      "path": "images/IMG000001.jpg",
      "imageUrl": "http://localhost:5000/api/image/IMG000001" }
  ],
  "meta": { "filteredByAngle": 0, "excludedIncomplete": 0, "dimsUsed": 43 }
}
```

- `status` 为 `ok` 才取 results；`error` 时看 `meta.message`。
- `dimsUsed: 43` = 按组内统一口径，用 43 项特征打分。
- `imageUrl` 是后端提供的真实图片地址，前端直接 `<img src>` 即可打开（图片来自仓库本地，不依赖飞书/网络）。

## 四、口径说明（重要，别改）

- 数据保留 52 项，但**默认只用 43 项**算相似度：排除中性 `_neutral`（索引 0）和视线 gaze（索引 11–18），这两项权重恒为 0，视线**不参与检索**。
- 相似度用**加权余弦**，缺失参数不补 0、直接跳过。
- 跟接口文档第三章、你 `blendshapeSpec.js` 的 baseWeight 一致（早期"gaze 降权 0.3"旧方案已作废）。

## 五、验收三件事，怎么配合

| A 安排的验收点 | 谁做 | 怎么做 |
|---|---|---|
| 上传真人照片能正常出图 | B + D | 你在浏览器识别拿 52 维参数 → 调后端 → 用 imageUrl 显示图 |
| 识别不到脸会提示 | B | 浏览器端识别时判断，提示"未识别到人脸"，不调后端 |
| 没有匹配素材会提示 | B | 后端返回 `status:'ok', results:[]` 时，前端提示"没有匹配的参考图" |

**对编号**：咱俩先对好 IMG000001——你传这张图的参数，确认后端返回里有它、网页能打开它的图，就算接通了。

## 六、能做什么 / 不能做什么

| 功能 | 状态 |
|---|---|
| 整体检索（43 维加权余弦） | ✅ 已实现并测通 |
| 图片接口（打开真实图） | ✅ 已实现 |
| 局部检索 / 区域权重 | ✅ 引擎已支持，传 `mode:'partial'` + `regions` + `regionWeights` |
| 角度筛选 | ✅ 已实现，C 的素材都带真实 pose，传 `angle` 即可 |
| 素材库 | 直接读 C 最新库 `phase2/C_dataset/dev_sample/features.jsonl`（当前 315 条，随 C 扩库自动更新），图片在同目录 `images/` |

## 七、文件清单

| 文件 | 作用 |
|---|---|
| `server.py` | Flask 服务：`/api/search`、`/api/health`、`/api/image/<id>` |
| `search_engine.py` | 检索引擎（加权余弦、局部、权重、角度、排序） |
| `blendshape_names.py` | 52 项参数顺序 + 43 维掩码 + 8 组区域（跟 B/C 对齐） |
| `features.jsonl` | 已停用；后端直接读 C 的 `phase2/C_dataset/dev_sample/features.jsonl`（当前 315 条），D 目录里的旧拷贝（129 条历史样例）不参与服务 |
| `接口输入输出样例.md` | 各接口的实测输入输出，照抄即可 |
| `测试记录.md` | 实测过程与结果 |
