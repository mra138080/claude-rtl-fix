const enabledEl = document.getElementById('enabled');
const applyToCodeEl = document.getElementById('applyToCode');

// بارگذاری تنظیمات
chrome.storage.sync.get(['enabled', 'applyToCode'], (data) => {
  enabledEl.checked = data.enabled !== false; // پیش‌فرض true
  applyToCodeEl.checked = data.applyToCode === true; // پیش‌فرض false
});

enabledEl.addEventListener('change', () => {
  chrome.storage.sync.set({ enabled: enabledEl.checked });
});

applyToCodeEl.addEventListener('change', () => {
  chrome.storage.sync.set({ applyToCode: applyToCodeEl.checked });
});
