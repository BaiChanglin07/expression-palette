/**
 * main —— 第四阶段 v3 工作台入口
 *
 * 页面使用 classic bundle 直接打开（file://）；以下 ES Module 入口用于源码维护与重打包：
 *   npx esbuild js/main.js --bundle --format=iife --outfile=js/standalone/app.bundle.js
 */
import { initApp } from './app4.js';

function boot() {
  try {
    initApp();
  } catch (err) {
    console.error('[表情调色板] 初始化失败', err);
    const toast = document.getElementById('toast');
    if (toast) {
      toast.hidden = false;
      toast.textContent = `页面初始化失败：${err?.message ?? err}`;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
