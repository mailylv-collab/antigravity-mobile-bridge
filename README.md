# Antigravity Mobile Bridge (Antigravity 2.0 增强版)

[中文说明](#中文说明) | [English](#english)

> **Based on [AvenalJ/AntigravityMobile](https://github.com/AvenalJ/AntigravityMobile) (MIT License)** — adapted for **Antigravity 2.0** and **non-admin Windows workstations** via `ssh -R` + Tailscale jump host.

---

<a id="中文说明"></a>
## 中文说明

专为 **Antigravity 2.0 桌面端** 与 **无管理员权限 Windows 电脑** 适配的手机端 Web 控制台，支持在手机浏览器实时对话、切换项目/会话、上传截图、查看模型配额与远程点审批。

### 相比原版的主要增强
- **Antigravity 2.0 新版 DOM 适配**（`src/antigravity-dom.mjs`、`src/cdp-client.mjs`）：适配 `[data-testid="autoscroll-viewport"]`、`[data-testid="user-message"]`、`[data-testid="agent-response"]` 等新版节点，并在输入消息前自动聚焦输入框。
- **左侧 `Projects & Chats` 分组抽屉**（`public/index.html`、`public/js/navigation.js`）：支持桌面端同步**展开/折叠工作区**、在**指定工作区内 `+` 新开对话**，统一按压/旋转动效并禁用首页旧缓存（`no-store`）。
- **后台 `Tasks` 抽屉与漏显前台回复同步**（`GET /api/chat/tasks`、`src/chat-stream.mjs`）：展示当前对话最近 5 条后台任务（状态徽章 + 任务说明 + 完整日志），并自动从 `transcript.jsonl` 补齐长对话或后台唤醒后未在桌面 DOM 渲染的前台回复。
- **历史消息分页回溯与悬浮回底按钮**（`GET /api/chat/history`、`public/js/chat-live.js`）：顶部「↑ 加载更早消息」按需向前翻 20 条直至开头，离开底部时自动浮现「↓ 回到最新消息」按钮。
- **手机端发送截图 / 文件（`📎`）**（`POST /api/chat/upload`、`public/js/chat.js`）：支持直接从手机相册/拍照/文件管理器上传到本机 `uploads/`，自动附带本地路径发给 Agent 读取原图。
- **新版模型与配额直连**（`src/quota-service.mjs`、`src/cdp-client.mjs`）：更新模型列表（`Gemini 4` / `Claude 5.5` / `Orchestrator`）、适配 `[data-testid="permissions-selector-trigger"]`，并支持通过 `ANTIGRAVITY_LS_ADDRESS` / `ANTIGRAVITY_CSRF_TOKEN` 环境变量秒读实时配额。
- **只绑本机回环 + 免管理员 `ssh -R` 穿透**（`src/http-server.mjs`、`scripts/`）：服务默认仅监听 `127.0.0.1:5000`（不暴露给局域网 `0.0.0.0`），配合云端轻量 Linux 跳板机（Tailscale）与 `ssh -R` 反向隧道实现仅自己手机可访问。

### 快速部署（无管理员权限 PC + 云机 Tailscale 跳板）
1. **云端跳板机（Ubuntu 等）**：安装并登录 Tailscale，运行 `TAILSCALE_IP=<你的跳板机Tailscale_IP> python3 scripts/ts_relay.py`（仅监听 Tailscale 内网网卡）。
2. **本机安装依赖**：
   ```bash
   npm install
   ```
3. **本机启动**：复制 `scripts/start-bridge.example.ps1` 为 `scripts/start-bridge.local.ps1`（已被 `.gitignore` 忽略），填入你的 `<VM_USER>@<VM_PUBLIC_IP>` 与 `<VM_TAILSCALE_IP>` 后运行；它会自动以 `--remote-debugging-port=9333` 启动 Antigravity、启动 `127.0.0.1:5000` 服务并保持 `ssh -R` 自动重连隧道。
4. **手机访问与安全**：打开手机 Tailscale，访问 `http://<VM_TAILSCALE_IP>:5000`；强烈建议先在电脑端打开 `http://127.0.0.1:5000/admin` → `Server` 设置 **4–6 位 PIN 码**。

---

<a id="english"></a>
## English

### What's Added in This Fork / Build
- **Antigravity 2.0 DOM Support** (`src/antigravity-dom.mjs`, `src/cdp-client.mjs`): Updated selectors for `[data-testid="autoscroll-viewport"]`, `[data-testid="user-message"]`, `[data-testid="agent-response"]`, and composer auto-focus before `Input.insertText`.
- **Sidebar Projects & Chats Switcher** (`public/index.html`, `public/js/navigation.js`): Syncs project collapse/expand state with desktop, lets you start a new chat inside a specific project (`+`), adds unified press/spin animations, and disables stale HTML caching (`no-store`).
- **Background `Tasks` Drawer & Transcript Sync** (`GET /api/chat/tasks`, `src/chat-stream.mjs`): Shows the latest 5 background tasks with status badges and human-readable titles, and auto-backfills foreground replies from `transcript.jsonl` missed by virtual scrolling or background wakeups.
- **Paginated History & Floating Back-to-Bottom Button** (`GET /api/chat/history`, `public/js/chat-live.js`): Load older messages 20 at a time all the way to the start, with a conditional floating `↓ 回到最新消息` button when scrolled up.
- **Mobile Image / File Upload (`📎`)** (`POST /api/chat/upload`, `public/js/chat.js`): Upload screenshots or files straight from your phone browser into local `uploads/` and attach their local path to the prompt.
- **Live Models & Permissions + Quota Env Fast-Path** (`src/quota-service.mjs`, `src/cdp-client.mjs`): Updated model list (`Gemini 4` / `Claude 5.5` / `Orchestrator`), `[data-testid="permissions-selector-trigger"]` support, and `ANTIGRAVITY_LS_ADDRESS` / `ANTIGRAVITY_CSRF_TOKEN` support.
- **Localhost-Only Lock + Non-Admin `ssh -R` Tunnel**: Server binds strictly to `127.0.0.1` (`HOST` env override) instead of `0.0.0.0`. See `scripts/start-bridge.example.ps1` and `scripts/ts_relay.py`.

### Quick Start (Non-Admin PC + Tailscale Jump Host)
1. **Jump Host (Linux VPS with Tailscale)**: Run `TAILSCALE_IP=<YOUR_TAILSCALE_IP> python3 scripts/ts_relay.py` so only your Tailscale peers can reach port `5000`.
2. **Local PC**: Run `npm install`, copy `scripts/start-bridge.example.ps1` to `scripts/start-bridge.local.ps1`, fill in your jump host details, and run it.
3. **Phone**: Turn on Tailscale, open `http://<VM_TAILSCALE_IP>:5000`, and set a PIN at `http://127.0.0.1:5000/admin` on your PC.

---

# Antigravity Mobile (Upstream Docs)

Mobile dashboard, native Android app, and full remote control for [Antigravity IDE](https://antigravity.google). Monitor conversations, drive your agent, and see your whole desktop — all from your phone.


<p align="center">
  <img src="screenshots/screenshot.png" width="620" alt="Admin Panel Landscape" style="border:1px solid #30363d;border-radius:8px;" />
</p>

## Features

**📱 Native Android companion app** ([`android/`](android/)) — Kotlin + Jetpack Compose (Material 3) app that talks to the bridge over a private **Tailscale** network: live chat mirror, file browser, Git working-tree view (stage/discard/commit), model quota monitor, screenshot timeline, and a full remote-control Screen tab. Supports **Material You dynamic colors** — on Android 12+ the app automatically picks up your wallpaper-derived system palette. See [`android/README.md`](android/README.md) to build and sideload the APK.

**🖥️ Full-desktop remote control** ([`rust-helper/`](rust-helper/)) — a small Rust helper (`desktop-helper.exe`) captures the entire desktop (JPEG or H.264) and injects native mouse/keyboard input, RustDesk-style: tap, double-tap, hold-drag, three-finger scroll, sticky modifiers. It also supervises the Node bridge, so one double-click boots the whole stack.

**🧙 Setup wizard** (`/setup`) — interactive first-run guide with live checks that *does* the work: set the Antigravity path, launch with CDP, build and start the desktop helper (streamed build log), Tailscale guidance, and phone pairing with a live paired indicator.

**🔐 Device pairing** — a phone enters the PC's pairing code once and receives a long-lived token; all input injection requires a paired device. Optional PIN auth with rate limiting on top.

**Mobile Dashboard** (browser fallback) — real-time chat streaming, file browser with syntax highlighting, quota monitor, and quick commands. Full and lite mode for low-bandwidth use.

**Admin Panel** (`/admin`, localhost-only):
- Setup wizard, auto-accept for command prompts (Run, Allow, Continue, …)
- Quick commands — saved prompts injected directly into the agent
- Screenshot timeline with auto-capture
- Theme and layout customization for the mobile dashboard
- Multi-device CDP switching, session event logs
- Remote access via Cloudflare quick tunnels *(optional — Tailscale is the recommended path)*
- Telegram bot notifications *(optional, **off by default** — the code ships but nothing runs unless you enable it in the admin panel)*

**Error Detection** — monitors the chat stream and modal dialogs for errors like "Agent terminated" and "Model quota reached"; can alert via Telegram if enabled.

**Security** — pairing-gated input, optional PIN with IP-based rate limiting (5 attempts, 15-min lockout), localhost-only admin endpoints. No data leaves your machines (Tailscale is peer-to-peer; Telegram API only if you turn it on).

## Quick Start

**Requirements:** Node.js 18+, Antigravity installed. Optional: Rust toolchain (for the desktop helper), [Tailscale](https://tailscale.com) (recommended for phone access), `cloudflared` for public tunnels.

**Platform support:** developed and tested on **Windows 11**. The desktop helper (screen streaming + remote input) and quota monitoring are currently Windows-only; the dashboard, chat, files, and Git features of the bridge should work on macOS/Linux but are untested there.

```bash
git clone https://github.com/AvenalJ/AntigravityMobile.git
cd AntigravityMobile
npm install
node src/http-server.mjs
```

Then open **`http://localhost:5000/setup`** — the wizard walks you through (and automates) the rest: launching Antigravity with CDP, building/starting the desktop helper, Tailscale, and pairing your phone.

Day-to-day, once the helper is built: just double-click `rust-helper/target/release/desktop-helper.exe` — it starts capture/input **and** the bridge, and keeps the bridge alive.

- Admin panel: `http://localhost:5000/admin`
- Phone (Tailscale): `http://<your-tailscale-ip>:5000`

The bridge serves HTTP **and** WebSocket on one port (default **5000**, configurable via `data/config.json` → `server.port`). CDP defaults to port **9333**.

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│  Your PC                                                        │
│                                                                 │
│  Antigravity ◄── CDP (9333) ──► Node bridge (:5000) ◄── WS ──►  │
│   (2.0 app / IDE)                  │            desktop-helper  │
│                                    │            (capture+input) │
│                       HTTP + WebSocket (one port)               │
│                                    │                            │
└────────────────────────────────────┼────────────────────────────┘
                                Tailscale
                                     │
                               Phone 📱 (Android app / browser)
```

| Component | Description |
|-----------|-------------|
| `src/http-server.mjs` | Express server, API endpoints, WebSocket bridge, setup wizard API |
| `src/chat-stream.mjs` | CDP-based chat capture, auto-accept, notification triggers |
| `src/cdp-client.mjs` | Chrome DevTools Protocol client (screenshots, input injection, DOM queries) |
| `src/helper-bridge.mjs` | Localhost link to the desktop helper (frames in, input commands out) |
| `src/pairing-service.mjs` | One-time device pairing: persistent code, per-device tokens |
| `src/git-service.mjs` | Git working-tree API for the phone's Git tab (no push by design) |
| `src/supervisor-service.mjs` | AI supervisor — autonomous monitoring, error recovery, task queue (Ollama) |
| `src/telegram-bot.mjs` | Optional Telegram alerts (inactive unless enabled) |
| `src/tunnel.mjs` | Cloudflare quick tunnel management |
| `src/config.mjs` | Persistent JSON config store (`data/config.json`) |
| `src/quota-service.mjs` | Language server quota polling (Windows only) |
| `src/launcher.mjs` | Startup orchestrator (server, CDP, Antigravity launch) |
| `rust-helper/` | `desktop-helper` — desktop capture (scrap), input injection (enigo), H.264, bridge supervisor |
| `android/` | Native Android companion app (Kotlin, Jetpack Compose, Material 3 + dynamic colors) |

## Configuration

### Port

Default is `5000`. Change `server.port` in `data/config.json` (created on first run).

### Setup wizard

`http://localhost:5000/setup` — re-run any time. Saves a custom Antigravity path to the config if auto-detection fails (`ANTIGRAVITY_PATH` env var also works).

### PIN Authentication

Optional 4–6 digit PIN on top of pairing:

```bash
MOBILE_PIN=1234 node src/http-server.mjs
```

The admin panel shows whether authentication is active; **Clear PIN** disables it.

### Remote access — Tailscale (recommended)

Install [Tailscale](https://tailscale.com/download) on the PC and on your phone, sign in with the same account, done. The phone reaches the bridge at `http://<tailscale-ip>:5000` from anywhere — private, end-to-end encrypted, no ports opened, nothing exposed to the internet. Tailscale is the security boundary this fork is designed around; the setup wizard walks you through it.

### Remote access — Cloudflare tunnel (optional, inherited from upstream)

An alternative if you can't use Tailscale: a random public `.trycloudflare.com` URL. The code is still wired up but this fork doesn't exercise it — prefer Tailscale.

1. Install `cloudflared`
2. Admin Panel → Remote Access → **Start Tunnel** — a public URL + QR code appear
3. PIN authentication is required before the tunnel can start

### Telegram Bot (optional, off by default)

The integration is dormant until configured — safe to ignore entirely.

1. Create a bot via [@BotFather](https://t.me/BotFather), get your chat ID from [@userinfobot](https://t.me/userinfobot)
2. Enter both in Admin Panel → Telegram tab → Save & Connect
3. Toggle notification types individually

### CDP

The setup wizard (or the helper/scripts) launches Antigravity with `--remote-debugging-port=9333`. Manually:

```bash
Antigravity.exe --remote-debugging-port=9333
```

The bridge also auto-discovers a running instance via its `DevToolsActivePort` file.

## Project Structure

```
├── android/                    # Native Android companion app (Compose, Material You)
├── rust-helper/                # desktop-helper: capture + input + supervisor (Rust)
├── public/
│   ├── index.html              # Mobile dashboard (browser)
│   ├── minimal.html            # Lite mode (chat only)
│   ├── admin.html              # Admin panel
│   ├── setup.html              # Interactive setup wizard
│   └── css/, js/               # Dashboard styling & logic
├── src/                        # Node bridge (see component table above)
├── scripts/
│   ├── start-bridge.bat        # Bridge only (used by the helper's supervisor)
│   ├── start-antigravity-2.0-debug.bat   # Launch Antigravity 2.0 with CDP
│   └── Start/Stop-Antigravity-Mobile.*   # Legacy all-in-one launchers
├── data/                       # Runtime config & session data (gitignored)
└── screenshots/                # App screenshots for README
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| CDP Disconnected | Launch via the setup wizard, the debug script, or add `--remote-debugging-port=9333` manually |
| Can't connect from phone | Tailscale up on both devices? Try the Tailscale IP with port 5000. Check the firewall |
| Screen tab black / no input | Is `desktop-helper.exe` running? The wizard's helper step shows live status |
| Phone can't control the PC | Pair it first: Settings → Pair in the app, code from the wizard or bridge console |
| Auto-accept not clicking | Ensure CDP is connected (green indicator in admin). Check session logs |
| Quota not loading | Antigravity must be running and logged in. Windows only |
| PIN forgotten | Click **Clear PIN** in Admin → Server |
| Telegram silent | It's off by default. Verify token/chat ID, use the Test button, check toggles |
| Tunnel won't start | Ensure `cloudflared` is installed and PIN auth is enabled |

For debug output, run the server directly:
```bash
node src/http-server.mjs 2>&1 | tee server.log
```

## License

MIT — see [LICENSE](LICENSE).
Original work © AvenalJ; Android companion app, desktop helper, and related modifications © XyourP Websolution UG (haftungsbeschränkt).

## Acknowledgments

- Original project by [AvenalJ](https://github.com/AvenalJ/AntigravityMobile)
- Desktop capture/input built on the MIT-licensed [`scrap`](https://crates.io/crates/scrap) and [`enigo`](https://crates.io/crates/enigo) crates (as used by RustDesk)
- Inspired by [Antigravity-Shit-Chat](https://github.com/gherghett/Antigravity-Shit-Chat) by gherghett
- Quota monitoring inspired by [Antigravity Cockpit](https://marketplace.visualstudio.com/items?itemName=jlcodes.antigravity-cockpit)
