"""
GestureBridge Main Backend Server
FastAPI + WebSockets server orchestrating real-time vision processing,
Kalman-filtered gesture recognition, drag-and-drop mouse execution, and frontend telemetry.
"""

import os
import time
import asyncio
from typing import Dict, Any, List
from contextlib import asynccontextmanager
import cv2

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel

from backend.config import config, AppConfig
from backend.camera import CameraStream
from backend.tracker import HandTracker
from backend.recognizer import GestureRecognizer, GestureResult
from backend.stabilizer import StabilityEngine
from backend.executor import CommandExecutor
from backend.sign_recognizer import SignLanguageEngine, SignResult
from backend.asl_data import ASL_DICTIONARY, CURRICULUM

# Module instances
camera: CameraStream = None
tracker: HandTracker = None
recognizer: GestureRecognizer = None
stabilizer: StabilityEngine = None
executor: CommandExecutor = None
sign_engine: SignLanguageEngine = None

# Active WebSocket connections
connected_clients: List[WebSocket] = []


@asynccontextmanager
async def lifespan(app: FastAPI):
    global camera, tracker, recognizer, stabilizer, executor, sign_engine

    print("[GestureBridge] Starting AI Backend (Desktop Control + Sign Language Engine)...")
    camera = CameraStream(camera_index=config.camera_index, width=config.camera_width, height=config.camera_height)
    camera.start()

    tracker = HandTracker(max_num_hands=2)
    recognizer = GestureRecognizer(
        pinch_threshold=config.pinch_threshold,
        swipe_threshold=config.swipe_threshold,
        history_frames=config.swipe_history_frames
    )
    stabilizer = StabilityEngine(
        use_kalman=config.use_kalman_filter,
        kalman_q=config.kalman_process_noise,
        kalman_r=config.kalman_measurement_noise,
        smoothing_factor=config.smoothing_factor,
        deadzone_radius=config.deadzone_radius,
        cooldown_seconds=config.cooldown_seconds,
        margin_x=config.active_margin_x,
        margin_y=config.active_margin_y
    )
    executor = CommandExecutor(drag_hold_threshold=config.drag_hold_threshold)
    sign_engine = SignLanguageEngine()

    # Start background processing loop
    processing_task = asyncio.create_task(video_processing_loop())

    yield

    print("[GestureBridge] Shutting down AI Backend...")
    processing_task.cancel()
    if camera:
        camera.stop()


app = FastAPI(title="GestureBridge AI Engine", version="1.1.0", lifespan=lifespan)

# Allow CORS for React frontend (Vite dev server or Electron)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Latest frame data cache
latest_payload: Dict[str, Any] = {
    "image": "",
    "landmarks": [],
    "gesture": "NONE",
    "confidence": 0.0,
    "action": "IDLE",
    "executed": False,
    "cursor": None,
    "control_enabled": False,
    "emergency_stopped": False,
    "is_dragging": False,
    "finger_states": {},
    "use_kalman": True,
    "fps": 0.0,
    "is_synthetic": False,
    "camera_enabled": True,
    "sign_translation": {
        "sign": "NONE",
        "confidence": 0.0,
        "category": "none",
        "name": "No Hand",
        "description": "",
        "finger_states": {}
    },
    "learning": {
        "target": "A",
        "match_score": 0,
        "feedback": ["Place hand in front of camera to begin."],
        "is_held_stable": False
    },
    "timestamp": time.time()
}


