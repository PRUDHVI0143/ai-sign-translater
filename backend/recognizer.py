"""
GestureBridge Rule-Based Gesture Recognition Engine
Analyzes 21 MediaPipe hand landmarks with geometric rules, finger extension states,
and temporal motion trajectories.
"""

import math
import time
from collections import deque
from typing import List, Dict, Any, Optional, Tuple


def euclidean_distance(p1: Dict[str, Any], p2: Dict[str, Any]) -> float:
    """Calculates normalized Euclidean distance between two landmark points."""
    dx = p1.get("x", 0.0) - p2.get("x", 0.0)
    dy = p1.get("y", 0.0) - p2.get("y", 0.0)
    dz = p1.get("z", 0.0) - p2.get("z", 0.0)
    return math.sqrt(dx * dx + dy * dy + dz * dz)


class GestureResult:
    """Represents the recognition output for a single frame."""
    def __init__(
        self,
        gesture: str,
        confidence: float,
        action: str,
        finger_states: Dict[str, bool],
        cursor_pos: Optional[Tuple[float, float]] = None,
        motion_vector: Optional[Tuple[float, float]] = None,
        is_discrete: bool = False
    ):
        self.gesture = gesture                  # e.g., "INDEX_POINTING", "PINCH", "V_SIGN"
        self.confidence = confidence            # 0.0 to 1.0
        self.action = action                    # e.g., "MOVE_CURSOR", "LEFT_CLICK", "RIGHT_CLICK"
        self.finger_states = finger_states      # {"thumb": bool, "index": bool, ...}
        self.cursor_pos = cursor_pos            # (x, y) normalized coords
        self.motion_vector = motion_vector      # (dx, dy)
        self.is_discrete = is_discrete          # True for clicks, swipes; False for continuous tracking

    def to_dict(self) -> Dict[str, Any]:
        return {
            "gesture": self.gesture,
            "confidence": round(self.confidence, 2),
            "action": self.action,
            "finger_states": self.finger_states,
            "cursor_pos": [round(c, 4) for c in self.cursor_pos] if self.cursor_pos else None,
            "motion_vector": [round(v, 4) for v in self.motion_vector] if self.motion_vector else None,
            "is_discrete": self.is_discrete
        }


