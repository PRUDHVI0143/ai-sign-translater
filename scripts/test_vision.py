"""
GestureBridge Diagnostic Script: Vision & Hand Tracking Verification
Tests OpenCV camera acquisition and MediaPipe 21-landmark detection.
"""

import os
import sys
import time

# Ensure backend package can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.camera import CameraStream
from backend.tracker import HandTracker
from backend.recognizer import GestureRecognizer


def run_diagnostics(frames_to_test: int = 15):
    print("====================================================================")
    print("      GestureBridge Vision & Hand Tracking Diagnostic Test          ")
    print("====================================================================")

    camera = CameraStream(camera_index=0, width=640, height=480)
    camera.start()
    time.sleep(0.6)  # Warmup period for physical webcam capture

    tracker = HandTracker(max_num_hands=1)
    recognizer = GestureRecognizer()

    print(f"[*] Camera initialized: {'Synthetic Simulator' if camera.is_synthetic else 'Physical Webcam'}")
    print("[*] Processing sample frames...")

    success_count = 0
    start_time = time.time()

    for i in range(frames_to_test):
        time.sleep(0.04)
        ret, frame = camera.read()
        if not ret or frame is None:
            continue

        success_count += 1
        detections = tracker.process(frame)
        if detections:
            hand = detections[0]
            gesture_res = recognizer.recognize(hand.landmarks)
            print(f" Frame {i+1:02d}: Hand Detected ({hand.handedness}) | Gesture: {gesture_res.gesture} | Conf: {gesture_res.confidence:.2f} | Action: {gesture_res.action}")
        else:
            print(f" Frame {i+1:02d}: Frame captured OK (Searching for hand)")

    elapsed = time.time() - start_time
    camera.stop()

    print("--------------------------------------------------------------------")
    print(f"[+] Diagnostic complete: {success_count}/{frames_to_test} frames processed in {elapsed:.2f}s ({success_count/elapsed:.1f} FPS)")
    print("====================================================================")


if __name__ == "__main__":
    run_diagnostics()
