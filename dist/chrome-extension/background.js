const STORAGE_KEY = 'm84OpenTabs';

async function getOpenTabs() {
  try {
    const res = await chrome.storage.session.get(STORAGE_KEY);
    return new Set(Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : []);
  } catch (_) {
    return new Set();
  }
}

async function setTabOpen(tabId, open) {
  if (!tabId) return;
  const set = await getOpenTabs();
  if (open) set.add(tabId);
  else set.delete(tabId);
  try {
    await chrome.storage.session.set({ [STORAGE_KEY]: [...set] });
  } catch (_) {}
}

async function injectApexOnTab(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['m84-patch-content.js']
    });
  } catch (_) {}
}

async function toggleApexOnTab(tab) {
  if (!tab?.id || !tab.url || /^(chrome|edge|about|chrome-extension):/i.test(tab.url)) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'APEXUI_TOGGLE' });
    if (typeof res?.open === 'boolean') await setTabOpen(tab.id, res.open);
  } catch (_) {
    await setTabOpen(tab.id, true);
    await injectApexOnTab(tab.id);
  }
}

chrome.action.onClicked.addListener(tab => {
  toggleApexOnTab(tab);
});

chrome.commands.onCommand.addListener(async command => {
  if (command !== 'toggle-apexui') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  toggleApexOnTab(tab);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'APEXUI_STATE' && sender.tab?.id) {
    setTabOpen(sender.tab.id, !!msg.open);
    return;
  }
  if (msg?.type === 'APEXUI_CAPTURE_TAB' && sender.tab?.windowId) {
    chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: 'png' })
      .then(dataUrl => sendResponse({ dataUrl: dataUrl || '' }))
      .catch(() => sendResponse({ dataUrl: '' }));
    return true;
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return;
  const openTabs = await getOpenTabs();
  if (openTabs.has(tabId)) {
    await injectApexOnTab(tabId);
  }
});

chrome.tabs.onRemoved.addListener(tabId => {
  setTabOpen(tabId, false);
});
