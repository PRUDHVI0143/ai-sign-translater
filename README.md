# GestureBridge — AI Sign Language Learning & Translator

**GestureBridge** is a real-time American Sign Language (ASL) **Translator, Interactive Learning Academy, and Multilingual Sign Bridge** powered by **FastAPI + OpenCV + MediaPipe** on the backend and **React + Tailwind CSS** (with optional **Electron** desktop shell) on the frontend.

---

## Key Features

### 1. Sign Translator
- **Real-Time ASL Recognition:** Detects **A–Z** fingerspelling, **numbers 1–10**, **everyday phrases** (`HI`, `HELLO`, `BYE`, `THANK YOU`, `PLEASE`, `SORRY`, `HOW ARE YOU?`, `FINE`, `HELP`, `YES`, `NO`, `I LOVE YOU`), and **two-handed signs** (`HELP`, `HOW_ARE_YOU`, `NICE_TO_MEET_YOU`).
- **Face-Anchor Awareness:** Uses lightweight OpenCV face detection (chin & forehead anchors) to distinguish location-based signs such as `THANK_YOU` vs. `HELLO` and `MOM` vs. `DAD`.
- **Sentence Builder & Auto-Complete:** Auto-commits steady signs, suggests word completions, supports **5-language translation & Text-to-Speech** (`English`, `Hindi`, `Spanish`, `French`, `Tamil`), and exports transcripts as `.txt`.
- **Custom Sign Trainer:** Record your own hand pose (averaged across 15 frames) and save or delete custom signs locally.

### 2. Learning Academy
- **13 Structured Lessons:**
  - Beginner Video Tutorial Guide
  - Full **A–Z** Alphabet (4 progressive parts)
  - Numbers **1–10**
  - Daily Greetings (`Hi`, `Hello`, `Bye`, `Good Morning`, `Nice to Meet You`)
  - Everyday Talk & Replies (`How Are You?`, `Fine`, `Yes`, `No`, `Thank You`, `Please`, `Sorry`, `Help`, `OK`, `I Love You`)
  - Family & People, Food & Drink, Emergency & Needs, Emotions & Feelings, and Questions (`Who`, `What`, `Where`)
- **Step-by-Step Hand Pose Reference Diagrams:** Custom anatomical SVG diagrams with 2-step visual sequences (`Step 1 → Step 2`), body/face anchors, and motion arrows.
- **Practice Modes & Gamification:** Guided Practice, Memory Quiz, and **Word Spelling Challenge**, with persistent **XP**, **Day-to-Day Daily Streak**, **Daily Goal (5/day)**, and **Prev / Next Lesson** navigation.

### 3. Sign Bridge (Two-Way Communication)
- **Multilingual Voice Output:** Translates recognized signs into **English, Hindi, Spanish, French, and Tamil** with native Web Speech TTS playback and phrase history.
- **Two-Way Speech-to-Sign Mode:** Speak with your microphone (or type a reply) to display matching ASL hand-pose diagrams word-by-word.

### 4. Privacy & UI Controls
- **Turn Off / Turn On Camera:** Immediately releases your physical webcam when toggled off.
- **Light & Dark Mode:** Friendly **Light Green + White + Light Orange** Light Mode and full **Dark Mode**.

---

## Project Structure

```text
GestureBridge/
├── backend/
│   ├── main.py              # FastAPI server, WebSocket stream, REST endpoints
│   ├── tracker.py           # MediaPipe HandLandmarker (2 hands) + CLAHE + Face anchor
│   ├── sign_recognizer.py   # 5-parameter ASL classifier, custom signs & learning scorer
│   ├── asl_data.py          # 58-sign ASL dictionary & 13-lesson curriculum
│   ├── camera.py            # Threaded webcam capture with SyntheticCamera fallback
│   └── tests/
│       └── test_sign_recognizer.py
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── utils/translations.js
│       └── components/
│           ├── Header.jsx
│           ├── VideoFeed.jsx
│           ├── SignTranslator.jsx
│           ├── SignAcademy.jsx
│           ├── SignBridge.jsx
│           ├── SignHandDiagram.jsx
│           └── HelpModal.jsx
├── desktop/
│   └── main.js              # Electron shell with auto-backend & tray menu
└── run_windows.ps1 / run_windows.bat
```

---

## Quick Start (Windows)

```powershell
# 1. Start the Python AI backend
cd GestureBridge
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser (or launch the Electron desktop shell with `cd desktop; npm start`).

### Run Unit Tests
```powershell
cd GestureBridge
python -m unittest backend/tests/test_sign_recognizer.py -v
```
