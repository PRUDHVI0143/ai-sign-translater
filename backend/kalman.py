"""
GestureBridge Cursor Stabilization Filters
Provides both a 2D Kinematic Kalman Filter and the Industry-Standard 1 Euro Filter (CHI 2012)
specifically engineered for human-computer hand tracking with zero perceptible lag and maximum tremor suppression.
"""

import time
import math
import numpy as np
from typing import Tuple, Optional


class OneEuroFilter:
    """
    1 Euro Filter (Casiez, Roussel, Vogel - CHI 2012).
    Adaptive low-pass filter specifically designed for noisy human motion tracking.
    Uses low cutoff at low velocities (tremor elimination) and high cutoff at high velocities (zero lag).
    """
    def __init__(self, min_cutoff: float = 1.0, beta: float = 0.02, d_cutoff: float = 1.0):
        self.min_cutoff = min_cutoff
        self.beta = beta
        self.d_cutoff = d_cutoff
        self.x_prev: Optional[float] = None
        self.dx_prev: float = 0.0
        self.t_prev: Optional[float] = None

    def reset(self):
        self.x_prev = None
        self.dx_prev = 0.0
        self.t_prev = None

    def _alpha(self, cutoff: float, dt: float) -> float:
        tau = 1.0 / (2.0 * math.pi * cutoff)
        return 1.0 / (1.0 + tau / dt)

    def filter(self, x: float, t: Optional[float] = None) -> float:
        t = t if t is not None else time.time()
        if self.t_prev is None or self.x_prev is None:
            self.x_prev = x
            self.t_prev = t
            return x

        dt = max(0.001, min(0.2, t - self.t_prev))
        self.t_prev = t

        # Discrete derivative of input
        dx = (x - self.x_prev) / dt
        a_d = self._alpha(self.d_cutoff, dt)
        edx = self.dx_prev + a_d * (dx - self.dx_prev)
        self.dx_prev = edx

        # Dynamic cutoff frequency based on velocity
        cutoff = self.min_cutoff + self.beta * abs(edx)
        a = self._alpha(cutoff, dt)
        x_hat = self.x_prev + a * (x - self.x_prev)
        self.x_prev = x_hat
        return x_hat


class KalmanCursorFilter:
    """
    2D Kinematic Kalman Filter tracking Position (x, y) and Velocity (vx, vy).
    State vector: x = [pos_x, pos_y, vel_x, vel_y]^T
    Enhanced with dynamic innovation covariance and speed gating.
    """
    def __init__(self, process_noise: float = 25.0, measurement_noise: float = 1.8):
        self.process_noise = process_noise
        self.measurement_noise = measurement_noise

        self.x = np.zeros((4, 1), dtype=np.float64)
        self.P = np.eye(4, dtype=np.float64) * 10.0

        # Measurement matrix H: observe position [x, y]
        self.H = np.array([
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0]
        ], dtype=np.float64)

        self.last_time: Optional[float] = None
        self.is_initialized = False

        # Internal 1 Euro filters for auxiliary micro-jitter suppression
        self.oe_x = OneEuroFilter(min_cutoff=0.9, beta=0.03)
        self.oe_y = OneEuroFilter(min_cutoff=0.9, beta=0.03)

    def reset(self):
        self.x = np.zeros((4, 1), dtype=np.float64)
        self.P = np.eye(4, dtype=np.float64) * 10.0
        self.last_time = None
        self.is_initialized = False
        self.oe_x.reset()
        self.oe_y.reset()

    def update(self, measured_x: float, measured_y: float) -> Tuple[float, float, float, float]:
        """
        Runs prediction and update cycles.
        Returns: (smoothed_x, smoothed_y, vel_x, vel_y)
        """
        now = time.time()

        if not self.is_initialized or self.last_time is None:
            self.x = np.array([[measured_x], [measured_y], [0.0], [0.0]], dtype=np.float64)
            self.last_time = now
            self.is_initialized = True
            return measured_x, measured_y, 0.0, 0.0

        dt = max(0.001, min(0.1, now - self.last_time))
        self.last_time = now

        # 1. State Transition Matrix F
        F = np.array([
            [1.0, 0.0,  dt, 0.0],
            [0.0, 1.0, 0.0,  dt],
            [0.0, 0.0, 1.0, 0.0],
            [0.0, 0.0, 0.0, 1.0]
        ], dtype=np.float64)

        # 2. Continuous White Noise Acceleration Model Process Noise Q
        q = self.process_noise
        dt2 = (dt ** 2) / 2.0
        dt3 = (dt ** 3) / 3.0
        dt4 = (dt ** 4) / 4.0
        Q = np.array([
            [dt4 * q,     0.0, dt3 * q,     0.0],
            [    0.0, dt4 * q,     0.0, dt3 * q],
            [dt3 * q,     0.0, dt2 * q,     0.0],
            [    0.0, dt3 * q,     0.0, dt2 * q]
        ], dtype=np.float64)

        # PREDICT
        x_pred = F @ self.x
        P_pred = (F @ self.P @ F.T) + Q

        # Innovation distance
        dist = np.hypot(measured_x - x_pred[0, 0], measured_y - x_pred[1, 0])

        # Adaptive R
        if dist < 5.0:
            adaptive_r = self.measurement_noise * 2.8
        elif dist > 30.0:
            adaptive_r = max(0.5, self.measurement_noise * 0.4)
        else:
            adaptive_r = self.measurement_noise

        R_adaptive = np.eye(2, dtype=np.float64) * (adaptive_r ** 2)

        # UPDATE
        z = np.array([[measured_x], [measured_y]], dtype=np.float64)
        y = z - (self.H @ x_pred)
        S = (self.H @ P_pred @ self.H.T) + R_adaptive
        K = P_pred @ self.H.T @ np.linalg.inv(S)

        self.x = x_pred + (K @ y)
        self.P = (np.eye(4, dtype=np.float64) - (K @ self.H)) @ P_pred

        # Auxiliary 1-Euro smoothing on output to completely suppress micro-tremor
        smooth_x = self.oe_x.filter(float(self.x[0, 0]), now)
        smooth_y = self.oe_y.filter(float(self.x[1, 0]), now)
        vel_x = float(self.x[2, 0])
        vel_y = float(self.x[3, 0])

        return smooth_x, smooth_y, vel_x, vel_y
