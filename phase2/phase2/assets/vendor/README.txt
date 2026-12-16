本目录已放置 @mediapipe/tasks-vision 1.4.0 的 ESM 包（本地 vendored）：

assets/vendor/tasks-vision/
├─ vision_bundle.mjs   （appConfig.TASKS_VISION_MODULE 指向这里）
├─ package.json        （版本 1.4.0）
├─ LICENSE / NOTICE    （npm 包自带，随包保留）
└─ （对应的 WASM 在 ../../wasm/）

更新步骤：npm pack @mediapipe/tasks-vision@<版本>，替换 vision_bundle.mjs/package.json/LICENSE/NOTICE，
并把 package/wasm/ 文件放到 assets/wasm/，同时更新 README 与 appConfig.TASKS_VISION_VERSION。

禁止从 CDN 加载：appConfig.TASKS_VISION_MODULE 指向本目录，运行时不请求外部网络。