class GestureRecognizer:
    """
    Precision rule-based gesture classifier built directly on 21 hand landmarks.
    """
    def __init__(
        self,
        pinch_threshold: float = 0.065,
        swipe_threshold: float = 0.16,
        history_frames: int = 8
    ):
        self.pinch_threshold = pinch_threshold
        self.swipe_threshold = swipe_threshold
        self.history_frames = history_frames

        # Trajectory history: deque of (timestamp, x, y) of palm center (landmark 9)
        self.trajectory = deque(maxlen=history_frames)
        self.last_swipe_time = 0.0
        self.swipe_cooldown = 0.7  # Seconds

    def _get_finger_extension(self, landmarks: List[Dict[str, Any]]) -> Dict[str, bool]:
        """
        Determines whether each finger is extended (True) or curled (False)
        using rotation-invariant knuckle-relative distance metrics.
        """
        # Knuckle MCPs: Index=5, Middle=9, Ring=13, Pinky=17
        # PIP joints: Index=6, Middle=10, Ring=14, Pinky=18
        # Fingertips: Index=8, Middle=12, Ring=16, Pinky=20
        # Thumb: CMC=1, MCP=2, IP=3, TIP=4

        # An extended finger tip is significantly further from the MCP knuckle than the PIP joint
        index_dist_ratio = euclidean_distance(landmarks[8], landmarks[5]) / max(0.001, euclidean_distance(landmarks[6], landmarks[5]))
        middle_dist_ratio = euclidean_distance(landmarks[12], landmarks[9]) / max(0.001, euclidean_distance(landmarks[10], landmarks[9]))
        ring_dist_ratio = euclidean_distance(landmarks[16], landmarks[13]) / max(0.001, euclidean_distance(landmarks[14], landmarks[13]))
        pinky_dist_ratio = euclidean_distance(landmarks[20], landmarks[17]) / max(0.001, euclidean_distance(landmarks[18], landmarks[17]))

        index_ext = index_dist_ratio > 1.25 and (landmarks[8]["y"] < landmarks[6]["y"] or landmarks[8]["y"] < landmarks[5]["y"])
        middle_ext = middle_dist_ratio > 1.25 and (landmarks[12]["y"] < landmarks[10]["y"] or landmarks[12]["y"] < landmarks[9]["y"])
        ring_ext = ring_dist_ratio > 1.25 and (landmarks[16]["y"] < landmarks[14]["y"] or landmarks[16]["y"] < landmarks[13]["y"])
        pinky_ext = pinky_dist_ratio > 1.25 and (landmarks[20]["y"] < landmarks[18]["y"] or landmarks[20]["y"] < landmarks[17]["y"])

        # Thumb extension: tip (4) distance from pinky MCP (17) vs IP (3) from pinky MCP (17)
        d_thumb_tip = euclidean_distance(landmarks[4], landmarks[17])
        d_thumb_ip = euclidean_distance(landmarks[3], landmarks[17])
        thumb_ext = d_thumb_tip > d_thumb_ip * 1.12

        return {
            "thumb": thumb_ext,
            "index": index_ext,
            "middle": middle_ext,
            "ring": ring_ext,
            "pinky": pinky_ext
        }

    def detect_swipe(self, current_time: float) -> Optional[Tuple[str, str, float]]:
        """
        Detects dynamic swipe gestures from palm center trajectory.
        Returns: (gesture_name, action_name, confidence) or None.
        """
        if len(self.trajectory) < 4:
            return None

        if (current_time - self.last_swipe_time) < self.swipe_cooldown:
            return None

        old_time, old_x, old_y = self.trajectory[0]
        cur_time, cur_x, cur_y = self.trajectory[-1]

        dt = cur_time - old_time
        if dt < 0.08 or dt > 0.5:
            return None

        dx = cur_x - old_x
        dy = cur_y - old_y

        abs_dx = abs(dx)
        abs_dy = abs(dy)

        # Check horizontal swipes
        if abs_dx > self.swipe_threshold and abs_dx > abs_dy * 1.5:
            self.last_swipe_time = current_time
            self.trajectory.clear()
            if dx > 0:
                return ("SWIPE_RIGHT", "NEXT_SLIDE", min(1.0, abs_dx / (self.swipe_threshold * 1.4)))
            else:
                return ("SWIPE_LEFT", "PREV_SLIDE", min(1.0, abs_dx / (self.swipe_threshold * 1.4)))

        # Check vertical swipes
        if abs_dy > self.swipe_threshold and abs_dy > abs_dx * 1.5:
            self.last_swipe_time = current_time
            self.trajectory.clear()
            if dy < 0:
                return ("SWIPE_UP", "VOLUME_UP", min(1.0, abs_dy / (self.swipe_threshold * 1.4)))
            else:
                return ("SWIPE_DOWN", "VOLUME_DOWN", min(1.0, abs_dy / (self.swipe_threshold * 1.4)))

        return None

    def recognize(self, landmarks: List[Dict[str, Any]]) -> GestureResult:
        """
        Core recognition algorithm. Evaluates finger extension, relative distances,
        and temporal velocity to produce high-confidence gesture classifications.
        """
        if not landmarks or len(landmarks) < 21:
            return GestureResult("NONE", 0.0, "NO_HAND", {}, None, None, False)

        now = time.time()
        palm_center = landmarks[9]  # Middle finger MCP represents hand anchor
        self.trajectory.append((now, palm_center["x"], palm_center["y"]))

        finger_states = self._get_finger_extension(landmarks)
        thumb_ext = finger_states["thumb"]
        index_ext = finger_states["index"]
        middle_ext = finger_states["middle"]
        ring_ext = finger_states["ring"]
        pinky_ext = finger_states["pinky"]

        # Pinch metric: Distance between thumb tip (4) and index tip (8)
        pinch_dist = euclidean_distance(landmarks[4], landmarks[8])

        # Index tip position for cursor tracking
        index_tip_pos = (landmarks[8]["x"], landmarks[8]["y"])

        # 1. Dynamic Swipe Check
        swipe = self.detect_swipe(now)
        if swipe:
            gesture_name, action_name, conf = swipe
            return GestureResult(
                gesture=gesture_name,
                confidence=conf,
                action=action_name,
                finger_states=finger_states,
                cursor_pos=index_tip_pos,
                motion_vector=None,
                is_discrete=True
            )

        # 2. Thumb + Index Pinch -> Left Click
        if pinch_dist < self.pinch_threshold:
            conf = max(0.65, min(1.0, 1.0 - (pinch_dist / self.pinch_threshold) * 0.4))
            return GestureResult(
                gesture="PINCH",
                confidence=conf,
                action="LEFT_CLICK",
                finger_states=finger_states,
                cursor_pos=index_tip_pos,
                is_discrete=True
            )

        # 3. V Sign / Peace Sign -> Right Click
        # Index and Middle extended, Ring and Pinky curled
        if index_ext and middle_ext and (not ring_ext) and (not pinky_ext):
            v_dist = euclidean_distance(landmarks[8], landmarks[12])
            if v_dist > 0.030:
                return GestureResult(
                    gesture="V_SIGN",
                    confidence=0.92,
                    action="RIGHT_CLICK",
                    finger_states=finger_states,
                    cursor_pos=index_tip_pos,
                    is_discrete=True
                )

        # 4. Open Palm -> Pause Controls
        # All 5 fingers extended and spread
        if thumb_ext and index_ext and middle_ext and ring_ext and pinky_ext:
            return GestureResult(
                gesture="OPEN_PALM",
                confidence=0.95,
                action="PAUSE_CONTROLS",
                finger_states=finger_states,
                cursor_pos=index_tip_pos,
                is_discrete=False
            )

        # 5. Closed Fist -> Start Slideshow (F5)
        # All 4 fingers curled
        if (not index_ext) and (not middle_ext) and (not ring_ext) and (not pinky_ext):
            return GestureResult(
                gesture="FIST",
                confidence=0.90,
                action="START_SLIDESHOW",
                finger_states=finger_states,
                cursor_pos=index_tip_pos,
                is_discrete=True
            )

        # 6. Index Finger Extended -> Move Cursor
        # Index is extended while middle, ring, pinky are curled
        if index_ext and (not middle_ext) and (not ring_ext) and (not pinky_ext):
            return GestureResult(
                gesture="INDEX_POINTING",
                confidence=0.96,
                action="MOVE_CURSOR",
                finger_states=finger_states,
                cursor_pos=index_tip_pos,
                is_discrete=False
            )

        # Default fallback: Tracking posture
        return GestureResult(
            gesture="TRACKING",
            confidence=0.5,
            action="IDLE",
            finger_states=finger_states,
            cursor_pos=index_tip_pos,
            is_discrete=False
        )