async def video_processing_loop():
    """Continuous processing loop running vision, gesture recognition, and command execution."""
    global latest_payload

    fps_count = 0
    fps_start = time.time()
    current_fps = 0.0

    while True:
        try:
            if not camera:
                await asyncio.sleep(0.05)
                continue

            if not camera.running:
                latest_payload = {
                    "image": "",
                    "landmarks": [],
                    "gesture": "NONE",
                    "confidence": 0.0,
                    "action": "IDLE",
                    "executed": False,
                    "cursor": None,
                    "control_enabled": executor.control_enabled if executor else False,
                    "emergency_stopped": executor.emergency_stopped if executor else False,
                    "is_dragging": False,
                    "finger_states": {},
                    "use_kalman": stabilizer.use_kalman if stabilizer else True,
                    "fps": 0.0,
                    "is_synthetic": False,
                    "camera_enabled": False,
                    "sign_translation": {
                        "sign": "NONE",
                        "confidence": 0.0,
                        "category": "none",
                        "name": "Camera Off",
                        "description": "Click Turn On Camera to resume.",
                        "finger_states": {}
                    },
                    "learning": {
                        "target": sign_engine.target_sign if sign_engine else "A",
                        "match_score": 0,
                        "feedback": ["Camera is turned off. Turn on camera to practice."],
                        "is_held_stable": False
                    },
                    "timestamp": time.time()
                }
                if connected_clients:
                    disconnected = []
                    for client in connected_clients:
                        try:
                            await client.send_json(latest_payload)
                        except Exception:
                            disconnected.append(client)
                    for client in disconnected:
                        if client in connected_clients:
                            connected_clients.remove(client)
                await asyncio.sleep(0.2)
                continue

            success, frame = camera.read()
            if not success or frame is None:
                await asyncio.sleep(0.01)
                continue

            # 1. Hand Tracking
            detections = tracker.process(frame)

            gesture_res = GestureResult("NONE", 0.0, "IDLE", {}, None, None, False)
            landmarks_list = []
            target_cursor = None
            executed_this_frame = False
            executed_action = None

            if detections:
                hand = detections[0]
                landmarks_list = hand.landmarks

                # 2. Gesture Recognition
                gesture_res = recognizer.recognize(landmarks_list)

                gesture_key = gesture_res.gesture.lower()
                is_enabled = config.gestures_enabled.get(gesture_key, True)

                # 3. Dynamic Gesture Mapping
                mapped_action = config.gesture_mappings.get(gesture_key, gesture_res.action)

                if is_enabled:
                    # Cursor Coordinate Mapping
                    if gesture_res.cursor_pos:
                        raw_screen_x, raw_screen_y = stabilizer.map_to_screen(
                            gesture_res.cursor_pos[0],
                            gesture_res.cursor_pos[1]
                        )
                        smooth_x, smooth_y = stabilizer.smooth_cursor(raw_screen_x, raw_screen_y)
                        target_cursor = {
                            "screen_x": smooth_x,
                            "screen_y": smooth_y,
                            "norm_x": gesture_res.cursor_pos[0],
                            "norm_y": gesture_res.cursor_pos[1]
                        }

                    cursor_tuple = (target_cursor["screen_x"], target_cursor["screen_y"]) if target_cursor else None

                    # Drag-and-Drop Handler (Smart Pinch)
                    if mapped_action == "LEFT_CLICK_DRAG" or executor.is_dragging:
                        is_pinching = (gesture_res.gesture == "PINCH")
                        executor.handle_pinch_drag(is_pinching=is_pinching, cursor_pos=cursor_tuple)
                        if is_pinching:
                            executed_this_frame = True
                            executed_action = "DRAGGING" if executor.is_dragging else "PINCH_CLICK"
                    else:
                        # Release drag if another gesture took over
                        if executor.is_dragging:
                            executor.handle_pinch_drag(is_pinching=False)

                        # Evaluate discrete or continuous command permission
                        should_exec, action_to_run = stabilizer.should_execute_action(gesture_res, mapped_action)
                        if should_exec and action_to_run:
                            executor.execute_action(action_to_run, cursor_tuple)
                            executed_this_frame = True
                            executed_action = action_to_run

                            if action_to_run == "PAUSE_CONTROLS":
                                config.control_enabled = False
            else:
                # Release held mouse button if hand left camera frame
                if executor and executor.is_dragging:
                    executor.handle_pinch_drag(is_pinching=False)

            # 2. Face anchor + Sign Language Recognition & Learning Evaluation
            face_box = tracker.detect_face(frame) if tracker else None
            sign_res = None
            second_landmarks = detections[1].landmarks if len(detections) > 1 else None
            if sign_engine and landmarks_list:
                sign_res = sign_engine.process(landmarks_list, second_hand=second_landmarks, face_box=face_box)
            elif sign_engine:
                sign_res = sign_engine.process([], face_box=face_box)

            # Draw visual landmarks onto frame for frontend stream
            annotated_frame = tracker.draw_landmarks(frame, detections)

            # Draw active interaction margin guide
            h, w, _ = annotated_frame.shape
            mx = int(w * config.active_margin_x)
            my = int(h * config.active_margin_y)
            cv2.rectangle(annotated_frame, (mx, my), (w - mx, h - my), (90, 120, 105), 1, cv2.LINE_AA)

            # Encode annotated frame to base64 JPEG
            b64_image = camera.encode_base64(annotated_frame, quality=75)

            # Calculate FPS
            fps_count += 1
            if time.time() - fps_start >= 1.0:
                current_fps = round(fps_count / (time.time() - fps_start), 1)
                fps_count = 0
                fps_start = time.time()

            # Prepare broadcast payload
            latest_payload = {
                "image": b64_image,
                "landmarks": landmarks_list,
                "gesture": gesture_res.gesture,
                "confidence": gesture_res.confidence,
                "action": executed_action or config.gesture_mappings.get(gesture_res.gesture.lower(), gesture_res.action),
                "executed": executed_this_frame,
                "cursor": target_cursor,
                "control_enabled": executor.control_enabled if executor else False,
                "emergency_stopped": executor.emergency_stopped if executor else False,
                "is_dragging": executor.is_dragging if executor else False,
                "finger_states": gesture_res.finger_states,
                "use_kalman": stabilizer.use_kalman if stabilizer else True,
                "fps": current_fps,
                "is_synthetic": camera.is_synthetic if camera else False,
                "camera_enabled": camera.running if camera else False,
                "sign_translation": sign_res.to_dict() if sign_res else {
                    "sign": "NONE",
                    "confidence": 0.0,
                    "category": "none",
                    "name": "No Hand",
                    "description": "",
                    "finger_states": {}
                },
                "learning": {
                    "target": sign_res.learning_target if sign_res else "A",
                    "match_score": sign_res.learning_match_score if sign_res else 0,
                    "feedback": sign_res.learning_feedback if sign_res else [],
                    "is_held_stable": sign_res.is_held_stable if sign_res else False
                },
                "timestamp": time.time()
            }

            # Broadcast to active WebSocket connections
            if connected_clients:
                disconnected = []
                for client in connected_clients:
                    try:
                        await client.send_json(latest_payload)
                    except Exception:
                        disconnected.append(client)
                for client in disconnected:
                    if client in connected_clients:
                        connected_clients.remove(client)

            await asyncio.sleep(0.02)

        except asyncio.CancelledError:
            break
        except Exception as e:
            import traceback
            print(f"[video_processing_loop ERROR] {e}")
            traceback.print_exc()
            await asyncio.sleep(1.0)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        await websocket.send_json(latest_payload)
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type", "")

            if msg_type == "TOGGLE_CONTROL":
                enable = bool(data.get("enabled", False))
                config.control_enabled = enable
                executor.enable_control(enable)

            elif msg_type == "EMERGENCY_STOP":
                config.control_enabled = False
                config.emergency_stopped = True
                executor.emergency_stop()

            elif msg_type == "RESET_FAILSAFE":
                config.emergency_stopped = False
                executor.emergency_stopped = False

            elif msg_type == "UPDATE_SETTINGS":
                new_settings = data.get("settings", {})
                for k, v in new_settings.items():
                    if hasattr(config, k):
                        setattr(config, k, v)
                if "smoothing_factor" in new_settings:
                    stabilizer.smoothing_factor = float(new_settings["smoothing_factor"])
                if "use_kalman_filter" in new_settings:
                    stabilizer.use_kalman = bool(new_settings["use_kalman_filter"])
                if "kalman_process_noise" in new_settings:
                    stabilizer.kalman.process_noise = float(new_settings["kalman_process_noise"])
                if "kalman_measurement_noise" in new_settings:
                    stabilizer.kalman.measurement_noise = float(new_settings["kalman_measurement_noise"])
                if "cooldown_seconds" in new_settings:
                    stabilizer.cooldown_seconds = float(new_settings["cooldown_seconds"])
                if "pinch_threshold" in new_settings:
                    recognizer.pinch_threshold = float(new_settings["pinch_threshold"])
                if "swipe_threshold" in new_settings:
                    recognizer.swipe_threshold = float(new_settings["swipe_threshold"])
                if "gestures_enabled" in new_settings:
                    config.gestures_enabled.update(new_settings["gestures_enabled"])
                if "gesture_mappings" in new_settings:
                    config.gesture_mappings.update(new_settings["gesture_mappings"])

            elif msg_type == "UPDATE_MAPPING":
                gesture_key = data.get("gesture")
                action_name = data.get("action")
                if gesture_key and action_name:
                    config.gesture_mappings[gesture_key] = action_name

            elif msg_type == "SET_LEARNING_TARGET":
                target = data.get("target", "A")
                if sign_engine:
                    sign_engine.set_learning_target(target)

            elif msg_type == "TOGGLE_CAMERA":
                enable = bool(data.get("enabled", True))
                if camera:
                    if enable and not camera.running:
                        camera.start()
                    elif not enable and camera.running:
                        camera.stop()

            elif msg_type == "PING":
                await websocket.send_json({"type": "PONG", "timestamp": time.time()})

    except WebSocketDisconnect:
        if websocket in connected_clients:
            connected_clients.remove(websocket)
    except Exception:
        if websocket in connected_clients:
            connected_clients.remove(websocket)


