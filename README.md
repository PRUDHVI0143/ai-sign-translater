# GestureBridge — Sign Language AI & Desktop Control System

> **Real-Time Computer Vision Suite for Sign Language Translation, Learning Academy & Desktop Hand Control**  
> Built with Python, OpenCV, MediaPipe Tasks, WebSockets, Web Speech API (TTS), React (Vite + Tailwind CSS), and Electron.

---

## 1. System Overview

**GestureBridge** is an AI-powered desktop application with three specialized operating modes:

1. 🗣️ **Sign Language Translator (Live ASL to Text & Speech):**
   - Detects ASL fingerspelling alphabet (`A`–`Z`) and core conversational signs (`HELLO`, `THANK YOU`, `YES`, `NO`, `I LOVE YOU`, `PEACE`, `OK`, `HELP`).
   - Automatically commits letters into a live **Sentence Builder** with auto-spacing and backspace.
   - One-click or auto-triggered **Text-to-Speech (TTS)** reads phrases aloud using natural speech synthesis.
   - Interactive ASL fingerspelling reference ribbon.

2. 🎓 **Sign Language Learning Academy (Interactive AI Tutor):**
   - Structured curriculum across 4 levels: *Core Vowels*, *Open Geometric Shapes*, *Precision Knuckle Letters*, and *Everyday Signs*.
   - Target sign display with detailed posture guidance and step-by-step rules.
   - **Real-Time 0–100% Match Accuracy Gauge** with color-coded feedback.
   - **AI Posture Coach**: Live dynamic corrective tips based on 3D knuckle angles and finger extension states.
   - **Hold-to-Validate Mechanic**: Hold 75%+ score for 1.0s to trigger celebration chimes, earn XP (+25 to +50 XP), build streaks, and advance!
   - Memory Quiz Mode to test recall with hidden hints.

3. 🖱️ **Desktop Hand Control:**
   - Control your Windows computer cursor, left/right click, smart pinch drag-and-drop, volume adjustments, and slide navigation with 4D Kalman filtering.

---

## 2. Key Architecture Modules

```
┌────────────────────────────────────────────────────────┐
│                      Webcam Feed                       │
│    (640x480 @ 30 FPS, threaded capture / fallback)     │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│        MediaPipe Tasks HandLandmarker Pipeline         │
│     Official Google TFLite Model · 21 3D Landmarks     │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌─────────────────────────┐ ┌─────────────────────────┐
│  Sign Language Engine   │ │  Desktop Gesture Engine │
│ ASL A-Z + Word Signs ·  │ │ 4D Kalman · Drag & Drop │
│ Similarity Score · Coach│ │ Custom Desktop Remap    │
└────────────┬────────────┘ └────────────┬────────────┘
             │                           │
             └─────────────┬─────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│               FastAPI + WebSockets Server              │
│       Port 8000 · Live 30 FPS Video & Telemetry        │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│                React 18 + Electron Shell               │
│  🗣️ Sign Translator · 🎓 Sign Academy · 🖱️ Controller   │
│   Web Speech API (TTS) · Hold Validation · Gamification │
└────────────────────────────────────────────────────────┘
```

---

## 2. Advanced Features & Upgrades

1. **4-State Kinematic Kalman Filter & 1 Euro Filter:**
   - Tracks $[x, y, v_x, v_y]^T$ with adaptive innovation covariance.
   - Eliminates $\sim 90\%$ of high-frequency hand tremors when stationary, while enabling instant flick acceleration during rapid traversal across 4K displays.
2. **Smart Pinch Drag-and-Drop:**
   - Quick tap pinch ($< 0.28\text{s}$): Executes a crisp single Left Click.
   - Sustained pinch ($> 0.28\text{s}$): Engages `mouseDown(button='left')` into a live **DRAGGING** state, allowing users to move windows, drag files, select text, and draw.
   - Pinch release: Dispatches `mouseUp(button='left')` to drop.
3. **Custom Gesture-to-Command Remapping:**
   - Users can remap **any of the 9 gestures** to any supported Windows desktop shortcut directly through the dashboard UI or REST API (`/api/mappings`).
   - Supported actions: `Move Cursor`, `Left Click / Drag`, `Single Left Click`, `Double Click`, `Right Click`, `Next Slide (Right Arrow)`, `Previous Slide (Left Arrow)`, `Start Presentation (F5)`, `Volume Up`, `Volume Down`, `Mute Audio`, `Media Play / Pause`, `Switch Window (Alt+Tab)`, `Copy (Ctrl+C)`, `Paste (Ctrl+V)`, `Screenshot (Win+Shift+S)`, `Pause Controls`.
4. **Biomechanical 5-Finger Telemetry HUD:**
   - Live visual status meters for Thumb, Index, Middle, Ring, and Pinky (Extended vs Curled) rendered on the HUD.
5. **Fail-Safe Border Clamping:**
   - Active coordinate mapping bounded within safe inner screen dimensions to prevent tripping PyAutoGUI's corner emergency stops during natural hand movement.

---

## 3. Default Gesture-to-Action Mapping

