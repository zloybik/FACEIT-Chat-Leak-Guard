// Syncs mode into page localStorage and relays 1-click Reset RAM commands to MAIN world
chrome.storage.local.get({ mode: "guard" }, (res) => {
  try {
    localStorage.setItem("fcwb_mode", res.mode || "guard");
  } catch (_) {}
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.mode) {
    try {
      localStorage.setItem("fcwb_mode", changes.mode.newValue || "guard");
    } catch (_) {}
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "FCWB_CLOSE_PORTS") {
    window.postMessage({ type: "FCWB_CLOSE_PORTS" }, "*");
    sendResponse({ ok: true });
  }
});