# REST API Endpoints
@app.get("/api/status")
def get_status():
    return {
        "status": "online",
        "control_enabled": executor.control_enabled if executor else False,
        "emergency_stopped": executor.emergency_stopped if executor else False,
        "is_dragging": executor.is_dragging if executor else False,
        "use_kalman": stabilizer.use_kalman if stabilizer else True,
        "camera_fps": camera.fps if camera else 0.0,
        "camera_enabled": camera.running if camera else False,
        "is_synthetic_camera": camera.is_synthetic if camera else False,
        "screen_resolution": [executor.screen_width, executor.screen_height] if executor else [1920, 1080],
        "active_clients": len(connected_clients),
        "timestamp": time.time()
    }


class ControlToggleRequest(BaseModel):
    enabled: bool


@app.post("/api/control/toggle")
def toggle_control(req: ControlToggleRequest):
    if not executor:
        raise HTTPException(status_code=500, detail="Executor not ready")
    config.control_enabled = req.enabled
    executor.enable_control(req.enabled)
    return {"success": True, "control_enabled": executor.control_enabled}


@app.post("/api/camera/toggle")
def toggle_camera(req: ControlToggleRequest):
    if not camera:
        raise HTTPException(status_code=500, detail="Camera not ready")
    if req.enabled and not camera.running:
        camera.start()
    elif not req.enabled and camera.running:
        camera.stop()
    return {"success": True, "camera_enabled": camera.running}


