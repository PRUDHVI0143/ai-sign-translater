"""
GestureBridge Camera Capture Module
Provides threaded webcam streaming with automatic fallback to synthetic video generator
when no physical camera is accessible.
"""

import time
import math
import base64
import threading
from typing import Optional, Tuple
import cv2
import numpy as np


class SyntheticCamera:
    """
    Generates a realistic simulated hand feed when no physical camera is connected.
    Cycles through various gestures and movements for offline testing.
    """
    def __init__(self, width: int = 640, height: int = 480):
        self.width = width
        self.height = height
        self.frame_count = 0
        self.start_time = time.time()

    def get_frame(self) -> np.ndarray:
        self.frame_count += 1
        t = time.time() - self.start_time
        frame = np.zeros((self.height, self.width, 3), dtype=np.uint8)

        # Elegant gradient background
        for y in range(self.height):
            c = int(18 + (y / self.height) * 22)
            frame[y, :] = [c, c + 4, c + 10]

        # Draw grid lines
        for x in range(0, self.width, 40):
            cv2.line(frame, (x, 0), (x, self.height), (28, 34, 42), 1)
        for y in range(0, self.height, 40):
            cv2.line(frame, (0, y), (self.width, y), (28, 34, 42), 1)

        # Draw active tracking zone box
        mx = int(self.width * 0.15)
        my = int(self.height * 0.15)
        cv2.rectangle(frame, (mx, my), (self.width - mx, self.height - my), (45, 60, 75), 1, cv2.LINE_AA)
        cv2.putText(frame, "ACTIVE INTERACTION ZONE", (mx + 8, my + 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (80, 110, 140), 1, cv2.LINE_AA)

        # Simulated hand movement: Lissajous pattern
        center_x = int(self.width * 0.5 + math.sin(t * 1.2) * (self.width * 0.22))
        center_y = int(self.height * 0.55 + math.cos(t * 1.8) * (self.height * 0.18))

        # Determine simulated gesture mode based on 14-second loop
        cycle = t % 14.0
        mode = "INDEX POINTING"
        pinch = False
        v_sign = False
        fist = False
        open_palm = False

        if cycle < 3.0:
            mode = "INDEX POINTING"
        elif cycle < 5.5:
            mode = "THUMB+INDEX PINCH"
            pinch = True
        elif cycle < 8.0:
            mode = "V SIGN (PEACE)"
            v_sign = True
        elif cycle < 10.5:
            mode = "CLOSED FIST"
            fist = True
        else:
            mode = "OPEN PALM"
            open_palm = True

        # Draw simulated hand palm & fingers
        palm_radius = 42
        cv2.circle(frame, (center_x, center_y), palm_radius, (50, 80, 60), -1)
        cv2.circle(frame, (center_x, center_y), palm_radius, (0, 230, 140), 2, cv2.LINE_AA)

        # Draw fingers
        finger_lengths = {
            "thumb": 45,
            "index": 70,
            "middle": 75,
            "ring": 68,
            "pinky": 55
        }
        angles = {
            "thumb": -math.pi * 0.65,
            "index": -math.pi * 0.55,
            "middle": -math.pi * 0.50,
            "ring": -math.pi * 0.45,
            "pinky": -math.pi * 0.35
        }

        # Draw simulated fingers based on gesture
        for finger, angle in angles.items():
            base_x = int(center_x + math.cos(angle) * (palm_radius * 0.8))
            base_y = int(center_y + math.sin(angle) * (palm_radius * 0.8))

            is_curled = False
            if fist:
                is_curled = True
            elif pinch and finger in ("thumb", "index"):
                is_curled = False
            elif mode == "INDEX POINTING" and finger != "index":
                is_curled = True
            elif v_sign and finger not in ("index", "middle"):
                is_curled = True

            length = finger_lengths[finger]
            if is_curled:
                length = length * 0.35

            tip_x = int(base_x + math.cos(angle) * length)
            tip_y = int(base_y + math.sin(angle) * length)

            # Special adjustment for pinch
            if pinch:
                if finger == "thumb":
                    tip_x = int(center_x - 12)
                    tip_y = int(center_y - 65)
                elif finger == "index":
                    tip_x = int(center_x - 8)
                    tip_y = int(center_y - 65)

            # Draw finger segment
            cv2.line(frame, (base_x, base_y), (tip_x, tip_y), (0, 200, 120), 4, cv2.LINE_AA)
            cv2.circle(frame, (tip_x, tip_y), 6, (0, 255, 200), -1)

        # Synthetic banner
        cv2.putText(frame, "SIMULATED CAMERA FEED (No physical webcam detected)", (15, 25),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 210, 255), 1, cv2.LINE_AA)
        cv2.putText(frame, f"Simulated Pose: {mode}", (15, 48),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)
        cv2.putText(frame, f"Frame: {self.frame_count} | Sim Time: {t:.1f}s", (15, self.height - 15),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.42, (120, 140, 160), 1, cv2.LINE_AA)

        return frame


