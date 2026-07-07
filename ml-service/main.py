import os
import uvicorn
from fastapi import FastAPI
from pydantic import BaseModel
import re
from urllib.parse import urlparse

app = FastAPI(title="Phishing Detection ML Service")

class UrlRequest(BaseModel):
    url: str

def extract_features(url):
    """
    Extracts simple numerical features from a URL for the ML model.
    In a real scenario, this would be used by a pre-trained model.
    """
    parsed = urlparse(url)
    host = parsed.netloc
    path = parsed.path
    
    features = {
        "length": len(url),
        "num_dots": url.count('.'),
        "num_hyphens": url.count('-'),
        "num_at": url.count('@'),
        "num_question": url.count('?'),
        "num_equals": url.count('='),
        "num_slash": url.count('/'),
        "is_ip": 1 if re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", host) else 0,
        "num_subdomains": len(host.split('.')) - 2 if len(host.split('.')) > 2 else 0
    }
    return features

def mock_ml_predict(url):
    """
    Simulates a pre-trained ML model prediction.
    Logic: High length, many dots, and specific keywords increase the probability.
    """
    features = extract_features(url)
    score = 0
    
    # Simple weighted logic to simulate an ML model's decision boundary
    if features["length"] > 75: score += 20
    if features["num_dots"] > 3: score += 15
    if features["num_subdomains"] > 2: score += 15
    if features["is_ip"]: score += 30
    if features["num_at"] > 0: score += 25
    
    # Keyword patterns often picked up by ML
    suspicious_patterns = ['login', 'verify', 'secure', 'update', 'banking', 'account']
    for pattern in suspicious_patterns:
        if pattern in url.lower():
            score += 10
            
    # Normalize to 0-100
    ml_score = min(score, 100)
    
    # Determine label
    if ml_score > 70:
        label = "Phishing"
    elif ml_score > 40:
        label = "Suspicious"
    else:
        label = "Legitimate"
        
    return {
        "ml_score": ml_score,
        "ml_label": label,
        "features": features
    }

@app.post("/predict")
async def predict(request: UrlRequest):
    result = mock_ml_predict(request.url)
    return result

if __name__ == "__main__":
    # Bind to localhost by default so the ML service is not unintentionally
    # exposed on all network interfaces. Override with HOST/PORT (e.g. HOST=0.0.0.0
    # when running inside a container that needs external access).
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    uvicorn.run(app, host=host, port=port)
