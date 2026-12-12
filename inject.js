// FACEIT Chat Worker Leak Guard v1.3.1 (MAIN world, document_start)
// Keeps Friends & Chat 100% working (native SharedWorker) while preventing 12GB leaks:
//   - Closes MessagePorts cleanly on pagehide/beforeunload (stops zombie port accumulation).
//   - Auto-recycles: if the tab stays hidden in background for >15 min (e.g. during a match),
//     closes the port so Edge destroys the leaking SharedWorker and frees 100% RAM,
//     then reloads cleanly when you return to the tab.
//   - Supports 1-click "Free RAM (Restart Chat Worker)" from the popup.
(function () {
  "use strict";

  let mode = "guard";
  try {
    mode = localStorage.getItem("fcwb_mode") || "guard";
  } catch (_) {}
  if (mode === "off") return;

  const TARGET_RE = /\/workers\/chat\.worker\.js/i;
  const activePorts = new Set();
  let hiddenTimer = null;
  let recycledWhileHidden = false;

  function makeDummyPort() {
    const noop = function () {};
    return {
      start: noop,
      close: noop,
      postMessage: noop,
      addEventListener: noop,
      removeEventListener: noop,
      dispatchEvent: function () { return false; },
      onmessage: null,
      onmessageerror: null
    };
  }

  function makeDummySharedWorker() {
    const noop = function () {};
    return {
      port: makeDummyPort(),
      addEventListener: noop,
      removeEventListener: noop,
      dispatchEvent: function () { return false; },
      onerror: null
    };
  }

  function closeAllPorts() {
    activePorts.forEach((p) => {
      try { p.close(); } catch (_) {}
    });
    activePorts.clear();
  }

  window.addEventListener("pagehide", closeAllPorts);
  window.addEventListener("beforeunload", closeAllPorts);
  window.addEventListener("message", (ev) => {
    if (ev.source === window && ev.data && ev.data.type === "FCWB_CLOSE_PORTS") {
      closeAllPorts();
    }
  });

  // Auto-recycle leaking SharedWorker after 15 min in background (e.g., while playing CS2)
  if (mode === "guard") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!hiddenTimer) {
          hiddenTimer = setTimeout(() => {
            hiddenTimer = null;
            if (document.hidden && activePorts.size > 0) {
              console.info("[FCWB] Tab hidden >15m -> closing chat.worker.js port to free RAM");
              closeAllPorts();
              recycledWhileHidden = true;
            }
          }, 15 * 60 * 1000);
        }
      } else {
        if (hiddenTimer) {
          clearTimeout(hiddenTimer);
          hiddenTimer = null;
        }
        if (recycledWhileHidden) {
          recycledWhileHidden = false;
          window.location.reload();
        }
      }
    });
  }

  const OrigSharedWorker = window.SharedWorker;
  if (typeof OrigSharedWorker === "function") {
    window.SharedWorker = new Proxy(OrigSharedWorker, {
      construct(target, args, newTarget) {
        const url = args && args[0] != null ? String(args[0]) : "";
        if (!TARGET_RE.test(url)) {
          return Reflect.construct(target, args, newTarget);
        }

        if (mode === "block") {
          console.info("[FCWB] Hard-blocked chat.worker.js:", url);
          return makeDummySharedWorker();
        }

        const sw = Reflect.construct(target, args, newTarget);
        if (sw && sw.port) {
          activePorts.add(sw.port);
          console.info("[FCWB] Guarding native chat.worker.js port (auto-cleanup + 15m idle recycle active)");
        }
        return sw;
      }
    });
  }
})();
