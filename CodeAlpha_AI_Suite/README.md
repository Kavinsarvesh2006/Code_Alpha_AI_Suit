# 🤖 CodeAlpha AI Suite

**The Complete AI Internship Project — 3 Tasks, 1 Unified Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-FF8C00?style=for-the-badge)](https://ultralytics.com)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python)](https://python.org)

---

## ✨ Live Demo

> **[→ View Demo](http://localhost:5173)** (run locally following setup below)

---

## 📋 Task Coverage

| # | Task | Status | Tech |
|---|------|--------|------|
| ✅ | **Task 1** — Language Translation Tool | Complete | MyMemory API, deep-translator, TTS |
| ✅ | **Task 2** — FAQ Chatbot | Complete | NLTK, TF-IDF, Cosine Similarity, Claude AI |
| ✅ | **Task 4** — Object Detection & Tracking | Complete | YOLOv8, OpenCV, ByteTrack, FastAPI |

---

## 🏗️ Architecture

```
CodeAlpha_AI_Suite/
├── frontend/               ← React + Vite UI
│   ├── src/
│   │   ├── App.jsx         ← Router / app shell
│   │   ├── index.css       ← Global design system
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   └── pages/
│   │       ├── Landing.jsx         ← Home / dashboard
│   │       ├── TranslatorPage.jsx  ← Task 1
│   │       ├── ChatbotPage.jsx     ← Task 2
│   │       └── ObjectDetectionPage.jsx  ← Task 4
│   └── package.json
│
├── backend/                ← FastAPI Python API
│   ├── main.py             ← All endpoints (translate, chat, detect)
│   └── requirements.txt
│
├── .github/workflows/
│   └── ci.yml              ← GitHub Actions CI
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CodeAlpha_AI_Suite.git
cd CodeAlpha_AI_Suite
```

### 2. Backend Setup (Python)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
# OR: venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
# → API running at http://localhost:8000
# → Docs at http://localhost:8000/docs
```

### 3. Frontend Setup (React)

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp ../.env.example .env

# Start dev server
npm run dev
# → App running at http://localhost:5173
```

---

## 🌐 Task 1: Language Translator

**Endpoint:** `POST /translate`

Features:
- 25+ languages including Hindi, Tamil, Telugu, Malayalam
- Auto language detection
- Copy to clipboard
- Text-to-Speech (browser native)
- Translation history

```json
// Request
{ "text": "Hello World", "source_lang": "auto", "target_lang": "hi" }

// Response
{ "translated_text": "नमस्ते दुनिया", "engine": "GoogleTranslator" }
```

---

## 🤖 Task 2: FAQ Chatbot

**Endpoint:** `POST /chat`

How it works:
1. User question is tokenized and stopwords removed
2. TF-IDF vectors computed for query + FAQ knowledge base
3. Cosine similarity finds best matching FAQ
4. Claude AI generates a contextual, natural response

```json
// Request
{ "message": "What is machine learning?", "top_k": 1 }

// Response
{
  "best_match": {
    "question": "What is machine learning?",
    "answer": "Machine learning is a subset of AI...",
    "similarity": 0.9243
  }
}
```

The FAQ knowledge base covers: Machine Learning, Deep Learning, NLP, Computer Vision, Python, YOLO, Neural Networks, Transformers, and CodeAlpha internship tasks.

---

## 🎯 Task 4: Object Detection & Tracking

**Endpoint:** `POST /detect` | `POST /detect/track`

Features:
- YOLOv8n model (80 COCO classes)
- Confidence threshold control (0.1 – 0.95)
- ByteTrack for persistent object IDs
- Image upload or webcam capture
- Bounding box coordinates in JSON

```json
// Response
{
  "detections": [
    { "label": "person", "confidence": 0.92, "bbox": [50, 30, 300, 450], "track_id": 1 },
    { "label": "laptop", "confidence": 0.87, "bbox": [320, 200, 550, 400], "track_id": 2 }
  ],
  "count": 2
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, CSS Custom Properties |
| **Backend** | FastAPI, Python 3.11, Uvicorn |
| **Translation** | deep-translator, MyMemory API |
| **NLP** | NLTK, scikit-learn, TF-IDF, Cosine Similarity |
| **AI Chat** | Anthropic Claude API (claude-sonnet) |
| **Vision** | YOLOv8 (Ultralytics), OpenCV, ByteTrack |
| **CI/CD** | GitHub Actions |

---

## 📡 API Reference

All endpoints documented at: `http://localhost:8000/docs` (FastAPI auto-generated Swagger UI)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info |
| GET | `/health` | Health check |
| POST | `/translate` | Translate text |
| POST | `/chat` | FAQ chatbot query |
| GET | `/faq/topics` | List all FAQ questions |
| POST | `/detect` | Object detection |
| POST | `/detect/track` | Detection + tracking |

---

## 🌱 Future Improvements

- [ ] Task 3: AI Music Generation with LSTM
- [ ] Real-time webcam object detection via WebSocket
- [ ] Multi-turn conversation memory for chatbot
- [ ] Deploy backend to Render / Railway
- [ ] Deploy frontend to Vercel

---

## 📄 License

MIT License — see [LICENSE](LICENSE) file.

---

Built with ❤️ for **CodeAlpha AI Internship 2025**  
*React + FastAPI + YOLOv8 + Claude AI · Made in India 🇮🇳*
