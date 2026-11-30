"""
GestureBridge Hand Tracking Module
Integrates MediaPipe Hand Landmark detection (21 points) using the modern
Tasks API (HandLandmarker) with fallback and custom overlay rendering.
"""

import os
from typing import List, Dict, Any, Optional
import cv2
import numpy as np

# Try importing MediaPipe Tasks API
MP_TASKS_AVAILABLE = False
try:
    import mediapipe as mp
    from mediapipe.tasks import python
    from mediapipe.tasks.python import vision
    MP_TASKS_AVAILABLE = True
except Exception as e:
    print(f"[HandTracker] MediaPipe Tasks import error: {e}")
    MP_TASKS_AVAILABLE = False


# MediaPipe 21 Hand Connections
HAND_CONNECTIONS = [
    # Thumb
    (0, 1), (1, 2), (2, 3), (3, 4),
    # Index
    (0, 5), (5, 6), (6, 7), (7, 8),
    # Middle
    (5, 9), (9, 10), (10, 11), (11, 12),
    # Ring
    (9, 13), (13, 14), (14, 15), (15, 16),
    # Pinky
    (13, 17), (0, 17), (17, 18), (18, 19), (19, 20)
]


class HandDetection:
    """Represents a single detected hand with 21 landmarks and bounding box."""
    def __init__(self, landmarks: List[Dict[str, Any]], handedness: str = "Right", bbox: Optional[Dict[str, int]] = None):
        self.landmarks = landmarks  # List of 21 dicts with x, y, z, px, py
        self.handedness = handedness
        self.bbox = bbox or {}

    def get_landmark(self, index: int) -> Dict[str, Any]:
        if 0 <= index < len(self.landmarks):
            return self.landmarks[index]
        return {"x": 0.0, "y": 0.0, "z": 0.0, "px": 0, "py": 0}

    @property
    def wrist(self) -> Dict[str, Any]:
        return self.get_landmark(0)

    @property
    def thumb_tip(self) -> Dict[str, Any]:
        return self.get_landmark(4)

    @property
    def index_tip(self) -> Dict[str, Any]:
        return self.get_landmark(8)

    @property
    def middle_tip(self) -> Dict[str, Any]:
        return self.get_landmark(12)

    @property
    def ring_tip(self) -> Dict[str, Any]:
        return self.get_landmark(16)

    @property
    def pinky_tip(self) -> Dict[str, Any]:
        return self.get_landmark(20)


