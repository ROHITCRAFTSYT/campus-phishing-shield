# Campus Phishing Shield (AI-Powered Hybrid Edition)

A sophisticated, multi-layered phishing detection system for campus networks. This version features a **Hybrid Defense Architecture** that combines traditional rule-based heuristics with a Python-based Machine Learning service.

## 🚀 The Hybrid Advantage

Most phishing detectors rely on either static rules (fast but easily bypassed) or ML models (predictive but can have false positives). **Campus Phishing Shield** fuses both:

1.  **Rule-Based Layer (Node.js)**: Instant detection of known patterns (Non-HTTPS, suspicious TLDs, brand mismatches).
2.  **AI/ML Layer (Python FastAPI)**: Predictive analysis of URL structure, entropy, and feature patterns using a simulated Random Forest approach.
3.  **Fusion Logic**: A weighted scoring system (40% Rules + 60% ML) that provides a more robust "Hybrid Risk Score."

## 🏗️ Project Structure

```
campus-phishing-shield/
├── ml-service/             # AI/ML Layer (Python)
│   ├── main.py            # FastAPI service with ML logic
│   └── requirements.txt   # Python dependencies
│
├── server/                 # Backend & Orchestration (Node.js)
│   ├── index.js           # Hybrid scoring engine & API
│   ├── dashboard.html     # Admin monitoring dashboard
│   └── package.json       # Node.js dependencies
│
└── extension/             # Real-time Protection (Chrome)
    ├── manifest.json      # Extension config
    ├── background.js      # URL monitor
    ├── popup.html         # User interface
    └── warning.html       # Blocking page
```

## 🛠️ Setup & Installation

### 1. Start the AI/ML Service (Python)
Open a terminal:
```bash
cd campus-phishing-shield/ml-service
pip install -r requirements.txt
python main.py
```
*Service runs on http://localhost:5000*

### 2. Start the Backend Server (Node.js)
Open a second terminal:
```bash
cd campus-phishing-shield/server
npm install
node index.js
```
*Server runs on http://localhost:4000*

### 3. Load the Chrome Extension
1.  Go to `chrome://extensions` in Chrome.
2.  Enable **Developer mode**.
3.  Click **Load unpacked** and select the `extension/` folder.

## 📊 Admin Dashboard
Access the live dashboard at `http://localhost:4000`. 
The updated dashboard now shows:
- **Hybrid Score**: The final fused risk assessment.
- **R/M Breakdown**: Individual scores from the **R**ule engine and **M**L model.

## 🎤 Hackathon Pitch Points
- **"Defense in Depth"**: Explain how the hybrid approach catches both "obvious" phishing (rules) and "zero-day" phishing (ML).
- **"Campus Analytics"**: Highlight the centralized dashboard as a tool for campus IT to spot trends and targeted attacks.
- **"Privacy First"**: All analysis is performed locally or within the campus network.
- **"Scalable Architecture"**: The decoupled Python ML service allows for easy model upgrades without touching the core extension logic.

## 🧪 Testing the AI
Try these URLs to see the hybrid engine in action:
- **Safe**: `https://google.com` (Low R, Low M)
- **Suspicious**: `http://secure-login-student.tk` (High R, Medium M)
- **Dangerous**: `http://192.168.1.1/verify-upi-payment-login` (High R, High M)
