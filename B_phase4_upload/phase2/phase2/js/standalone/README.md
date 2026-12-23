# standalone —— 第四阶段页面的直接打开版预打包脚本

`index.html` 按顺序加载本目录的三个**经典脚本**（不是 ES Module），因此 `file://` 下双击 `index.html` 也能运行：

| 文件 | 生成方式 | 作用 |
| --- | --- | --- |
| `app.bundle.js` | esbuild 打包 `js/main.js → js/app4.js`（format=iife） | 第四阶段 v3 界面、三种输入、参数/角度/检索条件与检索接口 |
| `vision.bundle.js` | esbuild 打包 `@mediapipe/tasks-vision@1.4.0` 的 `vision_bundle.mjs`，globalName=`AFRSVision` | 本地 tasks-vision 提供给经典脚本使用 |
| `embedded-assets.js` | Python 对模型/WASM/loader 做 base64 | `window.__AFRS_STANDALONE__`：模型字节、WASM loader、WASM 二进制 |

`file://` 下浏览器会拦截 ES Module 和对本地文件的 fetch；模型/WASM 被 base64 嵌入 `embedded-assets.js`，
由 `faceDetector.js` 的 standalone 分支传入 `modelAssetBuffer` / 自定义 data-URL fileset。
用 `python -m http.server` 打开时同样使用这三个文件。

> main 分支保留原始 `assets/models`、`wasm`、`vendor`，但页面运行时优先使用 standalone 内嵌资产，
> 因此直接双击打开也无需用户手工启动脚本或复制模型文件。`assets/faces/placeholder.svg` 是图片加载失败时的兜底图。

## 重新生成

只改 JS 业务源码时，在仓库根目录重新打包 `app.bundle.js` 即可：

```powershell
npx esbuild phase2/phase2/js/main.js --bundle --format=iife --target=es2020 --platform=browser --outfile=phase2/phase2/js/standalone/app.bundle.js
```

`js/data/assetMeta.js` 是根据当前 C 素材库的 `features.jsonl` 生成的离线来源/授权元数据（258 条），
用于结果详情展示。C 扩库后请重新生成：

```python
import json
from pathlib import Path
features = Path("phase2/C_dataset/dev_sample/features.jsonl")
out = Path("phase2/phase2/js/data/assetMeta.js")
meta = {}
for line in features.open(encoding="utf-8"):
    line = line.strip()
    if not line:
        continue
    d = json.loads(line)
    meta[d["image_id"]] = {
        "source": d.get("source") or "",
        "license": d.get("license") or "见 C 素材清单",
        "expression": d.get("expression") or "",
        "pose": d.get("pose") or None,
        "path": d.get("path") or "",
    }
out.write_text(
    "// Generated from C features.jsonl. Do not edit by hand.\n"
    "export const ASSET_META = " + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)
```

若要修改 `vision.bundle.js` 或 `embedded-assets.js`，main 分支的 `assets/models`、`assets/wasm`、
`assets/vendor/tasks-vision` 已提供源文件：

```powershell
npx esbuild phase2/phase2/assets/vendor/tasks-vision/vision_bundle.mjs --bundle --format=iife --global-name=AFRSVision --target=es2020 --platform=browser --outfile=phase2/phase2/js/standalone/vision.bundle.js
```

再运行下面的 Python 代码生成 `embedded-assets.js`：

```python
import base64, json
from pathlib import Path
root = Path("phase2/phase2")
model = (root / "assets/models/face_landmarker.task").read_bytes()
loader = (root / "assets/wasm/vision_wasm_internal.js").read_bytes()
wasm = (root / "assets/wasm/vision_wasm_internal.wasm").read_bytes()
obj = {
    "version": "1.4.0",
    "modelBase64": base64.b64encode(model).decode(),
    "wasmLoaderBase64": base64.b64encode(loader).decode(),
    "wasmBinaryBase64": base64.b64encode(wasm).decode(),
}
(root / "js/standalone/embedded-assets.js").write_text(
    "window.__AFRS_STANDALONE__ = " + json.dumps(obj, ensure_ascii=False) + ";\n", encoding="utf-8")
```

> 当前 `embedded-assets.js` 约 25 MB（模型 + WASM base64）；不要手工编辑该文件。若不改 JS，直接提交现有生成文件即可。
