// 商业级动作可视化组件：
// 1) RepDB 现代精绘双帧动图（本地离线 WebP 秒开 + 平滑渐隐过渡 + 双帧并排对比）
// 2) namnq CC0 720p 高清循环实景视频播放器（带 0.5x 慢动作 & 离线回退）
// 3) FreeExerciseDB 真人双帧实拍（jsDelivr 国内高速 CDN）
// 4) 迷你肌群高亮分布图 & 相册参考图压缩上传

import { BODY_SILHOUETTE_PATHS, MUSCLE_GROUPS, MUSCLE_SVG_REGIONS } from '../data/muscles.js';

const FREE_DB_CDN_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';
const REPDB_CDN_BASE = 'https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/images/flat/';
const VIDEO_CDN_BASE = 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@main/media/video/';

export function getRepdbUrls(ex) {
  const startFile = ex?.repdbFrames?.start;
  const peakFile = ex?.repdbFrames?.peak || startFile;
  if (!startFile) return null;
  const isLocalFileProto = typeof window !== 'undefined' && window.location?.protocol === 'file:';
  const base = isLocalFileProto ? REPDB_CDN_BASE : './repdb/';
  return {
    start: `${base}${startFile}`,
    peak: `${base}${peakFile}`,
    isStatic: startFile === peakFile
  };
}

export function getHdVideoUrl(videoSlug) {
  if (!videoSlug) return null;
  return `${VIDEO_CDN_BASE}${encodeURIComponent(videoSlug)}.mp4`;
}

export function getFreeDbImageUrls(freeDbId) {
  if (!freeDbId) return null;
  const safe = encodeURIComponent(freeDbId);
  return {
    start: `${FREE_DB_CDN_BASE}${safe}/0.jpg`,
    peak: `${FREE_DB_CDN_BASE}${safe}/1.jpg`
  };
}

// 渲染 RepDB 精绘双帧播放器（平滑 Opacity Crossfade 或并排双帧对比）
export function renderRepdbPlayerHTML(ex, viewStyle = 'animate') {
  const urls = getRepdbUrls(ex);
  if (!urls) {
    return '<div class="log-empty">该自定义动作暂无精绘插画，可上传您自己的动作参考图。</div>';
  }

  if (viewStyle === 'split' && !urls.isStatic) {
    return `
      <div class="repdb-split-grid">
        <div class="repdb-split-card">
          <img src="${urls.start}" alt="${ex.name} 起始姿态" />
          <span class="repdb-split-label">1. 起始离心位</span>
        </div>
        <div class="repdb-split-card">
          <img src="${urls.peak}" alt="${ex.name} 顶峰姿态" />
          <span class="repdb-split-label">2. 顶峰收缩位</span>
        </div>
      </div>
      <div class="guide-sub-bar">
        <button class="hud-pill-btn active" data-repdb-style="animate">▶ 切回平滑动画</button>
        <span class="repdb-attrib">Exercise data by <a href="https://repdb.co" target="_blank" rel="noopener nofollow">RepDB (repdb.co)</a></span>
      </div>
    `;
  }

  return `
    <div class="repdb-stage">
      <div class="repdb-canvas-box">
        <img src="${urls.start}" alt="${ex.name} 起始姿态" class="repdb-layer repdb-layer-start" />
        ${
          urls.isStatic
            ? ''
            : `<img src="${urls.peak}" alt="${ex.name} 顶峰姿态" class="repdb-layer repdb-layer-peak" id="repdbPeakLayer" />`
        }
        <span class="photo-frame-badge" id="repdbPhaseBadge">${urls.isStatic ? '标准动作姿态' : '1/2 起始准备位'}</span>
      </div>
    </div>
    <div class="guide-sub-bar">
      ${
        urls.isStatic
          ? '<span style="font-size:11px;color:var(--text-muted);">等长静态维持动作</span>'
          : '<button class="hud-pill-btn" data-repdb-style="split">🔀 双帧并排对比</button>'
      }
      <span class="repdb-attrib">Exercise data by <a href="https://repdb.co" target="_blank" rel="noopener nofollow">RepDB (repdb.co)</a></span>
    </div>
  `;
}

// 渲染 720p CC0 高清循环视频播放器
export function renderHdVideoPlayerHTML(ex) {
  const videoUrl = getHdVideoUrl(ex.videoSlug);
  const posterUrl = getRepdbUrls(ex)?.start || '';
  if (!videoUrl) return '';
  return `
    <div class="hd-video-shell">
      <video id="hdGuideVideo" src="${videoUrl}" poster="${posterUrl}" autoplay muted loop playsinline preload="metadata"></video>
      <div class="stage-3d-hud">
        <div class="stage-3d-hud-group">
          <span style="font-size:11px;font-weight:800;color:var(--primary-bright);">🎬 720p 实景高清示范</span>
        </div>
        <div class="stage-3d-hud-group">
          <button class="hud-pill-btn" id="btnVideoPlay">⏸ 暂停</button>
          <button class="hud-pill-btn" id="btnVideoSlow">0.5x 慢放</button>
        </div>
      </div>
    </div>
    <div style="font-size:11px;color:var(--text-muted);text-align:center;margin-top:4px;">CC0 开源 720p 无缝循环 · 首次播放后自动离线缓存</div>
  `;
}

// 绘制小人体正背面高光图，标出主发力肌群（荧光绿）与协同肌群（琥珀金）
export function renderMiniMuscleMap(primary = [], secondary = []) {
  const renderHalf = (viewKey, label) => {
    const s = BODY_SILHOUETTE_PATHS[viewKey];
    const basePaths = Object.values(s)
      .map((d) => `<path d="${d}" fill="#1a222d" stroke="#2c3747" stroke-width="1.4"/>`)
      .join('');

    const musclePaths = Object.entries(MUSCLE_SVG_REGIONS)
      .filter(([, cfg]) => cfg.view === viewKey)
      .map(([mId, cfg]) => {
        const isPri = primary.includes(mId);
        const isSec = !isPri && secondary.includes(mId);
        const fill = isPri ? '#00e676' : isSec ? '#fbbf24' : '#26303f';
        const opacity = isPri ? '0.95' : isSec ? '0.78' : '0.45';
        return cfg.paths
          .map((d) => `<path d="${d}" fill="${fill}" fill-opacity="${opacity}" stroke="#0d1117" stroke-width="0.9"/>`)
          .join('');
      })
      .join('');

    return `
      <div class="mini-bodymap-col">
        <svg viewBox="0 0 180 280" class="mini-bodymap-svg" aria-label="${label}">
          ${basePaths}
          ${musclePaths}
        </svg>
        <span class="mini-bodymap-cap">${label}</span>
      </div>
    `;
  };

  const priLabels = primary.map((m) => MUSCLE_GROUPS[m]?.name).filter(Boolean).join('、') || '综合';
  const secLabels = secondary.map((m) => MUSCLE_GROUPS[m]?.name).filter(Boolean).join('、') || '无';

  return `
    <div class="mini-bodymap-wrap">
      <div class="mini-bodymap-grid">
        ${renderHalf('front', '正面肌群')}
        ${renderHalf('back', '背面肌群')}
      </div>
      <div class="mini-bodymap-legend">
        <div><span class="dot-pri"></span>主导发力：<strong>${priLabels}</strong></div>
        <div><span class="dot-sec"></span>协同辅助：<strong>${secLabels}</strong></div>
      </div>
    </div>
  `;
}

// 压缩手机相册上传的动作照片至 <= 720px JPEG DataURL
export function resizeImageFileToDataUrl(file, maxEdge = 720, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('图片解码失败'));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