| Gesture | Landmark Trigger | Default Computer Action | Category |
| :--- | :--- | :--- | :--- |
| **Index Finger Extended** | Index extended; Middle, Ring, Pinky curled | **Move Cursor** smoothly | Mouse |
| **Thumb + Index Pinch** | Proximity between Thumb & Index tips $< 0.065$ | **Left Click / Drag** (Tap to click, hold to drag) | Mouse |
| **V Sign (Peace Sign)** | Index & Middle extended; Ring & Pinky curled | **Right Click** | Mouse |
| **Horizontal Swipe Right** | Rapid hand motion to the right ($\Delta X > 0.16$) | **Next Slide** (Right Arrow) | Presentation |
| **Horizontal Swipe Left** | Rapid hand motion to the left ($\Delta X < -0.16$) | **Previous Slide** (Left Arrow) | Presentation |
| **Vertical Swipe Up** | Rapid upward hand motion ($\Delta Y < -0.16$) | **Volume Up** | Volume |
| **Vertical Swipe Down** | Rapid downward hand motion ($\Delta Y > 0.16$) | **Volume Down** | Volume |
| **Closed Fist** | All 4 fingertips tightly curled | **Start Slideshow** (`F5`) | Presentation |
| **Hold Open Palm** | 5 fingers extended facing camera for $\ge 0.45\text{s}$ | **Pause Controls** (Safety Standby) | Safety |

*All mappings can be dynamically reconfigured in the dashboard under "Remap Gestures".*

---

## 4. Directory Structure

```
GestureBridge/
├── backend/
│   ├── __init__.py           # Package entry
│   ├── config.py             # AppConfig, thresholds, Kalman parameters, and mappings
│   ├── camera.py             # Threaded OpenCV capture & Synthetic fallback generator
│   ├── tracker.py            # MediaPipe Tasks HandLandmarker & futuristic skeleton overlay
│   ├── recognizer.py         # Rule-based geometric gesture recognition
│   ├── kalman.py             # 4D Kalman Filter & 1 Euro Filter implementation
│   ├── stabilizer.py         # Cursor smoothing, deadzones, and debounce cooldowns
│   ├── executor.py           # PyAutoGUI & Windows Volume command executor with Drag-and-Drop
│   ├── main.py               # FastAPI + WebSocket server & REST API
│   ├── models/
│   │   └── hand_landmarker.task  # Official Google MediaPipe Hand Model
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/       # Header, VideoFeed, GestureCards, ControlsPanel, ActivityLog, HelpModal
│   │   ├── utils/sound.js    # Synthesized Web Audio API sound effects
│   │   ├── App.jsx           # Master state & WebSocket lifecycle
│   │   ├── main.jsx          # React DOM entry
│   │   └── index.css         # Tailwind & cybernetic styling
│   ├── index.html            # Dashboard HTML shell
│   ├── vite.config.js        # Vite configuration & backend proxy
│   └── package.json          # Frontend dependencies
├── desktop/
│   ├── main.js               # Electron main process & global shortcuts
│   ├── preload.js            # Secure IPC bridge
│   └── package.json          # Electron configuration
├── scripts/
│   ├── test_vision.py        # Diagnostic script for camera & landmarks
│   ├── test_executor.py      # Diagnostic script for safe executor validation
│   └── test_kalman.py        # Benchmark script for Kalman Filter jitter suppression
├── run_windows.bat           # 1-Click interactive launcher for Windows
├── run_windows.ps1           # PowerShell interactive launcher
└── README.md                 # Full documentation
```

---

## 5. Installation & Setup

### Prerequisites
- **Python 3.11 - 3.14 (64-bit)**
- **Node.js 20+** (includes npm)
- Standard Webcam (or automatic synthetic simulator)

### Option A: 1-Click Windows Launcher (Recommended)
Double-click `run_windows.bat` in the project root:
- Enter `1` to launch the **Full Desktop Suite** (Backend + React + Electron App)
- Enter `2` to launch **Web Dashboard Mode** (Backend + Web Browser at `http://127.0.0.1:8000`)
- Enter `3` to launch the Python AI Backend only
- Enter `4` to install or update all dependencies automatically
- Enter `5` to run hardware diagnostics

### Option B: Manual Step-by-Step Setup

#### 1. Backend Setup
```powershell
cd GestureBridge
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

#### 2. Frontend Setup
```powershell
cd GestureBridge\frontend
npm install
npm run dev
```

#### 3. Electron Desktop Setup
```powershell
cd GestureBridge\desktop
npm install
npm start
```

---

## 6. Safety & Fail-Safe Architecture

1. **Master Control Switch:** By default, GestureBridge boots with computer control disabled. You must explicitly activate it by clicking **CONTROLS PAUSED** or pressing <kbd>Space</kbd>.
2. **Dedicated Emergency Stop:** Pressing <kbd>ESC</kbd> in the app, <kbd>Ctrl+Alt+S</kbd> globally in Electron, or clicking the Emergency Stop button instantly terminates all mouse and keyboard commands and releases any held buttons.
3. **Open Palm Hold:** Holding an open hand facing the camera for $\ge 0.45\text{s}$ automatically sets controls to paused.
4. **PyAutoGUI Corner Failsafe:** Moving the mouse into any extreme corner of the screen trips PyAutoGUI's failsafe exception, which is caught to freeze controls immediately.
5. **Debounce Cooldowns:** Discrete gestures (Clicks, F5, Slides, Hotkeys) have customizable cooldowns (default $0.75\text{s}$) preventing runaway inputs.
