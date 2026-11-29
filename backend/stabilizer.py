"""
GestureBridge Stability & Smoothing Engine
Provides predictive Kalman filtering, adaptive exponential moving average filtering,
deadzone suppression, and temporal debounce cooldowns to guarantee fluid, stable cursor control.
"""

import time
import math
from typing import Optional, Tuple, Dict, Any
from backend.recognizer import GestureResult
from backend.kalman import KalmanCursorFilter


class StabilityEngine:
    """
    Stabilizes cursor tracking using predictive Kalman filtering and prevents accidental repeated triggers.
    """
    def __init__(
        self,
        screen_width: int = 1920,
        screen_height: int = 1080,
        use_kalman: bool = True,
        kalman_q: float = 0.08,
        kalman_r: float = 2.5,
        smoothing_factor: float = 0.65,
        deadzone_radius: float = 3.5,
        cooldown_seconds: float = 0.75,
        margin_x: float = 0.15,
        margin_y: float = 0.15,
        consecutive_frames_required: int = 3
    ):
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.use_kalman = use_kalman
        self.smoothing_factor = smoothing_factor
        self.deadzone_radius = deadzone_radius
        self.cooldown_seconds = cooldown_seconds
        self.margin_x = margin_x
        self.margin_y = margin_y
        self.consecutive_frames_required = consecutive_frames_required

        # Kalman Filter
        self.kalman = KalmanCursorFilter(process_noise=kalman_q, measurement_noise=kalman_r)

        # Fallback EMA cursor state
        self.prev_screen_x: Optional[float] = None
        self.prev_screen_y: Optional[float] = None

        # Debounce and cooldown tracking
        self.last_action_time: Dict[str, float] = {}
        self.last_global_action_time = 0.0

        # Frame persistence for discrete gestures
        self.candidate_gesture: Optional[str] = None
        self.candidate_count: int = 0

        # Hold state for Open Palm (Pause)
        self.open_palm_start_time: Optional[float] = None

    def update_screen_size(self, width: int, height: int):
        self.screen_width = width
        self.screen_height = height

    def reset(self):
        self.kalman.reset()
        self.prev_screen_x = None
        self.prev_screen_y = None
        self.candidate_gesture = None
        self.candidate_count = 0
        self.open_palm_start_time = None

    def map_to_screen(self, norm_x: float, norm_y: float) -> Tuple[int, int]:
        """
        Maps normalized camera coordinates (0.0 to 1.0) inside active margins
        to full Windows desktop resolution.
        """
        x_min = self.margin_x
        x_max = 1.0 - self.margin_x
        y_min = self.margin_y
        y_max = 1.0 - self.margin_y

        clamped_x = max(x_min, min(x_max, norm_x))
        clamped_y = max(y_min, min(y_max, norm_y))

        rel_x = (clamped_x - x_min) / max(0.001, (x_max - x_min))
        rel_y = (clamped_y - y_min) / max(0.001, (y_max - y_min))

        target_x = rel_x * self.screen_width
        target_y = rel_y * self.screen_height

        return int(target_x), int(target_y)

    def smooth_cursor(self, raw_x: int, raw_y: int) -> Tuple[int, int]:
        """
        Smooths cursor using either the 2D Kinematic Kalman Filter or Adaptive EMA.
        """
        if self.use_kalman:
            smooth_x, smooth_y, vx, vy = self.kalman.update(float(raw_x), float(raw_y))
            # Velocity-dependent acceleration boost for rapid travel
            speed = math.hypot(vx, vy)
            if speed > 80.0:
                boost = min(1.35, 1.0 + (speed - 80.0) * 0.002)
                cx = (self.screen_width / 2.0)
                cy = (self.screen_height / 2.0)
                smooth_x = cx + (smooth_x - cx) * boost
                smooth_y = cy + (smooth_y - cy) * boost

            clamped_x = max(6, min(self.screen_width - 7, int(round(smooth_x))))
            clamped_y = max(6, min(self.screen_height - 7, int(round(smooth_y))))
            return clamped_x, clamped_y

        # Fallback to Adaptive Exponential Moving Average (EMA)
        if self.prev_screen_x is None or self.prev_screen_y is None:
            self.prev_screen_x = float(raw_x)
            self.prev_screen_y = float(raw_y)
            return raw_x, raw_y

        dx = float(raw_x) - self.prev_screen_x
        dy = float(raw_y) - self.prev_screen_y
        dist = math.sqrt(dx * dx + dy * dy)

        if dist < self.deadzone_radius:
            return int(self.prev_screen_x), int(self.prev_screen_y)

        alpha = self.smoothing_factor
        if dist > 40:
            alpha = min(0.92, alpha + 0.25)
        elif dist < 12:
            alpha = max(0.20, alpha - 0.25)

        smooth_x = alpha * float(raw_x) + (1.0 - alpha) * self.prev_screen_x
        smooth_y = alpha * float(raw_y) + (1.0 - alpha) * self.prev_screen_y

        self.prev_screen_x = smooth_x
        self.prev_screen_y = smooth_y

        clamped_x = max(6, min(self.screen_width - 7, int(round(smooth_x))))
        clamped_y = max(6, min(self.screen_height - 7, int(round(smooth_y))))

        return clamped_x, clamped_y

    def should_execute_action(self, result: GestureResult, mapped_action: Optional[str] = None) -> Tuple[bool, Optional[str]]:
        """
        Evaluates whether a gesture is confirmed and permitted to execute computer commands.
        """
        now = time.time()
        effective_action = mapped_action or result.action

        if result.gesture in ("NONE", "TRACKING") or effective_action == "IDLE":
            self.candidate_gesture = None
            self.candidate_count = 0
            self.open_palm_start_time = None
            return False, None

        # Continuous cursor movement & continuous drag
        if effective_action in ("MOVE_CURSOR", "LEFT_CLICK_DRAG"):
            self.candidate_gesture = None
            self.candidate_count = 0
            self.open_palm_start_time = None
            return True, effective_action

        # Discrete actions with cooldown & consecutive frame debounce
        if result.is_discrete:
            if self.candidate_gesture == result.gesture:
                self.candidate_count += 1
            else:
                self.candidate_gesture = result.gesture
                self.candidate_count = 1

            required_frames = 1 if "SWIPE" in result.gesture else self.consecutive_frames_required
            if self.candidate_count < required_frames:
                return False, None

            last_time = self.last_action_time.get(effective_action, 0.0)
            if (now - last_time) < self.cooldown_seconds:
                return False, None

            if (now - self.last_global_action_time) < (self.cooldown_seconds * 0.5):
                return False, None

            self.last_action_time[effective_action] = now
            self.last_global_action_time = now
            self.candidate_count = 0
            return True, effective_action

        # Hold Open Palm (Pause controls)
        if result.gesture == "OPEN_PALM" or effective_action == "PAUSE_CONTROLS":
            if self.open_palm_start_time is None:
                self.open_palm_start_time = now
                return False, None
            elif (now - self.open_palm_start_time) >= 0.45:
                last_time = self.last_action_time.get("PAUSE_CONTROLS", 0.0)
                if (now - last_time) > 1.5:
                    self.last_action_time["PAUSE_CONTROLS"] = now
                    return True, "PAUSE_CONTROLS"

        return False, None
