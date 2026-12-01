// 基于系统时钟 (endAt = now + sec*1000) 的防漂移组间休息计时器
// 兼容网页 Web Audio 提示音 + 振动 + Capacitor iOS 原生本地通知/震动反馈

import { Capacitor } from '@capacitor/core';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

const REST_NOTIF_ID = 8808;

export function calcRemainingSeconds(endAtMs, nowMs = Date.now()) {
  if (!endAtMs || endAtMs <= nowMs) return 0;
  return Math.ceil((endAtMs - nowMs) / 1000);
}

export function formatMMSS(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

class RestTimerEngine {
  constructor() {
    this.endAt = 0;
    this.totalSec = 90;
    this.label = '组间休息';
    this.intervalId = null;
    this.audioCtx = null;
    this.listeners = new Set();
    this.config = { sound: true, vibrate: true };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.endAt > 0) {
          this.tick();
        }
      });
    }
  }

  setConfig(cfg) {
    this.config = { ...this.config, ...(cfg || {}) };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  getSnapshot() {
    const remaining = calcRemainingSeconds(this.endAt);
    return {
      active: this.endAt > 0 && remaining > 0,
      remaining,
      totalSec: this.totalSec,
      label: this.label,
      progress: this.totalSec > 0 ? Math.max(0, Math.min(1, remaining / this.totalSec)) : 0
    };
  }

  unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    } catch {}
  }

  playDoneChime() {
    if (!this.config.sound) return;
    try {
      this.unlockAudio();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const freqs = [880, 1174.66, 1567.98];
      freqs.forEach((f, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.26);
      });
    } catch {}
  }

  async triggerHaptic() {
    if (!this.config.vibrate) return;
    try {
      if (Capacitor.isNativePlatform()) {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (navigator.vibrate) {
        navigator.vibrate([120, 80, 180]);
      }
    } catch {}
  }

  async scheduleNativeNotification(seconds, label) {
    if (!Capacitor.isNativePlatform()) return;
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') {
        const req = await LocalNotifications.requestPermissions();
        if (req.display !== 'granted') return;
      }
      await LocalNotifications.cancel({ notifications: [{ id: REST_NOTIF_ID }] });
      await LocalNotifications.schedule({
        notifications: [
          {
            id: REST_NOTIF_ID,
            title: '⏱️ 组间休息结束！',
            body: `${label} 休息时间已到，准备推下一组！`,
            schedule: { at: new Date(Date.now() + seconds * 1000) }
          }
        ]
      });
    } catch {}
  }

  async cancelNativeNotification() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await LocalNotifications.cancel({ notifications: [{ id: REST_NOTIF_ID }] });
    } catch {}
  }

  start(seconds = 90, label = '组间休息', onComplete = null) {
    this.unlockAudio();
    const sec = Math.max(5, Math.round(seconds));
    this.totalSec = sec;
    this.label = label;
    this.endAt = Date.now() + sec * 1000;
    this.onComplete = onComplete;

    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => this.tick(), 250);
    void this.scheduleNativeNotification(sec, label);
    this.emit();
  }

  adjust(deltaSec) {
    if (this.endAt <= 0) return;
    const rem = calcRemainingSeconds(this.endAt) + deltaSec;
    if (rem <= 0) {
      this.stop(false);
      return;
    }
    this.endAt = Date.now() + rem * 1000;
    if (rem > this.totalSec) this.totalSec = rem;
    void this.scheduleNativeNotification(rem, this.label);
    this.emit();
  }

  tick() {
    if (this.endAt <= 0) return;
    const rem = calcRemainingSeconds(this.endAt);
    if (rem <= 0) {
      this.finish();
    } else {
      this.emit();
    }
  }

  finish() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.endAt = 0;
    this.playDoneChime();
    void this.triggerHaptic();
    this.emit();
    if (typeof this.onComplete === 'function') {
      this.onComplete();
    }
  }

  stop(cancelNotif = true) {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.endAt = 0;
    if (cancelNotif) void this.cancelNativeNotification();
    this.emit();
  }
}

export const restTimer = new RestTimerEngine();
