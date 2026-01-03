const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory store of events
const events = [];

// 1. Rule-based scoring (The "Heuristic" Layer)
function analyzeUrlRules(url) {
  const reasons = [];
  let score = 0;

  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const full = url.toLowerCase();

    if (u.protocol !== 'https:') {
      score += 40;
      reasons.push('Connection is not HTTPS');
    }
    if (host.length > 25) {
      score += 15;
      reasons.push('Suspiciously long domain name');
    }
    if (host.split('.').length > 3) {
      score += 10;
      reasons.push('Too many subdomains');
    }
    const ipPattern = /(\d{1,3}\.){3}\d{1,3}/;
    if (ipPattern.test(host)) {
      score += 25;
      reasons.push('Domain looks like an IP address');
    }
    const suspiciousTlds = ['.tk', '.ml', '.ga', '.cf', '.gq'];
    if (suspiciousTlds.some(tld => host.endsWith(tld))) {
      score += 20;
      reasons.push('Suspicious top-level domain');
    }
    const brands = ['hdfc', 'sbi', 'gpay', 'upi', 'bank', 'login', 'paytm', 'netbanking'];
    const hasBrand = brands.some(b => full.includes(b));
    const brandInHost = brands.some(b => host.includes(b));
    if (hasBrand && !brandInHost) {
      score += 35;
      reasons.push('Brand keyword appears in URL but not in domain');
    }
    const pathStr = u.pathname + u.search;
    const specialCount = (pathStr.match(/[@%$!]/g) || []).length;
    if (specialCount > 3) {
      score += 10;
      reasons.push('Suspicious special character usage in URL path');
    }
    if (pathStr.length > 60) {
      score += 10;
      reasons.push('Very long URL path');
    }
  } catch (e) {
    score = 100;
    reasons.push('Invalid or malformed URL');
  }

  return { ruleScore: Math.min(score, 100), ruleReasons: reasons };
}

// 2. ML-based scoring (The "AI" Layer)
async function analyzeUrlML(url) {
  try {
    // Calling the Python FastAPI service
    const response = await axios.post('http://localhost:5000/predict', { url });
    return {
      mlScore: response.data.ml_score,
      mlLabel: response.data.ml_label,
      mlFeatures: response.data.features
    };
  } catch (error) {
    console.error('ML Service Error:', error.message);
    return { mlScore: 0, mlLabel: 'Error', mlFeatures: {} };
  }
}

// API: analyze a URL (Hybrid Approach)
app.post('/analyze', async (req, res) => {
  const { url, userId = 'student-1' } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });

  // Get scores from both layers
  const ruleResult = analyzeUrlRules(url);
  const mlResult = await analyzeUrlML(url);

  // Hybrid Fusion Logic: 40% Rules + 60% ML
  const hybridScore = Math.round((ruleResult.ruleScore * 0.4) + (mlResult.mlScore * 0.6));
  
  let label;
  if (hybridScore < 30) label = 'Safe';
  else if (hybridScore < 60) label = 'Suspicious';
  else label = 'Dangerous';

  const result = {
    label,
    score: hybridScore,
    reasons: ruleResult.ruleReasons,
    details: {
      ruleScore: ruleResult.ruleScore,
      mlScore: mlResult.mlScore,
      mlLabel: mlResult.mlLabel
    }
  };

  const event = {
    id: events.length + 1,
    url,
    userId,
    ...result,
    timestamp: new Date().toISOString()
  };
  events.push(event);

  res.json(result);
});

app.get('/events', (req, res) => {
  res.json(events.slice(-100).reverse());
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Node Server listening on http://localhost:${PORT}`);
});
