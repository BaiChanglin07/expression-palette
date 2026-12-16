/**
 * toast —— 全局轻量提示（所有按钮/操作的真实反馈通道）
 */
import { icon } from '../icons.js';

const TYPE = {
  info: { cls: 'is-info', icon: 'info' },
  success: { cls: 'is-success', icon: 'check' },
  warning: { cls: 'is-warning', icon: 'warning' },
  error: { cls: 'is-error', icon: 'error' },
};

let root = null;
const timers = new WeakMap();

export function initToast() {
  root = document.getElementById('toastRoot');
}

export function showToast(message, type = 'info', duration = 3400) {
  if (!root) return;
  const t = TYPE[type] ?? TYPE.info;
  const el = document.createElement('div');
  el.className = `toast ${t.cls}`;
  el.innerHTML = `${icon(t.icon, 15)}<span></span>`;
  el.querySelector('span').textContent = message;
  root.appendChild(el);
  while (root.children.length > 4) root.firstElementChild.remove();
  const timer = setTimeout(() => el.remove(), duration);
  timers.set(el, timer);
  el.addEventListener('click', () => {
    clearTimeout(timers.get(el));
    el.remove();
  });
}
