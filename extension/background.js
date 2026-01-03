chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return;
  // Don't analyze internal chrome pages or our own dashboard
  if (tab.url.startsWith('chrome://') || tab.url.includes('localhost:4000')) return;
  
  checkUrl(tabId, tab.url);
});

async function checkUrl(tabId, url) {
  try {
    const res = await fetch('http://localhost:4000/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, userId: 'student-lab-1' })
    });
    const data = await res.json();

    // Store result per tab
    await chrome.storage.local.set({ ['tab-' + tabId]: { url, ...data } });

    // AUTOMATIC NOTIFICATIONS
    if (data.label === 'Dangerous') {
      // 1. Show a high-priority notification
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon.png', // Note: You can add an icon.png to the folder
        title: '🚨 DANGEROUS SITE BLOCKED',
        message: `Phishing Shield blocked a dangerous site: ${new URL(url).hostname}`,
        priority: 2
      });

      // 2. Redirect to warning page
      chrome.tabs.update(tabId, {
        url: chrome.runtime.getURL('warning.html') + '?url=' + encodeURIComponent(url)
      });
    } 
    else if (data.label === 'Suspicious') {
      // Show a warning notification for suspicious sites
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon.png',
        title: '⚠️ SUSPICIOUS SITE DETECTED',
        message: 'This site looks suspicious. Be careful before entering any data.',
        priority: 1
      });
    }
  } catch (e) {
    console.error('Error analyzing URL', e);
  }
}
