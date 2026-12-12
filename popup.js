const btns = document.querySelectorAll(".mode-btn");
const noteEl = document.getElementById("noteText");
const resetBtn = document.getElementById("btnResetRam");

function render(mode) {
  btns.forEach((b) => {
    const m = b.dataset.mode;
    b.className = "mode-btn" + (m === mode ? ` active-${m}` : "");
  });
}

chrome.storage.local.get({ mode: "guard" }, (res) => {
  render(res.mode || "guard");
});

btns.forEach((b) => {
  b.addEventListener("click", async () => {
    const next = b.dataset.mode;
    await chrome.storage.local.set({ mode: next });
    await chrome.declarativeNetRequest.updateEnabledRulesets(
      next === "block"
        ? { enableRulesetIds: ["block_chat_worker"] }
        : { disableRulesetIds: ["block_chat_worker"] }
    );
    render(next);
    noteEl.textContent = "Mode saved! Reload FACEIT tabs (Ctrl+Shift+R).";
  });
});

resetBtn.addEventListener("click", async () => {
  resetBtn.disabled = true;
  resetBtn.textContent = "Freeing RAM...";
  const tabs = await chrome.tabs.query({ url: ["https://*.faceit.com/*"] });
  for (const t of tabs) {
    try {
      await chrome.tabs.sendMessage(t.id, { type: "FCWB_CLOSE_PORTS" });
    } catch (_) {}
  }
  // Wait briefly so Chromium destroys the unreferenced SharedWorker process, then reload active tab
  setTimeout(async () => {
    const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (active && active.url && active.url.includes("faceit.com")) {
      chrome.tabs.reload(active.id);
    }
    resetBtn.disabled = false;
    resetBtn.textContent = "Free RAM (Restart Chat Worker)";
    noteEl.textContent = "Closed all chat worker ports and reloaded!";
  }, 450);
});
