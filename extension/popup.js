const tips = {
  Safe: 'Looks fine, but always double-check the domain before entering passwords.',
  Suspicious: 'Treat this site carefully. Do not enter OTP, PIN, or passwords unless you are 100% sure.',
  Dangerous: 'This site matches common phishing patterns. Close it and report to your admin/college.'
};

async function load() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const key = 'tab-' + tab.id;
  const stored = await chrome.storage.local.get(key);
  const data = stored[key];

  const statusEl = document.getElementById('status');
  const detailsEl = document.getElementById('details');

  if (!data) {
    statusEl.textContent = 'No scan data yet. Reload the page or open a new site.';
    return;
  }

  statusEl.style.display = 'none';
  detailsEl.style.display = 'block';

  document.getElementById('url').textContent = data.url;

  const riskEl = document.getElementById('risk');
  riskEl.textContent = `${data.label} (${data.score})`;
  riskEl.className = data.label.toLowerCase();

  const reasonsEl = document.getElementById('reasons');
  reasonsEl.innerHTML = '';
  if (data.reasons && data.reasons.length) {
    data.reasons.forEach(r => {
      const li = document.createElement('li');
      li.textContent = r;
      reasonsEl.appendChild(li);
    });
  } else {
    const li = document.createElement('li');
    li.textContent = 'No specific reasons detected.';
    reasonsEl.appendChild(li);
  }

  document.getElementById('tip').textContent = tips[data.label] || '';
}

document.addEventListener('DOMContentLoaded', load);
