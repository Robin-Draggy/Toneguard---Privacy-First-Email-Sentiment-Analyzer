# 🛡️ ToneGuard - Privacy-First Email Sentiment Analyzer

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.15.0-orange)
![Status](https://img.shields.io/badge/status-Production_Ready-green)

**ToneGuard** is a client-side web application that analyzes email tone, sentiment, and toxicity - all without sending a single character to any server. Your privacy is non-negotiable.

🔗 **Live Demo**: [Add your deployed link here]  
📦 **Repository**: [Add your GitHub link here]

---

## 📋 Table of Contents
- [Why I Built This](#why-i-built-this)
- [Features](#features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Installation & Running](#installation--running)
- [Project Structure](#project-structure)
- [Usage Guide](#usage-guide)
- [Performance Considerations](#performance-considerations)
- [Future Improvements](#future-improvements)
- [License](#license)

---

## 🤔 Why I Built This

Every day, millions of people paste sensitive emails, legal documents, and personal messages into cloud-based AI tools to check their tone. **This is a privacy nightmare.**

**The Problem:**
- Your data becomes training material for AI models
- No control over where your text goes
- Potential data breaches expose sensitive communications

**The Solution: ToneGuard**
- 100% local processing - your text never leaves your browser
- Works offline after first load
- Enterprise-grade privacy by default

---

## ✨ Features

| Feature | Description | Status |
|---------|-------------|--------|
| **Sentiment Analysis** | Real-time positive/negative/neutral detection | ✅ Live |
| **Toxicity Detection** | Identifies harmful or aggressive language | ✅ Live |
| **Tone Assessment** | Professional vs. Casual tone scoring | ✅ Live |
| **Smart Suggestions** | Actionable rewrite recommendations | ✅ Live |
| **Privacy First** | Zero data sent to external servers | ✅ Live |
| **Offline Capable** | Works without internet after first load | ✅ Live |
| **PDF Report** | Download analysis reports | ✅ Live |
| **PWA Support** | Install as native app | 🚧 Planned |

---

## 🔬 How It Works

### Architecture Overview
┌─────────────────────────────────────────────────────┐
│ Your Browser │
│ ┌──────────────┐ ┌──────────────────────────┐ │
│ │ Text Input │───▶│ TensorFlow.js Runtime │ │
│ └──────────────┘ └────────────┬─────────────┘ │
│ │ │
│ ┌───────────────▼──────────────┐ │
│ │ Toxicity Model (7.8MB) │ │
│ │ - Loaded once, cached │ │
│ │ - Runs entirely locally │ │
│ └───────────────┬──────────────┘ │
│ │ │
│ ┌──────────────────────────┼─────────────┐ │
│ │ │ │ │
│ ┌────▼────┐ ┌───────▼──────┐ │ │
│ │Sentiment│ │ Tone │ │ │
│ │Analyzer │ │ Detector │ │ │
│ │(Rules) │ │ (Rules) │ │ │
│ └────┬────┘ └───────┬──────┘ │ │
│ │ │ │ │
│ └──────────┬───────────────┘ │ │
│ │ │ │
│ ┌─────▼─────┐ │ │
│ │ UI │ │ │
│ │ Updates │ │ │
│ └───────────┘ │ │
└─────────────────────────────────────────────────────┘


### Technical Deep Dive

#### 1. **Toxicity Detection** (TensorFlow.js)
- Uses the `@tensorflow-models/toxicity` pre-trained model
- Model size: ~7.8 MB (split into 7 shards)
- First load: 5-15 seconds (depending on connection)
- Cached subsequent loads: <1 second
- Confidence threshold: 0.7 (configurable)

#### 2. **Sentiment Analysis** (Rule-Based)
- Custom implementation for speed and privacy
- Dictionary of 20+ positive/negative words
- Handles intensity modifiers (exclamations, CAPS)
- Processing time: <10ms for 500 words

#### 3. **Tone Detection** (Hybrid)
- Professional vocabulary detection
- Casual language pattern matching
- Combines with sentiment context

---

## 🛠️ Technology Stack

### Frontend
- HTML5, CSS3, Vanilla JavaScript (ES6+)
- TensorFlow.js 4.15.0
- Toxicity Model 1.2.2
- CSS Grid, Flexbox, CSS Animations

### Why No Framework?
- **Performance**: Minimal overhead for ML workloads
- **Bundle size**: No React/Vue bloat (under 50KB of JS)
- **Simplicity**: Easy to audit for privacy concerns

---

## 🚀 Installation & Running

### Prerequisites
- Modern browser (Chrome 90+, Firefox 88+, Safari 15+)
- Local web server (due to TensorFlow.js CORS requirements)

### Quick Start (3 Methods)

#### Method 1: Python HTTP Server (Easiest)
```bash
# Clone the repository
git clone https://github.com/yourusername/toneguard.git
cd toneguard

# Start Python server (Python 3)
python -m http.server 8000

# Open browser to http://localhost:8000