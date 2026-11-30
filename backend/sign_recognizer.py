"""
GestureBridge Sign Language Recognition & Learning Evaluation Engine
Performs real-time ASL fingerspelling classification (A-Z), numbers (1-5),
core word/phrase detection, and computes target similarity scores with
corrective posture feedback for learners.
"""

import os
import json
import math
import time
from typing import List, Dict, Any, Optional, Tuple
from collections import deque
from backend.asl_data import ASL_DICTIONARY

CUSTOM_SIGNS_PATH = os.path.join(os.path.dirname(__file__), "custom_signs.json")


def dist2d(p1: Dict[str, Any], p2: Dict[str, Any]) -> float:
    """Euclidean distance in 2D image coordinates."""
    dx = p1.get("x", 0.0) - p2.get("x", 0.0)
    dy = p1.get("y", 0.0) - p2.get("y", 0.0)
    return math.hypot(dx, dy)


def dist3d(p1: Dict[str, Any], p2: Dict[str, Any]) -> float:
    """Euclidean distance in 3D coordinates."""
    dx = p1.get("x", 0.0) - p2.get("x", 0.0)
    dy = p1.get("y", 0.0) - p2.get("y", 0.0)
    dz = p1.get("z", 0.0) - p2.get("z", 0.0)
    return math.sqrt(dx * dx + dy * dy + dz * dz)


def vec3(a: Dict[str, Any], b: Dict[str, Any]) -> Tuple[float, float, float]:
    """3D vector from point a to point b."""
    return (
        b.get("x", 0.0) - a.get("x", 0.0),
        b.get("y", 0.0) - a.get("y", 0.0),
        b.get("z", 0.0) - a.get("z", 0.0),
    )


def cosine3d(v1: Tuple[float, float, float], v2: Tuple[float, float, float]) -> float:
    """Cosine similarity in [-1, 1] between two 3D vectors."""
    mag1 = math.sqrt(v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2])
    mag2 = math.sqrt(v2[0] * v2[0] + v2[1] * v2[1] + v2[2] * v2[2])
    if mag1 * mag2 < 1e-8:
        return 0.0
    dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]
    return max(-1.0, min(1.0, dot / (mag1 * mag2)))


def angle_between_vectors(v1: Tuple[float, float], v2: Tuple[float, float]) -> float:
    """Calculates angle in degrees between two 2D vectors."""
    dot = v1[0] * v2[0] + v1[1] * v2[1]
    mag1 = math.hypot(v1[0], v1[1])
    mag2 = math.hypot(v2[0], v2[1])
    if mag1 * mag2 == 0:
        return 0.0
    cosine = max(-1.0, min(1.0, dot / (mag1 * mag2)))
    return math.degrees(math.acos(cosine))


class SignResult:
    """Represents the recognition and learning feedback for a single frame."""
    def __init__(
        self,
        sign: str = "NONE",
        confidence: float = 0.0,
        category: str = "unknown",
        name: str = "No Hand Detected",
        description: str = "",
        finger_states: Optional[Dict[str, bool]] = None,
        learning_target: Optional[str] = None,
        learning_match_score: int = 0,
        learning_feedback: Optional[List[str]] = None,
        is_held_stable: bool = False
    ):
        self.sign = sign
        self.confidence = confidence
        self.category = category
        self.name = name
        self.description = description
        self.finger_states = finger_states or {}
        self.learning_target = learning_target
        self.learning_match_score = learning_match_score
        self.learning_feedback = learning_feedback or []
        self.is_held_stable = is_held_stable

    def to_dict(self) -> Dict[str, Any]:
        return {
            "sign": self.sign,
            "confidence": round(self.confidence, 2),
            "category": self.category,
            "name": self.name,
            "description": self.description,
            "finger_states": self.finger_states,
            "learning_target": self.learning_target,
            "learning_match_score": self.learning_match_score,
            "learning_feedback": self.learning_feedback,
            "is_held_stable": self.is_held_stable
        }