class HandTracker:
    """
    High-precision hand tracker using MediaPipe HandLandmarker.
    Provides robust detection, bounding boxes, and visual overlay rendering.
    """
    def __init__(self, max_num_hands: int = 1, min_detection_confidence: float = 0.38, min_tracking_confidence: float = 0.38):
        self.max_num_hands = max_num_hands
        self.min_detection_confidence = min_detection_confidence
        self.min_tracking_confidence = min_tracking_confidence
        self.detector = None
        self._clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
        self._face_cascade = None
        self._last_face_box: Optional[Dict[str, float]] = None
        self._face_frame_counter = 0
        try:
            cascade_path = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
            if os.path.exists(cascade_path):
                self._face_cascade = cv2.CascadeClassifier(cascade_path)
        except Exception:
            self._face_cascade = None

        if MP_TASKS_AVAILABLE:
            try:
                model_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "models", "hand_landmarker.task"))
                if not os.path.exists(model_path):
                    # Check parent directories
                    alt_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models", "hand_landmarker.task"))
                    if os.path.exists(alt_path):
                        model_path = alt_path

                if os.path.exists(model_path):
                    base_options = python.BaseOptions(model_asset_path=model_path)
                    options = vision.HandLandmarkerOptions(
                        base_options=base_options,
                        num_hands=max_num_hands,
                        min_hand_detection_confidence=min_detection_confidence,
                        min_hand_presence_confidence=min_detection_confidence,
                        min_tracking_confidence=min_tracking_confidence,
                        running_mode=vision.RunningMode.IMAGE
                    )
                    self.detector = vision.HandLandmarker.create_from_options(options)
                    print(f"[HandTracker] MediaPipe HandLandmarker initialized with model: {model_path}")
                else:
                    print(f"[HandTracker] Error: model not found at {model_path}")
            except Exception as e:
                print(f"[HandTracker] Failed to initialize HandLandmarker: {e}")
                self.detector = None

    def process(self, frame: np.ndarray) -> List[HandDetection]:
        """
        Process a BGR frame and return detected hand landmarks.
        """
        if not self.detector:
            return []

        h, w, _ = frame.shape
        detections: List[HandDetection] = []

        try:
            # Adaptive low-light boost for MediaPipe when room lighting is dim
            gray_mean = float(np.mean(frame))
            detect_frame = frame
            if gray_mean < 95.0:
                lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
                l_ch, a_ch, b_ch = cv2.split(lab)
                l_ch = self._clahe.apply(l_ch)
                detect_frame = cv2.cvtColor(cv2.merge((l_ch, a_ch, b_ch)), cv2.COLOR_LAB2BGR)

            rgb_frame = cv2.cvtColor(detect_frame, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
            detection_result = self.detector.detect(mp_image)

            if detection_result.hand_landmarks:
                for idx, hand_lms in enumerate(detection_result.hand_landmarks):
                    handedness_label = "Right"
                    if detection_result.handedness and idx < len(detection_result.handedness):
                        handedness_label = detection_result.handedness[idx][0].category_name

                    landmarks_data = []
                    x_coords = []
                    y_coords = []

                    for l_idx, lm in enumerate(hand_lms):
                        px = int(lm.x * w)
                        py = int(lm.y * h)
                        landmarks_data.append({
                            "id": l_idx,
                            "x": float(lm.x),
                            "y": float(lm.y),
                            "z": float(lm.z),
                            "px": px,
                            "py": py
                        })
                        x_coords.append(px)
                        y_coords.append(py)

                    bbox = {
                        "x_min": max(0, min(x_coords) - 15),
                        "y_min": max(0, min(y_coords) - 15),
                        "x_max": min(w, max(x_coords) + 15),
                        "y_max": min(h, max(y_coords) + 15),
                    }
                    bbox["width"] = bbox["x_max"] - bbox["x_min"]
                    bbox["height"] = bbox["y_max"] - bbox["y_min"]

                    detections.append(HandDetection(landmarks_data, handedness_label, bbox))
        except Exception as e:
            # Silent fallback if frame dropped
            pass

        return detections

    def detect_face(self, frame: np.ndarray) -> Optional[Dict[str, float]]:
        """
        Lightweight face bounding-box detector (runs every 3 frames on downscaled image)
        returning normalized forehead & chin anchors for location-aware ASL signs
        like THANK_YOU, MOM, DAD, WATER, EAT, and DRINK.
        """
        if self._face_cascade is None:
            return None

        self._face_frame_counter += 1
        if self._face_frame_counter % 3 != 1 and self._last_face_box is not None:
            return self._last_face_box

        try:
            h, w, _ = frame.shape
            small = cv2.resize(frame, (320, 240))
            gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
            if float(np.mean(gray)) < 95.0:
                gray = self._clahe.apply(gray)
            faces = self._face_cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=4, minSize=(40, 40))
            if len(faces) > 0:
                # Pick largest face and apply EMA smoothing to eliminate jitter
                fx, fy, fw, fh = max(faces, key=lambda r: r[2] * r[3])
                raw = {
                    "x": fx / 320.0,
                    "y": fy / 240.0,
                    "w": fw / 320.0,
                    "h": fh / 240.0,
                    "center_x": (fx + fw * 0.5) / 320.0,
                    "forehead_y": (fy + fh * 0.22) / 240.0,
                    "chin_y": (fy + fh * 0.88) / 240.0,
                }
                if self._last_face_box is None:
                    self._last_face_box = raw
                else:
                    a = 0.35
                    self._last_face_box = {
                        k: a * raw[k] + (1.0 - a) * self._last_face_box[k]
                        for k in raw
                    }
                return self._last_face_box
        except Exception:
            pass
        return self._last_face_box

    def draw_landmarks(self, frame: np.ndarray, detections: List[HandDetection], draw_bbox: bool = True) -> np.ndarray:
        """
        Renders a clean, modern hand skeleton with mint-green connections,
        white joints, light-orange fingertips, and sleek corner brackets.
        """
        h, w, _ = frame.shape
        overlay = frame.copy()

        # BGR colors matching Light Green / White / Light Orange palette
        bone_color = (155, 225, 175)      # Soft mint green
        joint_color = (255, 255, 255)     # Crisp white
        joint_ring = (85, 165, 110)       # Muted emerald ring
        tip_color = (95, 175, 255)        # Warm light orange (BGR)
        bracket_color = (130, 215, 160)   # Clean corner bracket mint

        fingertips = {4, 8, 12, 16, 20}

        for hand in detections:
            # Draw smooth bone connections
            for p1_idx, p2_idx in HAND_CONNECTIONS:
                p1 = hand.get_landmark(p1_idx)
                p2 = hand.get_landmark(p2_idx)
                if p1["px"] > 0 and p2["px"] > 0:
                    cv2.line(overlay, (p1["px"], p1["py"]), (p2["px"], p2["py"]), bone_color, 2, cv2.LINE_AA)

            # Draw clean joint nodes and warm-orange fingertips
            for lm in hand.landmarks:
                idx = lm["id"]
                px, py = lm["px"], lm["py"]

                if idx == 0:
                    cv2.circle(overlay, (px, py), 6, joint_color, -1, cv2.LINE_AA)
                    cv2.circle(overlay, (px, py), 7, joint_ring, 2, cv2.LINE_AA)
                elif idx in fingertips:
                    cv2.circle(overlay, (px, py), 6, tip_color, -1, cv2.LINE_AA)
                    cv2.circle(overlay, (px, py), 7, joint_color, 1, cv2.LINE_AA)
                else:
                    cv2.circle(overlay, (px, py), 4, joint_color, -1, cv2.LINE_AA)
                    cv2.circle(overlay, (px, py), 5, joint_ring, 1, cv2.LINE_AA)

            # Draw sleek corner brackets instead of a heavy full box
            if draw_bbox and hand.bbox:
                b = hand.bbox
                x1, y1, x2, y2 = b["x_min"], b["y_min"], b["x_max"], b["y_max"]
                clen = max(14, min(26, (x2 - x1) // 5))
                # Top-left
                cv2.line(overlay, (x1, y1), (x1 + clen, y1), bracket_color, 2, cv2.LINE_AA)
                cv2.line(overlay, (x1, y1), (x1, y1 + clen), bracket_color, 2, cv2.LINE_AA)
                # Top-right
                cv2.line(overlay, (x2, y1), (x2 - clen, y1), bracket_color, 2, cv2.LINE_AA)
                cv2.line(overlay, (x2, y1), (x2, y1 + clen), bracket_color, 2, cv2.LINE_AA)
                # Bottom-left
                cv2.line(overlay, (x1, y2), (x1 + clen, y2), bracket_color, 2, cv2.LINE_AA)
                cv2.line(overlay, (x1, y2), (x1, y2 - clen), bracket_color, 2, cv2.LINE_AA)
                # Bottom-right
                cv2.line(overlay, (x2, y2), (x2 - clen, y2), bracket_color, 2, cv2.LINE_AA)
                cv2.line(overlay, (x2, y2), (x2, y2 - clen), bracket_color, 2, cv2.LINE_AA)

                label = f"{hand.handedness} Hand"
                cv2.putText(overlay, label, (x1, max(20, y1 - 8)),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.45, bracket_color, 1, cv2.LINE_AA)

        return cv2.addWeighted(overlay, 0.88, frame, 0.12, 0)
