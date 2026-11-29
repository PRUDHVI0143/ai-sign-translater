"""
GestureBridge Computer Command Executor Module
Translates recognized hand gestures into Windows desktop interactions:
mouse movements, drag-and-drop, mouse clicks, keyboard presentation navigation,
and system volume adjustments.
"""

import time
import threading
from collections import deque
from typing import Optional, Tuple, Dict, Any, List

import pyautogui

# Ensure zero delay for fluid real-time cursor tracking
pyautogui.PAUSE = 0.0
pyautogui.FAILSAFE = True

# Optional pycaw integration for Windows Volume
try:
    from ctypes import cast, POINTER
    from comtypes import CLSCTX_ALL
    from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
    PYCAW_AVAILABLE = True
except Exception:
    PYCAW_AVAILABLE = False


class CommandExecutor:
    """
    Executes native desktop commands safely with drag-and-drop tracking,
    custom action mapping, rate-limiting, and an audit log.
    """
    def __init__(self, drag_hold_threshold: float = 0.28):
        self.lock = threading.Lock()
        self.screen_width, self.screen_height = pyautogui.size()
        self.control_enabled = False
        self.emergency_stopped = False
        self.drag_hold_threshold = drag_hold_threshold

        # Drag state
        self.is_dragging = False
        self.pinch_start_time: Optional[float] = None
        self.last_drag_click_time = 0.0

        # Activity log (recent 50 events)
        self.activity_log = deque(maxlen=50)

        # Pycaw volume endpoint initialization (lazy)
        self._volume_endpoint = None
        self._init_audio_endpoint()

    def _init_audio_endpoint(self):
        if PYCAW_AVAILABLE:
            try:
                devices = AudioUtilities.GetSpeakers()
                interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
                self._volume_endpoint = cast(interface, POINTER(IAudioEndpointVolume))
            except Exception:
                self._volume_endpoint = None

    def enable_control(self, enabled: bool = True):
        with self.lock:
            self.control_enabled = enabled
            if enabled:
                self.emergency_stopped = False
            else:
                self._release_held_keys()
            self.log_event("CONTROL_STATE_CHANGED", f"Control enabled: {enabled}")

    def emergency_stop(self):
        """Immediately disables computer control and releases any held keys."""
        with self.lock:
            self.control_enabled = False
            self.emergency_stopped = True
            self._release_held_keys()
            self.log_event("EMERGENCY_STOP", "All computer controls terminated immediately.")

    def _release_held_keys(self):
        self.is_dragging = False
        self.pinch_start_time = None
        try:
            pyautogui.mouseUp(button='left')
            pyautogui.mouseUp(button='right')
        except Exception:
            pass

    def log_event(self, action: str, details: str = ""):
        event = {
            "timestamp": time.time(),
            "time_str": time.strftime("%H:%M:%S"),
            "action": action,
            "details": details
        }
        self.activity_log.append(event)

    def move_cursor(self, x: int, y: int):
        """Moves cursor to absolute screen coordinates."""
        if not self.control_enabled or self.emergency_stopped:
            return

        try:
            cx = max(6, min(self.screen_width - 7, x))
            cy = max(6, min(self.screen_height - 7, y))
            pyautogui.moveTo(cx, cy)
        except Exception as e:
            if "fail" in str(e).lower():
                self.emergency_stop()
                self.log_event("FAILSAFE_TRIGGERED", "Screen corner failsafe engaged.")

    def handle_pinch_drag(self, is_pinching: bool, cursor_pos: Optional[Tuple[int, int]] = None):
        """
        Intelligent Pinch Handler:
        - Quick tap pinch (< threshold): Single Left Click.
        - Held pinch (> threshold): Mouse Down (Drag-and-Drop) until released.
        """
        if not self.control_enabled or self.emergency_stopped:
            return

        now = time.time()

        if is_pinching:
            if self.pinch_start_time is None:
                self.pinch_start_time = now

            hold_duration = now - self.pinch_start_time
            if hold_duration >= self.drag_hold_threshold and not self.is_dragging:
                self.is_dragging = True
                try:
                    pyautogui.mouseDown(button='left')
                    self.log_event("DRAG_START", "Left button held (Dragging)")
                except Exception:
                    pass

            if cursor_pos:
                self.move_cursor(cursor_pos[0], cursor_pos[1])

        else:
            if self.is_dragging:
                self.is_dragging = False
                try:
                    pyautogui.mouseUp(button='left')
                    self.log_event("DRAG_END", "Left button released (Dropped)")
                except Exception:
                    pass
            elif self.pinch_start_time is not None:
                duration = now - self.pinch_start_time
                if duration < self.drag_hold_threshold and (now - self.last_drag_click_time) > 0.4:
                    self.click_left()
                    self.last_drag_click_time = now

            self.pinch_start_time = None

    def click_left(self):
        """Executes a left mouse click."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.click()
            self.log_event("LEFT_CLICK", "Left mouse click dispatched")
        except Exception:
            pass

    def double_click(self):
        """Executes a double mouse click."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.doubleClick()
            self.log_event("DOUBLE_CLICK", "Double click dispatched")
        except Exception:
            pass

    def click_right(self):
        """Executes a right mouse click."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.rightClick()
            self.log_event("RIGHT_CLICK", "Right mouse click dispatched")
        except Exception:
            pass

    def next_slide(self):
        """Dispatches Next Slide (Right Arrow key)."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.press('right')
            self.log_event("NEXT_SLIDE", "Pressed Right Arrow (Next slide)")
        except Exception:
            pass

    def prev_slide(self):
        """Dispatches Previous Slide (Left Arrow key)."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.press('left')
            self.log_event("PREV_SLIDE", "Pressed Left Arrow (Previous slide)")
        except Exception:
            pass

    def start_slideshow(self):
        """Dispatches Start Slideshow (F5 key)."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.press('f5')
            self.log_event("START_SLIDESHOW", "Pressed F5 (Start Presentation)")
        except Exception:
            pass

    def volume_up(self, step: int = 2):
        """Increases Windows system volume."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            for _ in range(step):
                pyautogui.press('volumeup')
            self.log_event("VOLUME_UP", f"Increased volume by {step * 2}%")
        except Exception:
            pass

    def volume_down(self, step: int = 2):
        """Decreases Windows system volume."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            for _ in range(step):
                pyautogui.press('volumedown')
            self.log_event("VOLUME_DOWN", f"Decreased volume by {step * 2}%")
        except Exception:
            pass

    def mute_volume(self):
        """Toggles system audio mute."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.press('volumemute')
            self.log_event("MUTE_VOLUME", "Toggled audio mute")
        except Exception:
            pass

    def switch_window(self):
        """Dispatches Alt+Tab window switcher."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.hotkey('alt', 'tab')
            self.log_event("SWITCH_WINDOW", "Dispatched Alt+Tab")
        except Exception:
            pass

    def copy(self):
        """Dispatches Ctrl+C copy command."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.hotkey('ctrl', 'c')
            self.log_event("COPY", "Dispatched Ctrl+C")
        except Exception:
            pass

    def paste(self):
        """Dispatches Ctrl+V paste command."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.hotkey('ctrl', 'v')
            self.log_event("PASTE", "Dispatched Ctrl+V")
        except Exception:
            pass

    def screenshot(self):
        """Dispatches Windows Snipping Tool (Win+Shift+S)."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.hotkey('win', 'shift', 's')
            self.log_event("SCREENSHOT", "Dispatched Win+Shift+S")
        except Exception:
            pass

    def play_pause(self):
        """Toggles multimedia playback."""
        if not self.control_enabled or self.emergency_stopped:
            return
        try:
            pyautogui.press('playpause')
            self.log_event("PLAY_PAUSE", "Toggled media play/pause")
        except Exception:
            pass

    def execute_action(self, action: str, cursor_pos: Optional[Tuple[int, int]] = None, is_pinching: bool = False):
        """
        Dispatches action command based on action identifier.
        """
        if action == "MOVE_CURSOR" and cursor_pos:
            self.move_cursor(cursor_pos[0], cursor_pos[1])
        elif action == "LEFT_CLICK_DRAG":
            self.handle_pinch_drag(is_pinching, cursor_pos)
        elif action == "LEFT_CLICK":
            self.click_left()
        elif action == "DOUBLE_CLICK":
            self.double_click()
        elif action == "RIGHT_CLICK":
            self.click_right()
        elif action == "NEXT_SLIDE":
            self.next_slide()
        elif action == "PREV_SLIDE":
            self.prev_slide()
        elif action == "VOLUME_UP":
            self.volume_up()
        elif action == "VOLUME_DOWN":
            self.volume_down()
        elif action == "MUTE_VOLUME":
            self.mute_volume()
        elif action == "START_SLIDESHOW":
            self.start_slideshow()
        elif action == "SWITCH_WINDOW":
            self.switch_window()
        elif action == "COPY":
            self.copy()
        elif action == "PASTE":
            self.paste()
        elif action == "SCREENSHOT":
            self.screenshot()
        elif action == "PLAY_PAUSE":
            self.play_pause()
        elif action == "PAUSE_CONTROLS":
            self.enable_control(False)
            self.log_event("PAUSE_CONTROLS", "Controls paused via Open Palm gesture")

    def get_recent_logs(self) -> List[Dict[str, Any]]:
        return list(self.activity_log)