@app.post("/api/control/emergency-stop")
def trigger_emergency_stop():
    if not executor:
        raise HTTPException(status_code=500, detail="Executor not ready")
    config.control_enabled = False
    config.emergency_stopped = True
    executor.emergency_stop()
    return {"success": True, "emergency_stopped": True}


@app.get("/api/settings")
def get_settings():
    return config.model_dump()


@app.post("/api/settings")
def update_settings(new_config: Dict[str, Any]):
    for k, v in new_config.items():
        if hasattr(config, k):
            setattr(config, k, v)

    if stabilizer:
        if "use_kalman_filter" in new_config:
            stabilizer.use_kalman = bool(new_config["use_kalman_filter"])
        if "kalman_process_noise" in new_config:
            stabilizer.kalman.process_noise = float(new_config["kalman_process_noise"])
        if "kalman_measurement_noise" in new_config:
            stabilizer.kalman.measurement_noise = float(new_config["kalman_measurement_noise"])
        if "smoothing_factor" in new_config:
            stabilizer.smoothing_factor = float(new_config["smoothing_factor"])
        if "cooldown_seconds" in new_config:
            stabilizer.cooldown_seconds = float(new_config["cooldown_seconds"])
    if recognizer:
        if "pinch_threshold" in new_config:
            recognizer.pinch_threshold = float(new_config["pinch_threshold"])
        if "swipe_threshold" in new_config:
            recognizer.swipe_threshold = float(new_config["swipe_threshold"])
    if executor:
        if "drag_hold_threshold" in new_config:
            executor.drag_hold_threshold = float(new_config["drag_hold_threshold"])

    return {"success": True, "settings": config.model_dump()}


