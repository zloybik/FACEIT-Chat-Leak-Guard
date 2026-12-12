// Ensures declarativeNetRequest ruleset always matches stored mode (fixes stuck rule after upgrade)
async function syncDnrRuleset() {
  const res = await chrome.storage.local.get({ mode: "guard" });
  const mode = res.mode || "guard";
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    mode === "block"
      ? { enableRulesetIds: ["block_chat_worker"] }
      : { disableRulesetIds: ["block_chat_worker"] }
  );
}

chrome.runtime.onInstalled.addListener(syncDnrRuleset);
chrome.runtime.onStartup.addListener(syncDnrRuleset);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.mode) syncDnrRuleset();
});
