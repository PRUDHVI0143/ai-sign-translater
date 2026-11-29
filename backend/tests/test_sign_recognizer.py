"""
Unit tests for GestureBridge SignLanguageEngine using synthetic 21-landmark hands.
Run with: python -m unittest backend/tests/test_sign_recognizer.py
"""

import unittest
from backend.sign_recognizer import SignLanguageEngine


def make_hand(extended=None, thumb_out=False, spread=0.08, pinch_target=None):
    """
    Constructs a clean 21-landmark synthetic hand (0..20) in normalized [0, 1] space.
    extended: set of finger names in {'index', 'middle', 'ring', 'pinky'}
    """
    extended = extended or set()
    lms = [{"x": 0.5, "y": 0.8, "z": 0.0} for _ in range(21)]

    # Thumb (1..4)
    lms[1] = {"x": 0.44, "y": 0.74, "z": 0.0}
    lms[2] = {"x": 0.40, "y": 0.67, "z": 0.0}
    if thumb_out:
        lms[3] = {"x": 0.32, "y": 0.67, "z": 0.0}
        lms[4] = {"x": 0.24, "y": 0.67, "z": 0.0}
    else:
        lms[3] = {"x": 0.45, "y": 0.60, "z": -0.02}
        lms[4] = {"x": 0.48, "y": 0.67, "z": -0.03}

    bases = [
        ("index", 5, 0.44, -spread),
        ("middle", 9, 0.49, 0.0),
        ("ring", 13, 0.54, spread * 0.6),
        ("pinky", 17, 0.59, spread * 1.1),
    ]
    for name, b, bx, dx in bases:
        lms[b] = {"x": bx, "y": 0.58, "z": 0.0}
        if name in extended:
            lms[b + 1] = {"x": bx + dx * 0.3, "y": 0.48, "z": 0.0}
            lms[b + 2] = {"x": bx + dx * 0.6, "y": 0.39, "z": 0.0}
            lms[b + 3] = {"x": bx + dx, "y": 0.31, "z": 0.0}
        else:
            # Curled downward into palm
            lms[b + 1] = {"x": bx, "y": 0.53, "z": -0.02}
            lms[b + 2] = {"x": bx, "y": 0.61, "z": -0.04}
            lms[b + 3] = {"x": bx, "y": 0.67, "z": -0.03}

    if pinch_target is not None:
        # Move thumb tip to touch the target finger tip
        lms[4] = dict(lms[pinch_target])

    return lms


class TestSignLanguageEngine(unittest.TestCase):
    def setUp(self):
        self.engine = SignLanguageEngine(history_len=3)

    def _classify_steady(self, lms):
        res = None
        for _ in range(3):
            res = self.engine.process(lms)
        return res

    def test_hello_open_palm(self):
        hand = make_hand({"index", "middle", "ring", "pinky"}, thumb_out=True)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "HELLO")

    def test_letter_b(self):
        hand = make_hand({"index", "middle", "ring", "pinky"}, thumb_out=False)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "B")

    def test_letter_l(self):
        hand = make_hand({"index"}, thumb_out=True)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "L")

    def test_letter_i(self):
        hand = make_hand({"pinky"}, thumb_out=False)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "I")

    def test_letter_y(self):
        hand = make_hand({"pinky"}, thumb_out=True)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "Y")

    def test_i_love_you(self):
        hand = make_hand({"index", "pinky"}, thumb_out=True)
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "I_LOVE_YOU")

    def test_numbers_one_three_w(self):
        # Index up with middle/ring curled near thumb yields D or ONE depending on thumb-middle contact
        res_one = self._classify_steady(make_hand({"index"}, thumb_out=False)).sign
        self.assertIn(res_one, ("ONE", "D"))
        self.engine.history.clear()
        self.assertEqual(self._classify_steady(make_hand({"index", "middle"}, thumb_out=True)).sign, "THREE")
        self.engine.history.clear()
        self.assertEqual(self._classify_steady(make_hand({"index", "middle", "ring"}, thumb_out=False)).sign, "W")

    def test_numbers_six_seven_eight(self):
        self.assertEqual(
            self._classify_steady(make_hand({"index", "middle", "ring"}, thumb_out=False, pinch_target=20)).sign,
            "SIX"
        )
        self.engine.history.clear()
        self.assertEqual(
            self._classify_steady(make_hand({"index", "middle", "pinky"}, thumb_out=False, pinch_target=16)).sign,
            "SEVEN"
        )
        self.engine.history.clear()
        self.assertEqual(
            self._classify_steady(make_hand({"index", "ring", "pinky"}, thumb_out=False, pinch_target=12)).sign,
            "EIGHT"
        )

    def test_custom_sign_lifecycle(self):
        hand = make_hand({"index", "ring"}, thumb_out=True)
        self.assertTrue(self.engine.save_custom_sign("TEST_WAVE", hand))
        self.engine.history.clear()
        res = self._classify_steady(hand)
        self.assertEqual(res.sign, "TEST_WAVE")
        self.assertTrue(self.engine.delete_custom_sign("TEST_WAVE"))

    def test_face_aware_thank_you(self):
        hand = make_hand({"index", "middle", "ring", "pinky"}, thumb_out=True)
        # Middle fingertip is at y=0.31, x=0.49; place face chin right near (0.50, 0.32)
        face_box = {"x": 0.38, "y": 0.12, "w": 0.24, "h": 0.24, "center_x": 0.50, "forehead_y": 0.17, "chin_y": 0.32}
        self.engine.set_learning_target("THANK_YOU")
        res = None
        for _ in range(3):
            res = self.engine.process(hand, face_box=face_box)
        self.assertEqual(res.sign, "THANK_YOU")
        self.assertGreaterEqual(res.learning_match_score, 90)


if __name__ == "__main__":
    unittest.main()
