<p align="center">
  <img src="frontend/public/signlingo-logo-light.png" alt="SignLingo Logo" width="260" />
</p>

<h1 align="center">SignLingo — AI Sign Language Learning & Real-Time Translator</h1>

<p align="center">
  Real-time American Sign Language (ASL) <strong>Translator</strong>, interactive <strong>Learning Academy</strong>, and multilingual <strong>Sign Bridge</strong> — running directly in your browser with MediaPipe AI or locally with FastAPI + OpenCV.
</p>

<p align="center">
  <a href="https://prudhvi0143.github.io/ai-sign-translater/">
    <strong>Live Website: https://prudhvi0143.github.io/ai-sign-translater/</strong>
  </a>
</p>

---

## Website Preview

### Desktop (Light & Dark Themes)
| Light Mode | Dark Mode |
| :---: | :---: |
| ![SignLingo Desktop Light](docs/screenshots/desktop-light.png) | ![SignLingo Desktop Dark](docs/screenshots/desktop-dark.png) |

### Mobile Experience (`390px` with Bottom Navigation)
| Translate | Learning Academy |
| :---: | :---: |
| ![SignLingo Mobile Translate](docs/screenshots/mobile-translate.png) | ![SignLingo Mobile Learning Academy](docs/screenshots/mobile-learn.png) |

---

## Key Features

### 1. Sign Translator
- **Standalone Browser AI + Local Backend:** Runs directly on GitHub Pages using MediaPipe HandLandmarker in the browser, or connects to the FastAPI + OpenCV backend locally.
- **Real-Time ASL Recognition:** Detects **A–Z** fingerspelling, **numbers 1–10**, **everyday phrases** (`HI`, `HELLO`, `BYE`, `THANK YOU`, `PLEASE`, `SORRY`, `HOW ARE YOU?`, `FINE`, `HELP`, `YES`, `NO`, `I LOVE YOU`), and motion signs (`J`, `Z`, `YES`) with 7-frame temporal consensus smoothing.
- **Steady Hold-to-Commit (2.0s–3.0s):** Configurable hold timer (default `2.5s`) with a live `"Hold steady"` progress bar and `250ms` anti-flicker grace period so accidental hand movements aren't committed.
- **Translation Output & Voice:** **Read aloud** (Web Speech TTS in **English, Hindi, Spanish, French, and Tamil**), **Copy**, smart word auto-complete suggestions, `.txt` transcript export, custom sign trainer, and an optional collapsible **Diagnostics** panel (FPS & Confidence).

### 2. Learning Academy
- **Swipeable & Keyboard-Accessible A–Z Picker:** Quickly jump to any letter `A–Z` with touch swipe or arrow keys (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **13 Structured Lessons:** Beginner Video Tutorial Guide, A–Z Alphabet (4 progressive parts), Numbers 1–10, Daily Greetings, Everyday Talk & Replies, Family & People, Food & Drink, Emergency & Needs, Emotions & Feelings, and Questions.
- **Verified ASL Hand Reference Diagrams:** Step-by-step anatomical SVG diagrams (`Step 1 -> Step 2`), posture tips, and `"Start practice"` CTA right beside the live practice camera.
- **Practice Modes & Gamification:** Guided Practice, Memory Quiz, and Word Spelling Challenge with persistent **XP**, **Daily Streak**, and **Daily Goal (5/day)**.

### 3. Sign Bridge (Two-Way Communication)
- **Multilingual Voice Output:** Translates recognized signs into **English, Hindi, Spanish, French, and Tamil** with native TTS playback and phrase history.
- **Two-Way Speech-to-Sign Mode:** Speak with your microphone (or type a reply) to display matching ASL hand-pose diagrams word-by-word.

### 4. Mobile-First UI & Themes
- **Bottom Navigation Bar on Mobile:** Dedicated `Translate`, `Learn`, and `Sign Bridge` tabs with safe-area padding (`env(safe-area-inset-bottom)`) and `44px+` touch targets.
- **Light & Dark Modes:** Clean white & pale mint surfaces in Light Mode and deep navy surfaces with mint accents in Dark Mode.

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
│       ├── utils/
│       │   ├── browserSignEngine.js
│       │   └── translations.js
│       └── components/
│           ├── Header.jsx
│           ├── MobileBottomNav.jsx
│           ├── VideoFeed.jsx
│           ├── SignTranslator.jsx
│           ├── SignAcademy.jsx
│           ├── SignBridge.jsx
│           ├── SignHandDiagram.jsx
│           └── HelpModal.jsx
├── docs/
│   └── screenshots/         # Desktop & mobile UI previews
└── desktop/
    └── main.js              # Electron shell with auto-backend & tray menu
```

---

## Quick Start (Local Development)

```powershell
# 1. Start the Python AI backend
cd GestureBridge
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser, or use the live hosted version at **[https://prudhvi0143.github.io/ai-sign-translater/](https://prudhvi0143.github.io/ai-sign-translater/)**.

### Run Unit Tests
```powershell
cd GestureBridge
python -m unittest backend/tests/test_sign_recognizer.py -v
```

---

<p align="center">
  Built by <strong>Prudhvi Raj</strong> • <a href="https://github.com/PRUDHVI0143/ai-sign-translater">GitHub: @PRUDHVI0143</a>
</p>
