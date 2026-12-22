# standalone —— 让 index.html 可直接双击打开的预打包脚本

`index.html` 按顺序加载本目录的三个**经典脚本**（不是 ES Module），因此 file:// 协议下也能运行：

| 文件 | 生成方式 | 作用 |
| --- | --- | --- |
| `app.bundle.js` | esbuild 打包 `js/main.js`（format=iife） | 全部应用逻辑（状态、组件、识别适配层、检索服务） |
| `vision.bundle.js` | esbuild 打包 `@mediapipe/tasks-vision@1.4.0` 的 `vision_bundle.mjs`，globalName=`AFRSVision` | 本地 tasks-vision 提供给经典脚本使用 |
| `embedded-assets.js` | Python 对模型/WASM/loader 做 base64 | `window.__AFRS_STANDALONE__`：模型字节、WASM loader、WASM 二进制 |

file:// 下浏览器会拦截 ES Module 与对本地文件的 fetch，所以直开版不能直接读取原始模型/WASM 文件；它们被
base64 嵌入 `embedded-assets.js`，由 `faceDetector.js` 的 standalone 分支传入 `modelAssetBuffer` / 自定义
`fileset`（data: URL）。普通 `python -m http.server` 方式同样使用这三个文件。

> 为控制提交体积，源模型/WASM/vendor 文件已移出仓库；本目录保留的 `embedded-assets.js` 已包含运行所需的全部字节。
> 项目内只保留 `assets/faces` 占位图与 `assets/licenses/tasks-vision` 许可文件。

## 重新生成

**只改 JS 业务源码时**（不需要源模型/WASM），在仓库根目录重新打包 `app.bundle.js` 即可：

```powershell
npx esbuild phase2/phase2/js/main.js --bundle --format=iife --target=es2020 --platform=browser --outfile=phase2/phase2/js/standalone/app.bundle.js
```

若要修改 `vision.bundle.js` 或 `embedded-assets.js`，需要先恢复对应源资产（本机精简时的备份在
`_trimmed_archive_20261222/source-assets/`，或从原始 `@mediapipe/tasks-vision@1.4.0` 包与模型文件恢复）：

```powershell
# 恢复后：重新打包 tasks-vision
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