class SignLanguageEngine:
    """
    Robust rule-based and 3D-geometric ASL recognition engine.
    Uses orientation-invariant joint-cosine straightness, normalized palm distances,
    and temporal consensus smoothing for fingerspelling, numbers, and learning feedback.
    """
    def __init__(self, history_len: int = 8, motion_len: int = 18):
        self.history = deque(maxlen=history_len)
        self.motion_history = deque(maxlen=motion_len)
        self.recent_vectors = deque(maxlen=15)
        self.target_sign: Optional[str] = "A"
        self.hold_start_time: Optional[float] = None
        self.hold_duration_required = 1.0
        self.last_validated_sign: Optional[str] = None
        self.custom_signs: Dict[str, List[float]] = self._load_custom_signs()

    def _load_custom_signs(self) -> Dict[str, List[float]]:
        try:
            if os.path.exists(CUSTOM_SIGNS_PATH):
                with open(CUSTOM_SIGNS_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, dict):
                        return data
        except Exception:
            pass
        return {}

    def _persist_custom_signs(self):
        try:
            with open(CUSTOM_SIGNS_PATH, "w", encoding="utf-8") as f:
                json.dump(self.custom_signs, f, indent=2)
        except Exception as e:
            print(f"[SignLanguageEngine] Failed to save custom signs: {e}")

    def _normalize_pose_vector(self, landmarks: List[Dict[str, Any]]) -> List[float]:
        """Builds a wrist-centered, palm-scale-normalized 63-D vector for custom sign matching."""
        wrist = landmarks[0]
        palm_scale = max(0.01, dist3d(wrist, landmarks[9]))
        vec: List[float] = []
        for lm in landmarks[:21]:
            vec.append((lm.get("x", 0.0) - wrist.get("x", 0.0)) / palm_scale)
            vec.append((lm.get("y", 0.0) - wrist.get("y", 0.0)) / palm_scale)
            vec.append((lm.get("z", 0.0) - wrist.get("z", 0.0)) / palm_scale)
        return vec

    def save_custom_sign(self, name: str, landmarks: List[Dict[str, Any]]) -> bool:
        if not name or not landmarks or len(landmarks) < 21:
            return False
        clean_name = name.strip().upper().replace(" ", "_")
        if len(self.recent_vectors) >= 3:
            n = len(self.recent_vectors)
            dim = len(self.recent_vectors[0])
            avg_vec = [
                sum(vec[i] for vec in self.recent_vectors) / n
                for i in range(dim)
            ]
            self.custom_signs[clean_name] = avg_vec
        else:
            self.custom_signs[clean_name] = self._normalize_pose_vector(landmarks)
        self._persist_custom_signs()
        return True

    def delete_custom_sign(self, name: str) -> bool:
        clean_name = name.strip().upper().replace(" ", "_")
        if clean_name in self.custom_signs:
            del self.custom_signs[clean_name]
            self._persist_custom_signs()
            return True
        return False

    def _match_custom_sign(self, landmarks: List[Dict[str, Any]]) -> Optional[Tuple[str, float]]:
        if not self.custom_signs:
            return None
        v = self._normalize_pose_vector(landmarks)
        mag_v = math.sqrt(sum(x * x for x in v))
        if mag_v < 1e-6:
            return None
        best_name, best_sim = None, 0.0
        for name, tmpl in self.custom_signs.items():
            if len(tmpl) != len(v):
                continue
            mag_t = math.sqrt(sum(x * x for x in tmpl))
            if mag_t < 1e-6:
                continue
            sim = sum(a * b for a, b in zip(v, tmpl)) / (mag_v * mag_t)
            if sim > best_sim:
                best_sim = sim
                best_name = name
        if best_name and best_sim >= 0.92:
            return best_name, min(0.98, best_sim)
        return None

    def set_learning_target(self, target: str):
        """Sets the active sign for practice / learning evaluation."""
        if target.upper() in ASL_DICTIONARY:
            self.target_sign = target.upper()
            self.hold_start_time = None

    def _finger_straightness(self, landmarks: List[Dict[str, Any]], base_idx: int) -> Tuple[float, float, bool]:
        """
        Computes (joint_cosine, wrist_tip_vs_pip_ratio, is_extended) for a finger
        using 3D joint vectors so detection works regardless of hand tilt.
        """
        wrist = landmarks[0]
        mcp = landmarks[base_idx]
        pip = landmarks[base_idx + 1]
        dip = landmarks[base_idx + 2]
        tip = landmarks[base_idx + 3]

        c1 = cosine3d(vec3(mcp, pip), vec3(pip, dip))
        c2 = cosine3d(vec3(pip, dip), vec3(dip, tip))
        straight_cos = 0.5 * (c1 + c2)

        d_tip_wrist = dist3d(tip, wrist)
        d_pip_wrist = max(1e-4, dist3d(pip, wrist))
        wrist_ratio = d_tip_wrist / d_pip_wrist

        is_ext = straight_cos > 0.58 and wrist_ratio > 1.08
        return straight_cos, wrist_ratio, is_ext

    def _extract_features(self, landmarks: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Extracts scale- and tilt-invariant 3D geometric features from 21 hand landmarks.
        """
        wrist = landmarks[0]
        middle_mcp = landmarks[9]
        palm_scale = max(0.01, dist3d(wrist, middle_mcp))

        # 3D straightness + extension for index(5), middle(9), ring(13), pinky(17)
        idx_cos, idx_wratio, index_ext = self._finger_straightness(landmarks, 5)
        mid_cos, mid_wratio, middle_ext = self._finger_straightness(landmarks, 9)
        rng_cos, rng_wratio, ring_ext = self._finger_straightness(landmarks, 13)
        pnk_cos, pnk_wratio, pinky_ext = self._finger_straightness(landmarks, 17)

        # Thumb straightness & opposition distances
        thumb_cos = cosine3d(vec3(landmarks[2], landmarks[3]), vec3(landmarks[3], landmarks[4]))
        d_thumb_pinky = dist3d(landmarks[4], landmarks[17]) / palm_scale
        d_thumb_index_mcp = dist3d(landmarks[4], landmarks[5]) / palm_scale
        d_thumb_middle_mcp = dist3d(landmarks[4], landmarks[9]) / palm_scale
        d_thumb_ring_mcp = dist3d(landmarks[4], landmarks[13]) / palm_scale
        thumb_ext = (thumb_cos > 0.30 and d_thumb_index_mcp > 0.48) or d_thumb_pinky > 1.02

        # 3D Palm Orientation (Stewart Parameter 2: cross product of wrist->index_mcp & wrist->pinky_mcp)
        v_wi = vec3(wrist, landmarks[5])
        v_wp = vec3(wrist, landmarks[17])
        nx = v_wi[1] * v_wp[2] - v_wi[2] * v_wp[1]
        ny = v_wi[2] * v_wp[0] - v_wi[0] * v_wp[2]
        nz = v_wi[0] * v_wp[1] - v_wi[1] * v_wp[0]
        n_mag = max(1e-6, math.sqrt(nx * nx + ny * ny + nz * nz))
        nx, ny, nz = nx / n_mag, ny / n_mag, nz / n_mag
        if abs(nz) >= max(abs(nx), abs(ny)):
            palm_orientation = "forward_or_inward"
        elif abs(ny) > abs(nx):
            palm_orientation = "down" if ny > 0 else "up"
        else:
            palm_orientation = "sideways"

        # Signing space location (Stewart Parameter 3)
        wrist_y = wrist.get("y", 0.5)
        location_zone = "high" if wrist_y < 0.35 else ("low" if wrist_y > 0.72 else "neutral")

        # Knuckle-relative ratios (useful for hooked 'X' and 'E')
        index_ratio = dist3d(landmarks[8], landmarks[5]) / max(0.001, dist3d(landmarks[6], landmarks[5]))
        middle_ratio = dist3d(landmarks[12], landmarks[9]) / max(0.001, dist3d(landmarks[10], landmarks[9]))

        # Directional orientation of index & middle (upright vs horizontal vs downward)
        dx_index = landmarks[8]["x"] - landmarks[5]["x"]
        dy_index = landmarks[8]["y"] - landmarks[5]["y"]
        index_up = dy_index < -0.04 and abs(dy_index) >= abs(dx_index) * 0.65
        index_horizontal = abs(dx_index) > abs(dy_index) * 1.15
        index_down = dy_index > 0.05 and abs(dy_index) >= abs(dx_index) * 0.7
        thumb_down = (landmarks[4]["y"] - landmarks[2]["y"]) > 0.035

        dx_middle = landmarks[12]["x"] - landmarks[9]["x"]
        dy_middle = landmarks[12]["y"] - landmarks[9]["y"]
        middle_horizontal = abs(dx_middle) > abs(dy_middle) * 1.1

        # Thumb-index 2D angle (for 'L' ~90 deg)
        v_index = (dx_index, dy_index)
        v_thumb = (landmarks[4]["x"] - landmarks[2]["x"], landmarks[4]["y"] - landmarks[2]["y"])
        thumb_index_angle = angle_between_vectors(v_index, v_thumb)

        # Spread & pinch metrics
        index_middle_spread = dist3d(landmarks[8], landmarks[12]) / palm_scale
        index_middle_pip_spread = dist3d(landmarks[6], landmarks[10]) / palm_scale
        pinch_index = dist3d(landmarks[4], landmarks[8]) / palm_scale
        pinch_middle = dist3d(landmarks[4], landmarks[12]) / palm_scale
        pinch_ring = dist3d(landmarks[4], landmarks[16]) / palm_scale
        pinch_pinky = dist3d(landmarks[4], landmarks[20]) / palm_scale

        # Crossed-finger check for 'R' (works for both left and right hands)
        tip_vs_pip_ratio = index_middle_spread / max(0.05, index_middle_pip_spread)
        dx_tips = landmarks[12]["x"] - landmarks[8]["x"]
        dx_pips = landmarks[10]["x"] - landmarks[6]["x"]
        fingers_crossed = (dx_tips * dx_pips < 0) or (tip_vs_pip_ratio < 0.72 and index_middle_spread < 0.28)

        return {
            "palm_scale": palm_scale,
            "finger_states": {
                "thumb": thumb_ext,
                "index": index_ext,
                "middle": middle_ext,
                "ring": ring_ext,
                "pinky": pinky_ext
            },
            "index_cos": idx_cos,
            "middle_cos": mid_cos,
            "ring_cos": rng_cos,
            "pinky_cos": pnk_cos,
            "thumb_cos": thumb_cos,
            "index_ratio": index_ratio,
            "middle_ratio": middle_ratio,
            "index_up": index_up,
            "index_horizontal": index_horizontal,
            "index_down": index_down,
            "thumb_down": thumb_down,
            "middle_horizontal": middle_horizontal,
            "palm_orientation": palm_orientation,
            "location_zone": location_zone,
            "thumb_ext": thumb_ext,
            "thumb_index_angle": thumb_index_angle,
            "index_middle_spread": index_middle_spread,
            "fingers_crossed": fingers_crossed,
            "pinch_index": pinch_index,
            "pinch_middle": pinch_middle,
            "pinch_ring": pinch_ring,
            "pinch_pinky": pinch_pinky,
            "d_thumb_index_mcp": d_thumb_index_mcp,
            "d_thumb_middle_mcp": d_thumb_middle_mcp,
            "d_thumb_ring_mcp": d_thumb_ring_mcp,
            "d_thumb_pinky": d_thumb_pinky,
        }

    def _detect_motion_patterns(self) -> Dict[str, bool]:
        """
        Detects Stewart Parameter 4 (Movement) trajectories over recent frames:
        - j_swoop: downward & curved pinky trajectory
        - z_zigzag: horizontal reversal + downward zig-zag of index tip
        - yes_nod: vertical wrist oscillation
        """
        if len(self.motion_history) < 8:
            return {"j_swoop": False, "z_zigzag": False, "yes_nod": False}

        pts = list(self.motion_history)
        pinky_ys = [p["pinky"][1] for p in pts]
        pinky_xs = [p["pinky"][0] for p in pts]
        idx_xs = [p["index"][0] for p in pts]
        idx_ys = [p["index"][1] for p in pts]
        wrist_ys = [p["wrist"][1] for p in pts]

        j_swoop = (max(pinky_ys) - min(pinky_ys) > 0.08) and (max(pinky_xs) - min(pinky_xs) > 0.04)
        z_zigzag = (max(idx_xs) - min(idx_xs) > 0.09) and (max(idx_ys) - min(idx_ys) > 0.06)
        yes_nod = (max(wrist_ys) - min(wrist_ys) > 0.055)
        return {"j_swoop": j_swoop, "z_zigzag": z_zigzag, "yes_nod": yes_nod}

    def classify_sign(
        self,
        feats: Dict[str, Any],
        landmarks: List[Dict[str, Any]],
        motion: Optional[Dict[str, bool]] = None,
        second_hand: Optional[List[Dict[str, Any]]] = None,
        face_box: Optional[Dict[str, float]] = None
    ) -> Tuple[str, float]:
        """
        Orientation-, movement-, and two-hand-aware 5-parameter ASL classifier
        for alphabet (A-Z), numbers (1-10), core phrases, and custom signs.
        """
        motion = motion or {}

        # 0. Check user-recorded custom signs first
        custom_match = self._match_custom_sign(landmarks)
        if custom_match:
            return custom_match

        # 0b. Two-handed signs when both hands are visible
        if second_hand and len(second_hand) >= 21:
            f2 = self._extract_features(second_hand)["finger_states"]
            f1 = feats["finger_states"]
            hands_dist = dist2d(landmarks[0], second_hand[0])
            # HELP: one fist/thumbs-up resting near/above an open palm
            if hands_dist < 0.32:
                if (f1["thumb"] and not f1["index"] and all(f2.values())) or (f2["thumb"] and not f2["index"] and all(f1.values())):
                    return "HELP", 0.93
                # HOW_ARE_YOU: both hands open/curved together
                if sum(f1.values()) >= 4 and sum(f2.values()) >= 4:
                    return "HOW_ARE_YOU", 0.90
                # NICE_TO_MEET_YOU: both index fingers extended near each other
                if f1["index"] and not f1["middle"] and f2["index"] and not f2["middle"]:
                    return "NICE_TO_MEET_YOU", 0.90
        f = feats["finger_states"]
        thumb, index, middle, ring, pinky = f["thumb"], f["index"], f["middle"], f["ring"], f["pinky"]
        angle_ti = feats["thumb_index_angle"]
        spread_im = feats["index_middle_spread"]
        p_index = feats["pinch_index"]
        p_middle = feats["pinch_middle"]
        p_ring = feats["pinch_ring"]
        d_thumb_mcp = feats["d_thumb_index_mcp"]

        ext_count = sum([index, middle, ring, pinky])

        # 1. SPECIAL PHRASES & MULTI-FINGER SIGNS
        if thumb and index and not middle and not ring and pinky:
            return "I_LOVE_YOU", 0.95

        if thumb and index and middle and ring and pinky:
            # Use face anchors (chin vs forehead) to distinguish THANK_YOU / DAD / HELLO
            if face_box:
                mid_tip = landmarks[12]
                thumb_tip = landmarks[4]
                cx = face_box["center_x"]
                fw = max(0.12, face_box["w"])
                chin_y = face_box["chin_y"]
                forehead_y = face_box["forehead_y"]
                if abs(mid_tip.get("x", 0.5) - cx) < fw * 1.1 and abs(mid_tip.get("y", 0.5) - chin_y) < 0.16:
                    return "THANK_YOU", 0.94
                if abs(thumb_tip.get("x", 0.5) - cx) < fw * 1.1 and abs(thumb_tip.get("y", 0.5) - forehead_y) < 0.14:
                    return "DAD", 0.91
            return "HELLO", 0.92

        # 2. THREE (ASL 3: thumb + index + middle, ring & pinky curled)
        if thumb and index and middle and not ring and not pinky:
            if not feats["index_down"] and not feats["index_horizontal"]:
                if spread_im >= 0.30:
                    return "THREE", 0.91

        # 3. ALPHABET & ORIENTATION-AWARE LETTERS
        if thumb and not index and not middle and not ring and pinky:
            return "Y", 0.95

        # G: Index + thumb pointing horizontally
        if index and not middle and not ring and not pinky and feats["index_horizontal"]:
            if thumb or d_thumb_mcp > 0.45:
                return "G", 0.89

        # H: Index + middle pointing horizontally together
        if index and middle and not ring and not pinky and feats["index_horizontal"] and feats["middle_horizontal"]:
            return "H", 0.90

        # P: K-like handshape pointing downward
        if index and not ring and not pinky and feats["index_down"]:
            if middle or feats["middle_ratio"] > 0.95:
                return "P", 0.88

        # Q: Index + thumb pointing downward (upside-down G)
        if index and not middle and not ring and not pinky and feats["index_down"]:
            if thumb or feats["thumb_down"]:
                return "Q", 0.89

        # L / D / ONE / Z: Index only
        if index and not middle and not ring and not pinky:
            if thumb and (50.0 <= angle_ti <= 135.0):
                return "L", 0.96
            if motion.get("z_zigzag"):
                return "Z", 0.87
            if p_middle < 0.45 or p_ring < 0.45:
                return "D", 0.92
            return "ONE", 0.88

        # I / J: Pinky only (with J swoop movement)
        if not index and not middle and not ring and pinky:
            if motion.get("j_swoop"):
                return "J", 0.87
            return "I", 0.95

        # R / U / V: Index + Middle upright
        if index and middle and not ring and not pinky:
            if feats["fingers_crossed"]:
                return "R", 0.90
            if spread_im >= 0.42:
                return "V", 0.93
            return "U", 0.92

        # SIX: Thumb + Pinky circle, index + middle + ring upright (check before W!)
        if index and middle and ring and not pinky and feats["pinch_pinky"] < 0.42:
            return "SIX", 0.91

        # W: Index + Middle + Ring upright
        if index and middle and ring and not pinky:
            return "W", 0.94

        # B: All 4 fingers upright, thumb tucked across palm
        if index and middle and ring and pinky and not thumb:
            return "B", 0.93

        # F / NINE: Thumb + Index circle, 3 fingers upright
        if not index and middle and ring and pinky and p_index < 0.38:
            return "F", 0.94

        # EIGHT: Thumb + Middle circle, index + ring + pinky upright
        if index and not middle and ring and pinky and p_middle < 0.42:
            return "EIGHT", 0.91

        # SEVEN: Thumb + Ring circle, index + middle + pinky upright
        if index and middle and not ring and pinky and feats["pinch_ring"] < 0.42:
            return "SEVEN", 0.91

        # TEN: Thumbs-up fist (thumb extended upright, 4 fingers curled)
        if thumb and not index and not middle and not ring and not pinky and not feats["thumb_down"]:
            if p_index > 0.50:
                return "TEN", 0.87

        # K: Index upright, middle angled/partially extended, thumb between
        if index and not ring and not pinky and feats["middle_cos"] > 0.25 and feats["middle_ratio"] > 0.95:
            return "K", 0.86

        # Curled / Closed shapes (ext_count == 0)
        if ext_count == 0:
            # O: Fingertips meet thumb tip in a closed loop
            if p_index < 0.34 and p_middle < 0.42 and p_ring < 0.46:
                return "O", 0.91

            # C: Open curved arc
            if 0.34 <= p_index <= 0.95 and thumb:
                return "C", 0.87

            # X: Index hooked (partially bent, others curled)
            if 0.82 < feats["index_ratio"] < 1.25 and not thumb:
                return "X", 0.86

            # E: Fingertips tightly curled down, thumb tucked under fingertips
            if not thumb and feats["d_thumb_middle_mcp"] < 0.45 and p_index < 0.55:
                return "E", 0.86

            # M / N / T: Thumb tucked beneath 3, 2, or 1 curled fingers (Stewart manual alphabet)
            d_ring = feats["d_thumb_ring_mcp"]
            d_pinky = feats["d_thumb_pinky"]
            if not thumb:
                if d_pinky < 0.52 and d_ring < 0.44:
                    return "M", 0.86
                if d_ring < 0.46 and feats["d_thumb_middle_mcp"] < 0.42:
                    return "N", 0.86
                if d_thumb_mcp < 0.36 and feats["d_thumb_middle_mcp"] < 0.46:
                    return "T", 0.85

            # YES: S-fist nodding vertically
            if motion.get("yes_nod"):
                return "YES", 0.86

            # S vs A: Fist with thumb across front (S) vs upright beside index (A)
            if d_thumb_mcp < 0.50:
                return "S", 0.88
            return "A", 0.90

        return "UNKNOWN", 0.40

    def evaluate_learning(
        self,
        target: str,
        feats: Dict[str, Any],
        detected_sign: str,
        detected_conf: float,
        landmarks: Optional[List[Dict[str, Any]]] = None,
        face_box: Optional[Dict[str, float]] = None
    ) -> Tuple[int, List[str]]:
        """
        Compares user's current hand pose to the target learning sign.
        Returns (match_score [0-100], feedback_tips).
        """
        target = target.upper()
        if target not in ASL_DICTIONARY:
            return 0, ["Select a valid target sign to practice."]

        target_info = ASL_DICTIONARY[target]
        expected_f = target_info.get("finger_states", {})
        actual_f = feats["finger_states"]

        score = 0
        tips = []

        # 1. Base Finger State Evaluation (50 points max: 10 per finger)
        for finger in ["thumb", "index", "middle", "ring", "pinky"]:
            exp = expected_f.get(finger, False)
            act = actual_f.get(finger, False)
            if exp == act:
                score += 10
            elif exp and not act:
                tips.append(f"Extend your {finger} finger.")
            else:
                tips.append(f"Curl your {finger} finger into your palm.")

        # 2. Geometric Precision (50 points max)
        geo_score = 0

        if target == "L":
            angle = feats["thumb_index_angle"]
            if 68.0 <= angle <= 112.0:
                geo_score += 40
            elif 50.0 <= angle <= 130.0:
                geo_score += 25
                tips.append("Adjust thumb angle closer to a 90° right angle.")
            else:
                tips.append("Make an 'L' shape with thumb and index at a right angle.")
            if feats["index_up"]:
                geo_score += 10

        elif target in ("V", "PEACE", "TWO"):
            spread = feats["index_middle_spread"]
            if spread >= 0.40:
                geo_score += 40
            else:
                geo_score += 20
                tips.append("Spread your index and middle fingers slightly apart.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "THREE":
            if actual_f["thumb"] and actual_f["index"] and actual_f["middle"]:
                geo_score += 40
            else:
                tips.append("Extend your thumb, index, and middle fingers together.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target in ("FOUR", "B", "STOP"):
            if actual_f["index"] and actual_f["middle"] and actual_f["ring"] and actual_f["pinky"]:
                geo_score += 35
            if not actual_f["thumb"]:
                geo_score += 15
            else:
                tips.append("Fold your thumb across your palm.")

        elif target in ("FIVE", "HELLO", "PLEASE", "HI", "BYE", "HOW_ARE_YOU", "FINE", "GOOD_MORNING", "MOM", "DAD", "THANK_YOU", "HAPPY", "SAD", "EXCITED", "WHAT"):
            if all(actual_f[k] for k in ["thumb", "index", "middle", "ring", "pinky"]):
                geo_score += 40
                if target in ("THANK_YOU", "MOM") and face_box and landmarks:
                    mid_y = landmarks[12].get("y", 0.5)
                    if abs(mid_y - face_box["chin_y"]) < 0.20:
                        geo_score += 10
                    else:
                        geo_score += 5
                        tips.append("Bring your fingertips closer to your chin/lips.")
                elif target == "DAD" and face_box and landmarks:
                    thumb_y = landmarks[4].get("y", 0.5)
                    if abs(thumb_y - face_box["forehead_y"]) < 0.18:
                        geo_score += 10
                    else:
                        geo_score += 5
                        tips.append("Tap your thumb near your forehead.")
                else:
                    geo_score += 10

        elif target in ("ONE", "NICE_TO_MEET_YOU", "WHO", "WHERE"):
            if actual_f["index"] and not actual_f["middle"] and not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 40
            if not actual_f["thumb"]:
                geo_score += 10

        elif target == "SIX":
            if feats["pinch_pinky"] < 0.44:
                geo_score += 35
            else:
                tips.append("Touch your thumb tip to your pinky tip.")
            if actual_f["index"] and actual_f["middle"] and actual_f["ring"]:
                geo_score += 15

        elif target == "SEVEN":
            if feats["pinch_ring"] < 0.44:
                geo_score += 35
            else:
                tips.append("Touch your thumb tip to your ring finger tip.")
            if actual_f["index"] and actual_f["middle"] and actual_f["pinky"]:
                geo_score += 15

        elif target == "EIGHT":
            if feats["pinch_middle"] < 0.44:
                geo_score += 35
            else:
                tips.append("Touch your thumb tip to your middle finger tip.")
            if actual_f["index"] and actual_f["ring"] and actual_f["pinky"]:
                geo_score += 15

        elif target == "TEN":
            if actual_f["thumb"] and not any(actual_f[k] for k in ["index", "middle", "ring", "pinky"]):
                geo_score += 50
            else:
                tips.append("Make a fist with only your thumb pointing up.")

        elif target == "U":
            if feats["index_middle_spread"] < 0.40:
                geo_score += 40
            else:
                geo_score += 20
                tips.append("Bring your index and middle fingers together so they touch.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "R":
            if feats["fingers_crossed"]:
                geo_score += 40
            else:
                geo_score += 15
                tips.append("Cross your middle finger over your index finger.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "G":
            if feats["index_horizontal"]:
                geo_score += 35
            else:
                tips.append("Point your index finger horizontally to the side.")
            if actual_f["thumb"]:
                geo_score += 15

        elif target == "H":
            if feats["index_horizontal"] and feats["middle_horizontal"]:
                geo_score += 40
            else:
                tips.append("Point both index and middle fingers horizontally together.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "P":
            if feats["index_down"]:
                geo_score += 40
            else:
                tips.append("Point your index and middle fingers downward.")
            if not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "Q":
            if feats["index_down"] and (actual_f["thumb"] or feats["thumb_down"]):
                geo_score += 40
            else:
                tips.append("Point your index finger and thumb downward like an upside-down 'G'.")
            if not actual_f["middle"] and not actual_f["ring"] and not actual_f["pinky"]:
                geo_score += 10

        elif target == "J":
            if actual_f["pinky"] and not any(actual_f[k] for k in ["index", "middle", "ring"]):
                geo_score += 35
            else:
                tips.append("Extend only your pinky finger (like 'I').")
            if detected_sign == "J":
                geo_score += 15
            else:
                tips.append("Swoop your pinky downward and up in a 'J' curve.")

        elif target == "Z":
            if actual_f["index"] and not any(actual_f[k] for k in ["middle", "ring", "pinky"]):
                geo_score += 35
            else:
                tips.append("Extend only your index finger.")
            if detected_sign == "Z":
                geo_score += 15
            else:
                tips.append("Trace a 'Z' zig-zag in the air with your index finger.")

        elif target in ("M", "N", "T"):
            if not any(actual_f[k] for k in ["thumb", "index", "middle", "ring", "pinky"]):
                geo_score += 30
            if detected_sign == target:
                geo_score += 20
            else:
                tips.append(target_info.get("tips", ["Tuck your thumb under your curled fingers."])[0])

        elif target == "W":
            if actual_f["index"] and actual_f["middle"] and actual_f["ring"]:
                geo_score += 40
            if not actual_f["pinky"]:
                geo_score += 10

        elif target == "Y":
            if actual_f["thumb"] and actual_f["pinky"]:
                geo_score += 35
            if not actual_f["index"] and not actual_f["middle"] and not actual_f["ring"]:
                geo_score += 15
            if not tips:
                tips.append("Keep index, middle, and ring fingers tightly curled.")

        elif target == "I_LOVE_YOU":
            if actual_f["thumb"] and actual_f["index"] and actual_f["pinky"]:
                geo_score += 35
            if not actual_f["middle"] and not actual_f["ring"]:
                geo_score += 15

        elif target in ("F", "OK", "NINE"):
            if feats["pinch_index"] < 0.38:
                geo_score += 35
            else:
                geo_score += 15
                tips.append("Touch the tip of your thumb to the tip of your index finger.")
            if actual_f["middle"] and actual_f["ring"] and actual_f["pinky"]:
                geo_score += 15

        elif target == "O":
            if feats["pinch_index"] < 0.36:
                geo_score += 40
            else:
                tips.append("Curve all fingertips down to touch your thumb tip forming an 'O'.")
            geo_score += 10

        elif target == "C":
            if 0.34 <= feats["pinch_index"] <= 0.95 and actual_f["thumb"]:
                geo_score += 45
            else:
                tips.append("Curve your fingers and thumb into an open 'C' arc.")

        elif target == "A":
            if not any(actual_f[k] for k in ["index", "middle", "ring", "pinky"]):
                geo_score += 30
            if feats["d_thumb_index_mcp"] >= 0.45:
                geo_score += 20
            else:
                tips.append("Rest your thumb upright alongside your index finger.")

        elif target in ("S", "SORRY"):
            if not any(actual_f[k] for k in ["index", "middle", "ring", "pinky"]):
                geo_score += 30
            if feats["d_thumb_index_mcp"] < 0.50:
                geo_score += 20
            else:
                tips.append("Wrap your thumb across the front of your curled fingers.")

        elif target == "E":
            if not any(actual_f[k] for k in ["thumb", "index", "middle", "ring", "pinky"]):
                geo_score += 35
            if feats["d_thumb_middle_mcp"] < 0.45:
                geo_score += 15
            else:
                tips.append("Tuck your thumb tightly under your curled fingertips.")

        else:
            geo_score = int(detected_conf * 50) if detected_sign == target else 15

        score += geo_score

        if detected_sign == target:
            score = max(score, int(detected_conf * 100))

        score = max(5, min(100, score))

        if score >= 80:
            tips = ["Perfect! Hold steady to complete this sign."]
        elif not tips:
            tips = [target_info.get("tips", ["Match the handshape on screen."])[0]]

        return score, tips

    def process(
        self,
        landmarks: List[Dict[str, Any]],
        second_hand: Optional[List[Dict[str, Any]]] = None,
        face_box: Optional[Dict[str, float]] = None
    ) -> SignResult:
        """
        Processes a hand landmark set (plus optional second hand) and returns
        smoothed sign classification + learning progress.
        """
        if not landmarks or len(landmarks) < 21:
            self.history.clear()
            self.motion_history.clear()
            self.recent_vectors.clear()
            self.hold_start_time = None
            return SignResult(
                sign="NONE",
                confidence=0.0,
                category="none",
                name="No Hand Detected",
                description="Place your hand in front of the camera.",
                learning_target=self.target_sign,
                learning_match_score=0,
                learning_feedback=["Position your hand clearly within the camera frame."]
            )

        now = time.time()
        self.recent_vectors.append(self._normalize_pose_vector(landmarks))
        self.motion_history.append({
            "t": now,
            "wrist": (landmarks[0].get("x", 0.5), landmarks[0].get("y", 0.5)),
            "index": (landmarks[8].get("x", 0.5), landmarks[8].get("y", 0.5)),
            "pinky": (landmarks[20].get("x", 0.5), landmarks[20].get("y", 0.5)),
        })
        motion = self._detect_motion_patterns()
        feats = self._extract_features(landmarks)
        sign_code, raw_conf = self.classify_sign(feats, landmarks, motion, second_hand=second_hand, face_box=face_box)

        # Temporal consensus smoothing across recent frames
        self.history.append((sign_code, raw_conf))
        counts: Dict[str, float] = {}
        freq: Dict[str, int] = {}
        for s, c in self.history:
            if s != "UNKNOWN":
                counts[s] = counts.get(s, 0.0) + c
                freq[s] = freq.get(s, 0) + 1

        if counts:
            best_sign = max(counts.items(), key=lambda item: item[1])[0]
            smoothed_conf = counts[best_sign] / max(1, len(self.history))
            # Scale back up slightly if majority of window agrees
            consensus_ratio = freq[best_sign] / len(self.history)
            conf = min(0.99, (counts[best_sign] / freq[best_sign]) * (0.65 + 0.35 * consensus_ratio))
            if len(self.history) >= 3 and consensus_ratio < 0.35:
                best_sign = "UNKNOWN"
                conf = 0.40
        else:
            best_sign = sign_code
            conf = raw_conf

        # Learning evaluation against current target
        target = self.target_sign or "A"
        match_score, feedback = self.evaluate_learning(target, feats, best_sign, conf, landmarks=landmarks, face_box=face_box)

        # Hold validation mechanic (Hold score >= 75% for 1.0 second)
        is_held_stable = False
        if match_score >= 75:
            if self.hold_start_time is None:
                self.hold_start_time = now
            elif (now - self.hold_start_time) >= self.hold_duration_required:
                is_held_stable = True
        else:
            self.hold_start_time = None

        info = ASL_DICTIONARY.get(best_sign, {})

        return SignResult(
            sign=best_sign,
            confidence=conf,
            category=info.get("category", "alphabet" if len(best_sign) == 1 else "sign"),
            name=info.get("name", f"Sign {best_sign}"),
            description=info.get("description", ""),
            finger_states=feats["finger_states"],
            learning_target=target,
            learning_match_score=match_score,
            learning_feedback=feedback,
            is_held_stable=is_held_stable
        )

    def analyze_sequence(self, target: str, frames: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Verifies a recorded 2+ step sign clip (Step 1 pose -> movement/transition -> Step 2 pose).
        Each item in frames has {"landmarks": [...], "face_box": {...}|None}.
        """
        key = (target or "THANK_YOU").upper()
        valid_frames = [f for f in frames if f.get("landmarks") and len(f["landmarks"]) >= 21]
        if len(valid_frames) < 4:
            return {
                "target": key,
                "passed": False,
                "overall_score": 0,
                "step1_ok": False,
                "movement_ok": False,
                "step2_ok": False,
                "feedback": "Not enough hand frames recorded. Keep your hand visible during recording."
            }

        mid = len(valid_frames) // 2
        first_half = valid_frames[:mid]
        second_half = valid_frames[mid:]

        def best_match(chunk):
            best = 0
            for item in chunk:
                lms = item["landmarks"]
                fb = item.get("face_box")
                feats = self._extract_features(lms)
                sc, _ = self.classify_sign(feats, lms, face_box=fb)
                score, _ = self.evaluate_learning(key, feats, sc, 0.9, landmarks=lms, face_box=fb)
                if score > best:
                    best = score
            return best

        step1_score = best_match(first_half)
        step2_score = best_match(second_half)

        # Measure wrist & index-tip displacement across the recorded clip
        wrists = [(f["landmarks"][0].get("x", 0.5), f["landmarks"][0].get("y", 0.5)) for f in valid_frames]
        tips = [(f["landmarks"][8].get("x", 0.5), f["landmarks"][8].get("y", 0.5)) for f in valid_frames]
        wrist_span = math.hypot(max(p[0] for p in wrists) - min(p[0] for p in wrists), max(p[1] for p in wrists) - min(p[1] for p in wrists))
        tip_span = math.hypot(max(p[0] for p in tips) - min(p[0] for p in tips), max(p[1] for p in tips) - min(p[1] for p in tips))
        movement_ok = max(wrist_span, tip_span) >= 0.045

        step1_ok = step1_score >= 65
        step2_ok = step2_score >= 65
        overall = int(round(0.4 * step1_score + 0.4 * step2_score + (20 if movement_ok else 5)))
        overall = max(5, min(100, overall))
        passed = step1_ok and step2_ok and overall >= 72

        if passed:
            fb_msg = f"Great 2-step execution for {key.replace('_', ' ')}! Step 1, movement, and Step 2 verified."
        elif not step1_ok:
            fb_msg = "Step 1 handshape/position was unclear at the start of the clip."
        elif not movement_ok:
            fb_msg = "Hand stayed too still — perform the full movement from Step 1 to Step 2."
        else:
            fb_msg = "Finish clearly in the Step 2 pose at the end of the clip."

        return {
            "target": key,
            "passed": passed,
            "overall_score": overall,
            "step1_ok": step1_ok,
            "movement_ok": movement_ok,
            "step2_ok": step2_ok,
            "feedback": fb_msg
        }
