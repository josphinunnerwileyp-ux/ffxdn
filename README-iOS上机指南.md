# 「反方向的能 v4.0 · iOS & PWA Pro」苹果手机上机指南

本项目已完成 **双轨 iPhone 适配**：
1. **零掉签离线 PWA 桌面 App**（推荐日常主力使用）
2. **Capacitor 原生 iOS App（`.ipa`）**（适合需要原生通知与系统文件分享）

---

## 方式一：离线 PWA（最省事 · 永不掉签）

1. 在 GitHub 新建一个仓库，把本目录推送到 `main` 分支：
   ```bash
   git add .
   git commit -m "feat: 反方向的能 iOS & PWA Pro"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 打开 GitHub 仓库 → **Settings → Pages → Source 选择 `GitHub Actions`**。
3. 等待约 1 分钟部署完成，用 **iPhone 自带 Safari 浏览器** 打开 `https://<你的用户名>.github.io/<仓库名>/`。
4. 点底部分享按钮 `↑` → **「添加到主屏幕」**。
   - 自带 `Service Worker` 与 `IndexedDB` 双重离线存储，**断网进健身房地下室也能秒开**、动作矢量示意图全量离线可用。

---

## 方式二：Windows 云端打 `.ipa` 包自签装入 iPhone

1. 推送代码到 GitHub 后，点仓库顶部的 **Actions → `Build Unsigned iOS IPA`**。
2. 等待 macOS 云端构建完毕，下载产物 `fxdn-ios-unsigned-ipa` 并解压得到 `反方向的能-unsigned.ipa`。
3. 在 **Windows 电脑** 上安装 **[Sideloadly](https://sideloadly.io/)**（免费，只需 iTunes 驱动）或 **AltStore / SideStore**：
   - USB 连接 iPhone，拖入 `反方向的能-unsigned.ipa`。
   - 输入你的普通 Apple ID 即可签名装机（免费 Apple ID 每 7 天需续签一次；若用 SideStore 可直接在手机端局域网自动续签）。
4. 安装后去 iPhone **设置 → 通用 → VPN与设备管理** 信任开发者即可打开。

---

## 方式三：本地单文件便携版（立即体验）

运行 `npm run build:portable` 后，会生成：
- `release/反方向的能-iOS增强单文件版.html`

可以直接用微信/隔空投送发到手机，或电脑浏览器双击预览（除 Service Worker 外，包含全部 4 栏界面、双写存储、动作示意图、肌肉热力图和趋势曲线）。

---

## 旧版数据无缝迁移说明

如果你之前已经用过旧版单文件（存储键为 `fxdn_app_state_v3`）：
- 在同一域名或导入旧版 JSON 备份文本时，新版会自动将 `v3` 数据升级迁移到 `v4` IndexedDB + localStorage，**所有饮食记录、自定义食物、训练日志与 8×8 周进度 100% 保留**。

---

## 开源资源与版权署名

- 动作双帧精绘插画：[RepDB (repdb.co)](https://repdb.co) — Exercise data by RepDB (repdb.co).
- 高清 720p 训练循环视频：`namnq/workout-free-videos` (CC0-1.0 公有领域).
- 真人双帧动作参考图：`yuhonas/free-exercise-db` (Unlicense 公有领域).
- 动捕 3D `.glb` 模型：`AssiamahS/opengym3d` (MIT / CC0).