@app.get("/api/mappings")
def get_mappings():
    return config.gesture_mappings


@app.post("/api/mappings")
def update_mappings(mappings: Dict[str, str]):
    config.gesture_mappings.update(mappings)
    return {"success": True, "gesture_mappings": config.gesture_mappings}


@app.get("/api/available-actions")
def get_available_actions():
    return [
        {"action": "MOVE_CURSOR", "label": "Move Cursor", "desc": "Positions cursor on screen", "category": "Mouse"},
        {"action": "LEFT_CLICK_DRAG", "label": "Left Click / Drag", "desc": "Tap to click, hold to drag-and-drop", "category": "Mouse"},
        {"action": "LEFT_CLICK", "label": "Single Left Click", "desc": "Dispatches a single left click", "category": "Mouse"},
        {"action": "RIGHT_CLICK", "label": "Right Click", "desc": "Context menu click", "category": "Mouse"},
        {"action": "DOUBLE_CLICK", "label": "Double Click", "desc": "Fast double click", "category": "Mouse"},
        {"action": "NEXT_SLIDE", "label": "Next Slide", "desc": "Right arrow key / Next presentation slide", "category": "Presentation"},
        {"action": "PREV_SLIDE", "label": "Previous Slide", "desc": "Left arrow key / Previous slide", "category": "Presentation"},
        {"action": "START_SLIDESHOW", "label": "Start Presentation (F5)", "desc": "Starts PowerPoint or Google Slides presentation", "category": "Presentation"},
        {"action": "VOLUME_UP", "label": "Volume Up", "desc": "Increases Windows system master volume", "category": "Audio"},
        {"action": "VOLUME_DOWN", "label": "Volume Down", "desc": "Decreases Windows system master volume", "category": "Audio"},
        {"action": "MUTE_VOLUME", "label": "Mute Audio", "desc": "Toggles master audio mute", "category": "Audio"},
        {"action": "PLAY_PAUSE", "label": "Media Play / Pause", "desc": "Toggles playback of music or videos", "category": "Media"},
        {"action": "SWITCH_WINDOW", "label": "Switch Window (Alt+Tab)", "desc": "Opens Windows application switcher", "category": "System"},
        {"action": "COPY", "label": "Copy (Ctrl+C)", "desc": "Copies selected text or files", "category": "System"},
        {"action": "PASTE", "label": "Paste (Ctrl+V)", "desc": "Pastes clipboard contents", "category": "System"},
        {"action": "SCREENSHOT", "label": "Screenshot (Win+Shift+S)", "desc": "Opens Windows Snipping Tool", "category": "System"},
        {"action": "PAUSE_CONTROLS", "label": "Pause Controls", "desc": "Puts GestureBridge in safety preview mode", "category": "Safety"}
    ]


@app.get("/api/logs")
def get_logs():
    return executor.get_recent_logs() if executor else []


