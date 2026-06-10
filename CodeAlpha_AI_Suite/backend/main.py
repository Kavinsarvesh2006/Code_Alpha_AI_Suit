"""
CodeAlpha AI Suite — FastAPI Backend
Handles: Translation (Task 1), FAQ Chatbot (Task 2), Object Detection (Task 4)
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import uvicorn
import os
import io
import json
import math
from typing import Optional

app = FastAPI(
    title="CodeAlpha AI Suite API",
    description="Backend for Language Translator, FAQ Chatbot, and Object Detection",
    version="1.0.0"
)

# CORS — allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────
# TASK 1: Language Translation
# ─────────────────────────────────────────────────────────────

class TranslateRequest(BaseModel):
    text: str
    source_lang: str = "auto"
    target_lang: str = "es"

@app.post("/translate")
async def translate(req: TranslateRequest):
    """
    Translate text using deep-translator (LibreTranslate-compatible).
    Falls back to MyMemory API if deep-translator unavailable.
    """
    try:
        from deep_translator import GoogleTranslator
        src = "auto" if req.source_lang == "auto" else req.source_lang
        translator = GoogleTranslator(source=src, target=req.target_lang)
        result = translator.translate(req.text)
        return {"translated_text": result, "source": req.source_lang, "target": req.target_lang, "engine": "GoogleTranslator"}
    except ImportError:
        # Fallback: call MyMemory API
        import httpx
        src = "en" if req.source_lang == "auto" else req.source_lang
        url = f"https://api.mymemory.translated.net/get?q={req.text}&langpair={src}|{req.target_lang}"
        async with httpx.AsyncClient() as client:
            resp = await client.get(url)
            data = resp.json()
        if data["responseStatus"] == 200:
            return {
                "translated_text": data["responseData"]["translatedText"],
                "source": req.source_lang,
                "target": req.target_lang,
                "engine": "MyMemory"
            }
        raise HTTPException(status_code=500, detail="Translation failed")


# ─────────────────────────────────────────────────────────────
# TASK 2: FAQ Chatbot — NLP with cosine similarity
# ─────────────────────────────────────────────────────────────

# Knowledge base of FAQs
FAQ_DATA = [
    {
        "question": "What is machine learning?",
        "answer": "Machine learning is a subset of AI where systems learn from data to improve their performance without being explicitly programmed. It uses algorithms to analyze patterns and make decisions."
    },
    {
        "question": "What is deep learning?",
        "answer": "Deep learning is a subset of machine learning that uses artificial neural networks with many layers (deep networks). It excels at tasks like image recognition, NLP, and speech synthesis."
    },
    {
        "question": "What is NLP?",
        "answer": "Natural Language Processing (NLP) is a branch of AI that enables computers to understand, interpret, and generate human language. Applications include chatbots, translation, sentiment analysis, and text summarization."
    },
    {
        "question": "What is a neural network?",
        "answer": "A neural network is a computational model inspired by the human brain. It consists of layers of interconnected nodes (neurons) that process data, enabling the model to learn complex patterns."
    },
    {
        "question": "What is computer vision?",
        "answer": "Computer vision is a field of AI that enables machines to interpret and understand visual information from images and videos. Applications include object detection, facial recognition, and medical imaging."
    },
    {
        "question": "What is YOLO?",
        "answer": "YOLO (You Only Look Once) is a real-time object detection algorithm. It divides the image into a grid and predicts bounding boxes and class probabilities simultaneously, making it extremely fast."
    },
    {
        "question": "What is Python used for in AI?",
        "answer": "Python is the dominant language in AI/ML due to its simplicity and rich ecosystem: NumPy, Pandas for data, scikit-learn for ML, TensorFlow/PyTorch for deep learning, NLTK/spaCy for NLP, and OpenCV for vision."
    },
    {
        "question": "What is cosine similarity?",
        "answer": "Cosine similarity measures the angle between two vectors in high-dimensional space. In NLP, it's used to compare document similarity by measuring how closely aligned their TF-IDF or embedding vectors are."
    },
    {
        "question": "What is TF-IDF?",
        "answer": "TF-IDF (Term Frequency-Inverse Document Frequency) is a statistical measure used in NLP to evaluate how important a word is in a document relative to a collection of documents. It's widely used in information retrieval."
    },
    {
        "question": "What is an LSTM?",
        "answer": "Long Short-Term Memory (LSTM) is a type of recurrent neural network (RNN) designed to learn long-term dependencies. It uses gates (input, forget, output) to control information flow, ideal for sequences like text and music."
    },
    {
        "question": "What is the CodeAlpha AI internship?",
        "answer": "The CodeAlpha AI internship provides hands-on experience in AI model development, ML workflows, and real-time data processing. Interns complete 2-3 of 4 tasks: Language Translation, FAQ Chatbot, Music Generation, and Object Detection."
    },
    {
        "question": "What tasks are in the CodeAlpha internship?",
        "answer": "The 4 tasks are: Task 1 (Language Translation Tool), Task 2 (FAQ Chatbot with NLP), Task 3 (AI Music Generation with LSTM), and Task 4 (Object Detection with YOLO). You must complete at least 2-3 tasks."
    },
    {
        "question": "What is FastAPI?",
        "answer": "FastAPI is a modern, high-performance Python web framework for building APIs. It's based on Python type hints, supports async operations, auto-generates OpenAPI docs, and is widely used for ML model serving."
    },
    {
        "question": "What is a transformer model?",
        "answer": "Transformers are deep learning architectures that use self-attention mechanisms to process sequential data. They power models like BERT, GPT, and ChatGPT and have revolutionized NLP and computer vision."
    },
    {
        "question": "What is transfer learning?",
        "answer": "Transfer learning is a technique where a model pre-trained on a large dataset is fine-tuned on a smaller task-specific dataset. It dramatically reduces training time and data requirements."
    },
]

def cosine_similarity_manual(vec1: list, vec2: list) -> float:
    """Manual cosine similarity without sklearn dependency."""
    dot = sum(a * b for a, b in zip(vec1, vec2))
    norm1 = math.sqrt(sum(a ** 2 for a in vec1))
    norm2 = math.sqrt(sum(b ** 2 for b in vec2))
    if norm1 == 0 or norm2 == 0:
        return 0.0
    return dot / (norm1 * norm2)

def simple_tfidf_vectorize(texts: list) -> list:
    """Simple TF-IDF vectorizer without sklearn."""
    import re
    from math import log

    STOPWORDS = {'a','an','the','is','it','in','on','at','to','for','of','and','or','be','this','that','are','was','were','has','have','had','do','does','did'}
    
    def tokenize(text):
        return [w.lower() for w in re.findall(r'\b\w+\b', text) if w.lower() not in STOPWORDS and len(w) > 1]
    
    tokenized = [tokenize(t) for t in texts]
    
    # Build vocabulary
    vocab = sorted(set(w for doc in tokenized for w in doc))
    vocab_idx = {w: i for i, w in enumerate(vocab)}
    
    # TF-IDF
    N = len(texts)
    df = {}
    for doc in tokenized:
        for w in set(doc):
            df[w] = df.get(w, 0) + 1
    
    vectors = []
    for doc in tokenized:
        vec = [0.0] * len(vocab)
        tf_counts = {}
        for w in doc:
            tf_counts[w] = tf_counts.get(w, 0) + 1
        for w, cnt in tf_counts.items():
            if w in vocab_idx:
                tf = cnt / len(doc) if doc else 0
                idf = log((N + 1) / (df.get(w, 0) + 1)) + 1
                vec[vocab_idx[w]] = tf * idf
        vectors.append(vec)
    
    return vectors

class ChatRequest(BaseModel):
    message: str
    top_k: int = 1

@app.post("/chat")
async def chat(req: ChatRequest):
    """
    Match user question to FAQ using TF-IDF + cosine similarity.
    """
    questions = [faq["question"] for faq in FAQ_DATA]
    all_texts = questions + [req.message]
    
    vectors = simple_tfidf_vectorize(all_texts)
    
    query_vec = vectors[-1]
    faq_vecs = vectors[:-1]
    
    similarities = [cosine_similarity_manual(query_vec, fv) for fv in faq_vecs]
    
    top_idx = sorted(range(len(similarities)), key=lambda i: similarities[i], reverse=True)[:req.top_k]
    
    results = []
    for idx in top_idx:
        results.append({
            "question": FAQ_DATA[idx]["question"],
            "answer": FAQ_DATA[idx]["answer"],
            "similarity": round(similarities[idx], 4)
        })
    
    return {
        "query": req.message,
        "best_match": results[0] if results else None,
        "all_matches": results
    }

@app.get("/faq/topics")
async def get_faq_topics():
    """Return all FAQ questions."""
    return {"topics": [faq["question"] for faq in FAQ_DATA], "count": len(FAQ_DATA)}


# ─────────────────────────────────────────────────────────────
# TASK 4: Object Detection with YOLOv8
# ─────────────────────────────────────────────────────────────

# Global model cache
_yolo_model = None

def get_yolo_model():
    global _yolo_model
    if _yolo_model is None:
        try:
            from ultralytics import YOLO
            _yolo_model = YOLO("yolov8n.pt")  # nano model, auto-downloads
            print("✅ YOLOv8 model loaded")
        except ImportError:
            raise HTTPException(status_code=503, detail="ultralytics not installed. Run: pip install ultralytics")
    return _yolo_model

@app.post("/detect")
async def detect_objects(
    file: UploadFile = File(...),
    confidence: float = Form(0.5)
):
    """
    Detect objects in an uploaded image using YOLOv8.
    """
    import numpy as np

    # Read image
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    
    try:
        import cv2
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image")
        
        h, w = img.shape[:2]
        model = get_yolo_model()
        results = model(img, conf=confidence, verbose=False)
        
        detections = []
        for result in results:
            for box in result.boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls = int(box.cls[0])
                label = model.names[cls]
                detections.append({
                    "label": label,
                    "confidence": round(conf, 4),
                    "bbox": [round(x1), round(y1), round(x2), round(y2)],
                    "track_id": None
                })
        
        return {
            "detections": detections,
            "count": len(detections),
            "image_width": w,
            "image_height": h,
            "confidence_threshold": confidence
        }
    
    except ImportError:
        raise HTTPException(status_code=503, detail="cv2/ultralytics not installed")


@app.post("/detect/track")
async def detect_and_track(
    file: UploadFile = File(...),
    confidence: float = Form(0.5)
):
    """
    Detect and track objects using YOLOv8 + ByteTrack.
    Returns bounding boxes with persistent tracking IDs.
    """
    import numpy as np
    import cv2
    
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image")
    
    model = get_yolo_model()
    results = model.track(img, conf=confidence, persist=True, verbose=False)
    
    detections = []
    for result in results:
        for box in result.boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            conf = float(box.conf[0])
            cls = int(box.cls[0])
            label = model.names[cls]
            track_id = int(box.id[0]) if box.id is not None else None
            detections.append({
                "label": label,
                "confidence": round(conf, 4),
                "bbox": [round(x1), round(y1), round(x2), round(y2)],
                "track_id": track_id
            })
    
    return {
        "detections": detections,
        "count": len(detections),
        "tracking_enabled": True
    }


# ─────────────────────────────────────────────────────────────
# Health check
# ─────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "name": "CodeAlpha AI Suite API",
        "version": "1.0.0",
        "endpoints": {
            "translate": "POST /translate",
            "chat": "POST /chat",
            "faq_topics": "GET /faq/topics",
            "detect": "POST /detect",
            "detect_track": "POST /detect/track",
            "docs": "GET /docs"
        }
    }

@app.get("/health")
async def health():
    return {"status": "ok", "message": "CodeAlpha AI Suite is running"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
