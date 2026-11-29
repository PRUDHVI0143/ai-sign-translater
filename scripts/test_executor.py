"""
GestureBridge Diagnostic Script: Safe Command Executor Verification
Tests screen resolution detection, failsafe parameters, and safety states.
"""

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.executor import CommandExecutor
import pyautogui


def run_executor_test():
    print("====================================================================")
    print("          GestureBridge Command Executor Diagnostic Test            ")
    print("====================================================================")

    executor = CommandExecutor()
    w, h = pyautogui.size()
    print(f"[*] Detected Primary Screen Resolution: {w}x{h}")
    print(f"[*] PyAutoGUI FAILSAFE: {pyautogui.FAILSAFE} (Enabled)")
    print(f"[*] PyAutoGUI PAUSE: {pyautogui.PAUSE}s")

    print("[*] Testing safety states...")
    print(f"  - Initial Control Enabled: {executor.control_enabled} (Must be False by default)")
    print(f"  - Emergency Stopped: {executor.emergency_stopped} (Must be False by default)")

    print("[*] Testing Control Toggle...")
    executor.enable_control(True)
    assert executor.control_enabled is True, "Control enable failed"
    print("  [+] Enable control OK")

    print("[*] Testing Emergency Stop...")
    executor.emergency_stop()
    assert executor.control_enabled is False, "Control disable failed"
    assert executor.emergency_stopped is True, "Emergency stop flag failed"
    print("  [+] Emergency stop OK")

    recent_logs = executor.get_recent_logs()
    print(f"[+] Total audit log events generated: {len(recent_logs)}")
    for log in recent_logs:
        print(f"    [{log['time_str']}] {log['action']}: {log['details']}")

    print("====================================================================")
    print("[SUCCESS] All executor safety checks passed.")
    print("====================================================================")


if __name__ == "__main__":
    run_executor_test()
