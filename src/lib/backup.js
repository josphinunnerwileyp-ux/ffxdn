// 完整备份/迁移模块：兼容 JSON 文本备份与文件导出（支持 iOS Capacitor Share Sheet 与 Safari 文件下载）

import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { exportAllCustomMedia, importAllCustomMedia, normalizeState } from '../storage/store.js';

export async function buildBackupPayload(state) {
  let media = {};
  try {
    media = await exportAllCustomMedia();
  } catch {}
  return JSON.stringify({
    app: 'fxdn-pro',
    exportedAt: new Date().toISOString(),
    state,
    customMedia: media
  });
}

export async function downloadOrShareBackupFile(state) {
  const jsonStr = await buildBackupPayload(state);
  const filename = `反方向的能备份_${state.date}.json`;

  if (Capacitor.isNativePlatform()) {
    try {
      const res = await Filesystem.writeFile({
        path: filename,
        data: jsonStr,
        directory: Directory.Cache,
        encoding: Encoding.UTF8
      });
      await Share.share({
        title: '反方向的能数据备份',
        text: '饮食、训练日志与体重趋势完整备份文件',
        url: res.uri
      });
      return true;
    } catch {}
  }

  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  if (navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: '反方向的能备份', files: [file] });
        return true;
      }
    } catch {}
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export async function parseAndRestoreBackup(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('备份格式不正确');
  }
  const rawState = parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed;
  const restoredState = normalizeState(rawState);
  if (parsed.customMedia && typeof parsed.customMedia === 'object') {
    await importAllCustomMedia(parsed.customMedia);
  }
  return restoredState;
}
