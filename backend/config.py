"""
GestureBridge Configuration Module
Manages runtime configuration, thresholds, active gesture mappings, and safety flags.
"""

from typing import Dict
from pydantic import BaseModel, Field


class AppConfig(BaseModel):
    # Camera settings
    camera_index: int = 0
    camera_width: int = 640
    camera_height: int = 480
    target_fps: int = 30
    use_synthetic_camera: bool = False

    # Safety and control master switches
    control_enabled: bool = False
    emergency_stopped: bool = False

    # Stability & cursor tracking parameters
    use_kalman_filter: bool = True
    kalman_process_noise: float = Field(default=0.08, ge=0.01, le=1.0)
    kalman_measurement_noise: float = Field(default=2.5, ge=0.5, le=10.0)
    smoothing_factor: float = Field(default=0.65, ge=0.05, le=0.98, description="Exponential moving average alpha (when Kalman is off)")
    sensitivity: float = Field(default=1.35, ge=0.5, le=3.0, description="Mouse coordinate acceleration")
    deadzone_radius: float = Field(default=3.5, ge=0.0, le=20.0, description="Pixel jitter suppression radius")
    pinch_threshold: float = Field(default=0.065, ge=0.02, le=0.15, description="Normalized distance for pinch gesture")
    cooldown_seconds: float = Field(default=0.75, ge=0.2, le=3.0, description="Seconds between discrete actions")
    swipe_threshold: float = Field(default=0.16, ge=0.05, le=0.5, description="Min normalized delta for swipe detection")
    swipe_history_frames: int = 8
    drag_hold_threshold: float = Field(default=0.28, ge=0.1, le=1.0, description="Seconds to hold pinch before initiating drag-and-drop")

    # Camera active region boundaries (inner box mapped to full display)
    active_margin_x: float = Field(default=0.15, ge=0.0, le=0.4)
    active_margin_y: float = Field(default=0.15, ge=0.0, le=0.4)

    # Audio feedback
    sound_enabled: bool = True

    # Individual gesture enable/disable toggles
    gestures_enabled: Dict[str, bool] = {
        "index_pointing": True,
        "pinch": True,
        "v_sign": True,
        "swipe_right": True,
        "swipe_left": True,
        "swipe_up": True,
        "swipe_down": True,
        "fist": True,
        "open_palm": True
    }

    # Custom gesture to computer action remappings
    gesture_mappings: Dict[str, str] = {
        "index_pointing": "MOVE_CURSOR",
        "pinch": "LEFT_CLICK_DRAG",
        "v_sign": "RIGHT_CLICK",
        "swipe_right": "NEXT_SLIDE",
        "swipe_left": "PREV_SLIDE",
        "swipe_up": "VOLUME_UP",
        "swipe_down": "VOLUME_DOWN",
        "fist": "START_SLIDESHOW",
        "open_palm": "PAUSE_CONTROLS"
    }


# Singleton config instance
config = AppConfig()
