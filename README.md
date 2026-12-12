# FACEIT Chat Leak Guard

> **日本語の使い方は下部にあります / Japanese guide is below.**

A lightweight, open-source Chrome / Edge / Brave extension (Manifest V3) that mitigates the **FACEIT `chat.worker.js` SharedWorker memory & CPU leak**.

---

## The Problem

FACEIT's web client runs a persistent `SharedWorker` (`https://www.faceit.com/workers/chat.worker.js`) shared across all open tabs. Over time (especially across tab reloads or XMPP reconnects), it can leak **10–12 GB+ of RAM** and spike **CPU usage to 60%+**, causing severe CS2 FPS drops and browser freezes:

<p align="center">
  <img src="assets/leak-taskmanager.png" alt="FACEIT chat.worker.js consuming 10.1 GB RAM and 63.5% CPU in Task Manager" width="640" />
</p>

---

## Features & Modes

<p align="center">
  <img src="assets/popup-ui.png" alt="FACEIT Chat Leak Guard Popup UI" width="240" />
</p>

- **Leak Guard (Chat ON — Default)**:
  - Keeps **Friends, Invites, Lobby & Matchroom Chat** working 100% normally.
  - Tracks every `chat.worker.js` `MessagePort` and guarantees `port.close()` on tab unload/reload so zombie ports do not accumulate.
  - **15-Minute Background Auto-Recycle**: When FACEIT stays hidden in the background (e.g., while playing a CS2 match), closes the port so the browser destroys the leaking `SharedWorker` process and frees all RAM, then cleanly reloads when you switch back.
- **1-Click `Free RAM (Restart Chat Worker)`**:
  - Instantly closes all `chat.worker.js` ports across every open FACEIT tab so Chrome/Edge terminates the bloated SharedWorker immediately.
- **Hard Block (Chat OFF)**:
  - Blocks `chat.worker.js` completely via `declarativeNetRequest` + a silent `SharedWorker` stub (**0 MB RAM / 0% CPU**, no React crash loops).
- **100% Safe & Transparent**:
  - Pure browser extension (~150 lines of plain JS). Zero external network requests, zero telemetry, zero interaction with CS2 or FACEIT Anti-Cheat.

---

## Installation (Chrome / Edge / Brave)

1. Download the latest ZIP from [Releases](https://github.com/zloybik/FACEIT-Chat-Leak-Guard/releases) (or clone this repo) and unzip it.
2. Open your browser's extensions page:
   - **Edge**: `edge://extensions`
   - **Chrome**: `chrome://extensions`
   - **Brave**: `brave://extensions`
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted extension folder.
5. *(Recommended once)* Press **`Shift + Esc`** in your browser, end the old `Shared Worker: ...chat.worker.js` process, and reload your FACEIT tab (`Ctrl + Shift + R`).

---

## 日本語ガイド (Japanese)

### どんな問題？
FACEIT のブラウザ版では、チャット用の共有ワーカー（`https://www.faceit.com/workers/chat.worker.js`）が長時間起動し続けると **メモリ 10〜12 GB・CPU 60% 以上** を食い尽くし、CS2 の FPS 低下やブラウザのフリーズを引き起こすメモリリーク不具合が発生することがあります。

<p align="center">
  <img src="assets/leak-taskmanager.png" alt="タスクマネージャーで 10GB 以上消費している chat.worker.js" width="640" />
</p>

### 主な機能
- **Leak Guard (Chat ON・デフォルト)**: フレンド一覧・招待・チャットを正常に動かしたまま、タブ更新/終了時のポートリークを防止します。また、試合中などバックグラウンドで **15 分以上** 放置されると自動でポートを閉じてメモリを完全解放します。
- **ワンクリック `Free RAM`**: ポップアップのボタン 1 つで全 FACEIT タブのチャットワーカーを安全に再起動し、溜まったメモリを即座に解放します。
- **Hard Block (Chat OFF)**: Web チャットが不要な場合、`chat.worker.js` を完全に遮断します（メモリ使用量 0 MB）。

### 導入手順
1. [Releases](https://github.com/zloybik/FACEIT-Chat-Leak-Guard/releases) から最新の ZIP をダウンロードして解凍します。
2. ブラウザで `edge://extensions`（Chrome は `chrome://extensions`）を開きます。
3. **「デベロッパー モード」** をオンにします。
4. **「展開して読み込み / パッケージ化されていない拡張機能を読み込む」** から解凍したフォルダを選択します。
5. ブラウザで **`Shift + Esc`** を押して古い `共有ワーカー: ...chat.worker.js` を終了し、FACEIT タブを `Ctrl + Shift + R` で再読み込みして完了です。

---

## License

MIT
