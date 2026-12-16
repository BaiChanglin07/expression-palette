本目录已放置 @mediapipe/tasks-vision 1.4.0 的 WASM 运行时（本地 vendored，不使用 CDN）。

文件：
- vision_wasm_internal.js / vision_wasm_internal.wasm        （当前浏览器实际加载的 SIMD 版本）
- vision_wasm_module_internal.js / vision_wasm_module_internal.wasm（包内同时保留的 module 版本）

版本固定为 1.4.0（见 assets/vendor/tasks-vision/package.json 与项目 README）。
更新步骤：npm pack @mediapipe/tasks-vision@<版本> → 把 package/wasm/ 下文件复制到本目录 →
同步替换 assets/vendor/tasks-vision/vision_bundle.mjs，并更新 README 与 appConfig.TASKS_VISION_VERSION。
注意：本页面运行时不请求任何外部网络，模型与 WASM 全部从本目录加载（需求十五）。