@app.get("/api/gestures")
def get_gestures_list():
    return [
        {
            "gesture": "Index finger extended",
            "key": "index_pointing",
            "default_action": "MOVE_CURSOR",
            "description": "Point index finger towards the webcam while keeping other fingers closed.",
            "category": "Mouse"
        },
        {
            "gesture": "Thumb + index pinch",
            "key": "pinch",
            "default_action": "LEFT_CLICK_DRAG",
            "description": "Bring thumb and index fingertips together. Tap to click, hold to drag-and-drop.",
            "category": "Mouse"
        },
        {
            "gesture": "V sign (Peace sign)",
            "key": "v_sign",
            "default_action": "RIGHT_CLICK",
            "description": "Extend both index and middle fingers in a V shape; curl ring and pinky.",
            "category": "Mouse"
        },
        {
            "gesture": "Horizontal swipe right",
            "key": "swipe_right",
            "default_action": "NEXT_SLIDE",
            "description": "Flick hand quickly to the right side of the screen.",
            "category": "Presentation"
        },
        {
            "gesture": "Horizontal swipe left",
            "key": "swipe_left",
            "default_action": "PREV_SLIDE",
            "description": "Flick hand quickly to the left side of the screen.",
            "category": "Presentation"
        },
        {
            "gesture": "Vertical swipe up",
            "key": "swipe_up",
            "default_action": "VOLUME_UP",
            "description": "Move hand quickly upward.",
            "category": "Volume"
        },
        {
            "gesture": "Vertical swipe down",
            "key": "swipe_down",
            "default_action": "VOLUME_DOWN",
            "description": "Move hand quickly downward.",
            "category": "Volume"
        },
        {
            "gesture": "Closed fist",
            "key": "fist",
            "default_action": "START_SLIDESHOW",
            "description": "Curl all fingers tightly into a closed fist.",
            "category": "Presentation"
        },
        {
            "gesture": "Hold open palm",
            "key": "open_palm",
            "default_action": "PAUSE_CONTROLS",
            "description": "Extend all 5 fingers facing the camera for 0.5s to immediately pause control.",
            "category": "Safety"
        }
    ]


# -------------------------------------------------------------
# Sign Language Translation & Academy Endpoints
# -------------------------------------------------------------

@app.get("/api/asl/dictionary")
def get_asl_dictionary():
    """Returns full ASL reference dictionary with finger states, descriptions, and coaching tips."""
    return ASL_DICTIONARY


@app.get("/api/asl/curriculum")
def get_asl_curriculum():
    """Returns structured learning curriculum lessons."""
    return CURRICULUM


class LearningTargetRequest(BaseModel):
    target: str


@app.post("/api/asl/target")
def set_learning_target_endpoint(req: LearningTargetRequest):
    """Sets active practice target sign on the learning evaluator."""
    if sign_engine:
        sign_engine.set_learning_target(req.target)
    return {"success": True, "target": req.target.upper()}


class CustomSignRequest(BaseModel):
    name: str


@app.get("/api/asl/custom-signs")
def list_custom_signs():
    """Returns names of user-recorded custom signs."""
    if not sign_engine:
        return []
    return sorted(list(sign_engine.custom_signs.keys()))


@app.post("/api/asl/custom-sign")
def save_custom_sign_endpoint(req: CustomSignRequest):
    """Records the currently visible hand landmarks as a custom sign."""
    if not sign_engine:
        raise HTTPException(status_code=500, detail="Sign engine not ready")
    lms = latest_payload.get("landmarks", [])
    if not lms or len(lms) < 21:
        raise HTTPException(status_code=400, detail="No hand detected in camera frame")
    ok = sign_engine.save_custom_sign(req.name, lms)
    if not ok:
        raise HTTPException(status_code=400, detail="Invalid sign name or landmarks")
    return {"success": True, "name": req.name.strip().upper().replace(" ", "_"), "custom_signs": sorted(list(sign_engine.custom_signs.keys()))}


@app.delete("/api/asl/custom-sign/{name}")
def delete_custom_sign_endpoint(name: str):
    if not sign_engine:
        raise HTTPException(status_code=500, detail="Sign engine not ready")
    deleted = sign_engine.delete_custom_sign(name)
    return {"success": deleted, "custom_signs": sorted(list(sign_engine.custom_signs.keys()))}


# Mount frontend production build if available
frontend_dist_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
if os.path.exists(frontend_dist_path):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist_path, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = os.path.join(frontend_dist_path, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist_path, "index.html"))