class CameraStream:
    """
    Threaded high-performance camera capture.
    Provides steady frames, automatic fallback, and instant frame encoding.
    """
    def __init__(self, camera_index: int = 0, width: int = 640, height: int = 480):
        self.camera_index = camera_index
        self.width = width
        self.height = height

        self.cap: Optional[cv2.VideoCapture] = None
        self.synthetic: Optional[SyntheticCamera] = None
        self.is_synthetic = False

        self.running = False
        self.lock = threading.Lock()
        self.current_frame: Optional[np.ndarray] = None
        self.last_capture_time = 0.0
        self.fps = 0.0
        self._fps_counter = 0
        self._fps_start_time = time.time()
        self.thread: Optional[threading.Thread] = None

    def start(self):
        if self.running:
            return

        # Attempt to open physical webcam
        self.cap = cv2.VideoCapture(self.camera_index, cv2.CAP_DSHOW)
        if not self.cap or not self.cap.isOpened():
            # Try default backend
            self.cap = cv2.VideoCapture(self.camera_index)

        if self.cap and self.cap.isOpened():
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, self.width)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
            self.cap.set(cv2.CAP_PROP_FPS, 30)
            self.is_synthetic = False
            print(f"[CameraStream] Opened physical camera (index {self.camera_index})")
        else:
            print(f"[CameraStream] Could not open physical webcam (index {self.camera_index}). Switching to SyntheticCamera.")
            self.is_synthetic = True
            self.synthetic = SyntheticCamera(self.width, self.height)

        self.running = True
        self.thread = threading.Thread(target=self._capture_loop, daemon=True)
        self.thread.start()

    def _capture_loop(self):
        while self.running:
            frame = None
            if not self.is_synthetic and self.cap and self.cap.isOpened():
                ret, raw = self.cap.read()
                if ret and raw is not None:
                    # Mirror image horizontally for natural webcam interaction
                    frame = cv2.flip(raw, 1)
                else:
                    # Camera disconnected or stalled
                    if not self.synthetic:
                        self.synthetic = SyntheticCamera(self.width, self.height)
                    self.is_synthetic = True
                    frame = self.synthetic.get_frame()
            else:
                if not self.synthetic:
                    self.synthetic = SyntheticCamera(self.width, self.height)
                frame = self.synthetic.get_frame()
                time.sleep(1.0 / 30.0)

            if frame is not None:
                with self.lock:
                    self.current_frame = frame
                    self.last_capture_time = time.time()
                    self._fps_counter += 1

                    elapsed = time.time() - self._fps_start_time
                    if elapsed >= 1.0:
                        self.fps = self._fps_counter / elapsed
                        self._fps_counter = 0
                        self._fps_start_time = time.time()

    def read(self) -> Tuple[bool, Optional[np.ndarray]]:
        with self.lock:
            if self.current_frame is not None:
                return True, self.current_frame.copy()
            return False, None

    def encode_jpeg(self, frame: np.ndarray, quality: int = 80) -> bytes:
        encode_params = [int(cv2.IMWRITE_JPEG_QUALITY), quality]
        _, buffer = cv2.imencode('.jpg', frame, encode_params)
        return buffer.tobytes()

    def encode_base64(self, frame: np.ndarray, quality: int = 75) -> str:
        jpeg_bytes = self.encode_jpeg(frame, quality)
        return "data:image/jpeg;base64," + base64.b64encode(jpeg_bytes).decode('utf-8')

    def stop(self):
        self.running = False
        if self.thread and self.thread.is_alive():
            self.thread.join(timeout=1.0)
        if self.cap and self.cap.isOpened():
            self.cap.release()
        print("[CameraStream] Stopped.")
