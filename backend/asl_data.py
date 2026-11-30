"""
GestureBridge Sign Language Dictionary & Curriculum
Provides comprehensive reference data for ASL fingerspelling (A-Z),
everyday word/phrase signs, posture tips, and structured learning lessons.
"""

from typing import Dict, Any, List

ASL_DICTIONARY: Dict[str, Dict[str, Any]] = {
    "A": {
        "label": "A",
        "category": "alphabet",
        "name": "Letter A",
        "description": "Make a closed fist with your thumb resting upright along the side of your curled index finger.",
        "tips": [
            "Fingers curled tightly into palm",
            "Thumb straight and resting against the side of index finger",
            "Do not wrap thumb across the front of fingers (that's letter S)"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "B": {
        "label": "B",
        "category": "alphabet",
        "name": "Letter B",
        "description": "Extend all 4 fingers straight up, held close together, with thumb tucked across your palm.",
        "tips": [
            "All 4 fingers pointing straight up and touching",
            "Thumb folded neatly across the lower palm",
            "Keep wrist straight facing camera"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "C": {
        "label": "C",
        "category": "alphabet",
        "name": "Letter C",
        "description": "Curve your fingers and thumb to form the letter 'C' shape in profile.",
        "tips": [
            "Curved index, middle, ring, and pinky fingers",
            "Thumb curved underneath to form an open arc",
            "Palm facing slightly sideways"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "D": {
        "label": "D",
        "category": "alphabet",
        "name": "Letter D",
        "description": "Point your index finger straight up. Touch your middle, ring, and pinky tips to your thumb tip to form an 'O' loop.",
        "tips": [
            "Index finger pointing straight up",
            "Thumb, middle, ring, and pinky tips touching in a circle",
            "Only the index finger is extended"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "E": {
        "label": "E",
        "category": "alphabet",
        "name": "Letter E",
        "description": "Curl all 4 fingertips tightly down into your palm. Tuck thumb tightly across the bottom under the curled fingers.",
        "tips": [
            "All 4 fingertips curled down tightly",
            "Thumb tucked in below the fingertips",
            "Do not let thumb poke out to the side"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "F": {
        "label": "F",
        "category": "alphabet",
        "name": "Letter F",
        "description": "Touch the tip of your index finger to the tip of your thumb forming a small circle. Extend middle, ring, and pinky fingers straight up.",
        "tips": [
            "Thumb tip and index tip touching (pinch circle)",
            "Middle, ring, and pinky fingers straight up and spread slightly",
            "Looks like the 'OK' hand gesture"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "G": {
        "label": "G",
        "category": "alphabet",
        "name": "Letter G",
        "description": "Point index finger horizontally to the side, with thumb held parallel just above it. Other fingers curled into palm.",
        "tips": [
            "Index finger and thumb pointing horizontally",
            "Small gap between index and thumb (parallel)",
            "Middle, ring, and pinky fingers curled in"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "H": {
        "label": "H",
        "category": "alphabet",
        "name": "Letter H",
        "description": "Extend both index and middle fingers together horizontally to the side. Ring, pinky curled; thumb resting on ring finger.",
        "tips": [
            "Index and middle fingers straight and touching horizontally",
            "Thumb tucked over ring finger",
            "Palm facing toward you"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "I": {
        "label": "I",
        "category": "alphabet",
        "name": "Letter I",
        "description": "Extend only your pinky finger straight up. Curl all other 3 fingers into a fist with thumb held across them.",
        "tips": [
            "Pinky finger pointing straight up",
            "Index, middle, ring curled tightly",
            "Thumb resting over curled fingers"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "J": {
        "label": "J",
        "category": "alphabet",
        "name": "Letter J",
        "description": "Start with the 'I' handshape (pinky extended up), then trace the letter 'J' in the air by swooping down and curving up.",
        "tips": [
            "Extend only your pinky finger (like letter I)",
            "Swoop pinky downward and curve upward like a 'J'",
            "Keep index, middle, and ring curled"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Intermediate"
    },
    "K": {
        "label": "K",
        "category": "alphabet",
        "name": "Letter K",
        "description": "Extend index finger straight up. Extend middle finger forward/upward at a slight angle. Place thumb tip between them touching the middle finger joint.",
        "tips": [
            "Index finger straight up",
            "Middle finger angled forward",
            "Thumb placed between index and middle finger base"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Advanced"
    },
    "L": {
        "label": "L",
        "category": "alphabet",
        "name": "Letter L",
        "description": "Extend index finger straight up and thumb straight out horizontally to make an 'L' shape at a 90° angle. Curl the other 3 fingers.",
        "tips": [
            "Index pointing vertically up",
            "Thumb extended horizontally at 90 degrees",
            "Middle, ring, pinky curled tight into palm"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "M": {
        "label": "M",
        "category": "alphabet",
        "name": "Letter M",
        "description": "Make a fist and tuck your thumb underneath your first three fingers (index, middle, and ring) so they drape over it.",
        "tips": [
            "Drape index, middle, and ring fingers over the thumb",
            "Pinky remains curled beside ring finger",
            "Looks like the three humps of a lowercase 'm'"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "N": {
        "label": "N",
        "category": "alphabet",
        "name": "Letter N",
        "description": "Make a fist and tuck your thumb underneath your first two fingers (index and middle), with ring and pinky curled.",
        "tips": [
            "Drape index and middle fingers over the thumb",
            "Ring and pinky curled into palm",
            "Looks like the two humps of a lowercase 'n'"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "O": {
        "label": "O",
        "category": "alphabet",
        "name": "Letter O",
        "description": "Curve all 4 fingers and thumb so that all fingertips meet the thumb tip to form an 'O' ring.",
        "tips": [
            "All fingertips touching the thumb tip",
            "Smooth rounded circular shape",
            "Palm facing sideways or slightly forward"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "P": {
        "label": "P",
        "category": "alphabet",
        "name": "Letter P",
        "description": "Same handshape as 'K', but with the index and middle fingers pointing downward toward the ground.",
        "tips": [
            "Index finger pointing down",
            "Middle finger angled downward",
            "Thumb resting against middle finger joint"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Advanced"
    },
    "Q": {
        "label": "Q",
        "category": "alphabet",
        "name": "Letter Q",
        "description": "Point your index finger and thumb downward toward the floor (like an upside-down 'G'), keeping other 3 fingers curled.",
        "tips": [
            "Index finger and thumb pointing downward",
            "Small gap between thumb and index",
            "Middle, ring, and pinky curled into palm"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "R": {
        "label": "R",
        "category": "alphabet",
        "name": "Letter R",
        "description": "Cross your middle finger over your index finger (fingers crossed). Keep other fingers curled with thumb across palm.",
        "tips": [
            "Middle finger crossed over index finger",
            "Both pointing upright",
            "Ring and pinky curled into palm"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "S": {
        "label": "S",
        "category": "alphabet",
        "name": "Letter S",
        "description": "Make a tight fist with your thumb wrapped horizontally across the front of all curled fingers.",
        "tips": [
            "Tight fist with all 4 fingers curled",
            "Thumb wrapped horizontally across middle joints of fingers",
            "Distinct from 'A' where thumb stays to the side"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "T": {
        "label": "T",
        "category": "alphabet",
        "name": "Letter T",
        "description": "Make a fist and tuck your thumb neatly underneath your index finger so the thumb tip peeks between index and middle.",
        "tips": [
            "Tuck thumb between index and middle fingers",
            "Keep all 4 fingers curled over into palm",
            "Thumb tip peeks out just under the index knuckle"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "U": {
        "label": "U",
        "category": "alphabet",
        "name": "Letter U",
        "description": "Extend both index and middle fingers straight up, held close together and touching. Ring, pinky curled; thumb across palm.",
        "tips": [
            "Index and middle fingers straight up and touching",
            "Do not spread them apart (that's letter V)",
            "Thumb tucked across ring and pinky"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "V": {
        "label": "V",
        "category": "alphabet",
        "name": "Letter V",
        "description": "Extend index and middle fingers straight up and spread apart in a 'V' shape (peace sign). Ring and pinky curled into palm.",
        "tips": [
            "Index and middle fingers straight and spread in a V",
            "Ring and pinky curled tight into palm",
            "Thumb holding down ring finger"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "W": {
        "label": "W",
        "category": "alphabet",
        "name": "Letter W",
        "description": "Extend index, middle, and ring fingers straight up and spread apart to form a 'W' shape. Pinky curled down with thumb holding it.",
        "tips": [
            "Three fingers (index, middle, ring) straight up and spread",
            "Thumb holds pinky tip down",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": False},
        "difficulty": "Beginner"
    },
    "X": {
        "label": "X",
        "category": "alphabet",
        "name": "Letter X",
        "description": "Make a fist, but bend your index finger into a hook/crook shape pointing up. Thumb rests against curled middle finger.",
        "tips": [
            "Index finger bent like a hook",
            "Middle, ring, and pinky curled into palm",
            "Thumb rests beside index/middle base"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "Y": {
        "label": "Y",
        "category": "alphabet",
        "name": "Letter Y",
        "description": "Extend your thumb and pinky finger wide outwards ('shaka' / phone sign). Keep the index, middle, and ring fingers curled into your palm.",
        "tips": [
            "Thumb and pinky extended wide outwards",
            "Index, middle, and ring curled tight into palm",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "Z": {
        "label": "Z",
        "category": "alphabet",
        "name": "Letter Z",
        "description": "Extend your index finger upright and trace a 'Z' zig-zag in the air (right, diagonally down-left, then right).",
        "tips": [
            "Extend only your index finger",
            "Trace a clear 'Z' zig-zag path in the air",
            "Keep middle, ring, and pinky curled"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "HELLO": {
        "label": "HELLO",
        "category": "word",
        "name": "Hello / Greeting",
        "description": "Open flat hand with fingers together, raised near the temple/forehead, and waved gently or moved outward like a salute.",
        "tips": [
            "All 5 fingers extended flat and together",
            "Palm facing outward or slightly forward",
            "A slight outward motion away from temple/forehead"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "THANK_YOU": {
        "label": "THANK_YOU",
        "category": "word",
        "name": "Thank You",
        "description": "Touch fingertips of flat open hand to your chin or lips, then move your hand forward and slightly down toward the person.",
        "tips": [
            "Flat open hand, fingers straight together",
            "Fingertips start near chin/lips",
            "Smooth forward movement opening toward the camera"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "YES": {
        "label": "YES",
        "category": "word",
        "name": "Yes / Affirmation",
        "description": "Make an 'S' fist and tilt/nod your wrist up and down repeatedly, mimicking a nodding head.",
        "tips": [
            "Closed fist with thumb across fingers",
            "Tilt wrist up and down",
            "Looks like a head nodding 'yes'"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "NO": {
        "label": "NO",
        "category": "word",
        "name": "No / Negation",
        "description": "Extend index and middle fingers together, then snap them down to meet the tip of your thumb (like an alligator mouth closing).",
        "tips": [
            "Index and middle fingers straight",
            "Snap down firmly onto thumb tip",
            "Ring and pinky remain curled into palm"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "I_LOVE_YOU": {
        "label": "I_LOVE_YOU",
        "category": "phrase",
        "name": "I Love You (ILY)",
        "description": "Extend your thumb, index finger, and pinky finger simultaneously. Keep middle and ring fingers curled into your palm (combines I, L, and Y).",
        "tips": [
            "Thumb, index finger, and pinky extended wide",
            "Middle and ring fingers curled into palm",
            "Palm facing toward camera"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "PEACE": {
        "label": "PEACE",
        "category": "word",
        "name": "Peace / V Sign",
        "description": "Extend index and middle fingers upright in a V shape with palm facing forward.",
        "tips": [
            "Index and middle fingers straight and spread apart",
            "Ring and pinky fingers held down by thumb",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "OK": {
        "label": "OK",
        "category": "word",
        "name": "OK / Fine",
        "description": "Form a circle with thumb tip and index tip. Extend middle, ring, and pinky fingers straight up.",
        "tips": [
            "Index and thumb tips touching forming a neat circle",
            "Other 3 fingers straight up and slightly separated",
            "Standard universal OK handshape"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "HELP": {
        "label": "HELP",
        "category": "word",
        "name": "Help / Assist",
        "description": "Closed fist with thumb extended upright (thumbs up), resting on an open flat palm, moving upward together.",
        "tips": [
            "Dominant hand forms a thumbs-up fist",
            "Resting on flat non-dominant palm facing up",
            "Lift both hands slightly upward together"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "ONE": {
        "label": "1",
        "category": "number",
        "name": "Number 1",
        "description": "Extend only your index finger straight up, with thumb tucked across your curled middle, ring, and pinky fingers.",
        "tips": [
            "Index finger straight and upright",
            "Middle, ring, and pinky curled into palm",
            "Thumb tucked over curled middle finger"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "TWO": {
        "label": "2",
        "category": "number",
        "name": "Number 2",
        "description": "Extend index and middle fingers straight up in a V shape. Curl ring and pinky fingers with thumb holding them down.",
        "tips": [
            "Index and middle fingers straight up and slightly apart",
            "Ring and pinky curled into palm",
            "Thumb resting over curled ring finger"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "THREE": {
        "label": "3",
        "category": "number",
        "name": "Number 3",
        "description": "Extend your thumb, index finger, and middle finger outward/upward. Keep ring and pinky curled into palm.",
        "tips": [
            "Thumb, index, and middle fingers all extended",
            "Ring and pinky curled tightly into palm",
            "Note: in ASL, 3 uses the thumb (unlike W)"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "FOUR": {
        "label": "4",
        "category": "number",
        "name": "Number 4",
        "description": "Extend all four fingers (index, middle, ring, pinky) straight up and slightly spread, with thumb tucked across palm.",
        "tips": [
            "All 4 fingers straight up and slightly separated",
            "Thumb folded neatly across palm",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "FIVE": {
        "label": "5",
        "category": "number",
        "name": "Number 5",
        "description": "Extend all five fingers (thumb and all four fingers) wide open with palm facing forward.",
        "tips": [
            "All 5 fingers extended and spread comfortably",
            "Palm facing the camera",
            "Keep hand steady for 1 second"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "SIX": {
        "label": "6",
        "category": "number",
        "name": "Number 6",
        "description": "Touch your thumb tip to your pinky tip, and extend your index, middle, and ring fingers straight up.",
        "tips": [
            "Thumb tip touches pinky tip",
            "Index, middle, and ring fingers straight up",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": False},
        "difficulty": "Beginner"
    },
    "SEVEN": {
        "label": "7",
        "category": "number",
        "name": "Number 7",
        "description": "Touch your thumb tip to your ring finger tip, and extend your index, middle, and pinky fingers straight up.",
        "tips": [
            "Thumb tip touches ring finger tip",
            "Index, middle, and pinky fingers straight up",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "EIGHT": {
        "label": "8",
        "category": "number",
        "name": "Number 8",
        "description": "Touch your thumb tip to your middle finger tip, and extend your index, ring, and pinky fingers straight up.",
        "tips": [
            "Thumb tip touches middle finger tip",
            "Index, ring, and pinky fingers straight up",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "NINE": {
        "label": "9",
        "category": "number",
        "name": "Number 9",
        "description": "Touch your thumb tip to your index finger tip (like 'F'), and extend your middle, ring, and pinky fingers straight up.",
        "tips": [
            "Thumb tip touches index finger tip",
            "Middle, ring, and pinky fingers straight up",
            "Palm facing forward"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "TEN": {
        "label": "10",
        "category": "number",
        "name": "Number 10",
        "description": "Make a closed fist with your thumb extended upright (thumbs-up) and shake/twist slightly side-to-side.",
        "tips": [
            "Closed fist with thumb pointing straight up",
            "Index, middle, ring, and pinky curled tightly",
            "Give a small gentle twist or hold steady"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "HI": {
        "label": "HI",
        "category": "word",
        "name": "Hi",
        "description": "Raise an open hand with all 5 fingers extended and give a friendly small wave.",
        "tips": [
            "All 5 fingers extended and relaxed",
            "Palm facing forward toward the person",
            "Small friendly wave"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "BYE": {
        "label": "BYE",
        "category": "word",
        "name": "Bye / Goodbye",
        "description": "Hold an open hand up facing forward and fold your fingers down slightly in a waving goodbye motion.",
        "tips": [
            "Open hand facing forward",
            "Wave fingers gently up and down",
            "Friendly facial expression"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "HOW_ARE_YOU": {
        "label": "HOW?",
        "category": "phrase",
        "name": "How Are You?",
        "description": "Start with curved hands together and roll/open your palms upward toward the person, then point forward.",
        "tips": [
            "Open curved hand turning palm-up",
            "Raise eyebrows slightly to ask a question",
            "Smooth, welcoming forward motion"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "FINE": {
        "label": "FINE",
        "category": "word",
        "name": "Fine / I'm Good",
        "description": "Spread all 5 fingers open and tap your thumb tip gently against the center of your chest.",
        "tips": [
            "All 5 fingers spread wide open",
            "Thumb points toward your chest",
            "Tap chest gently once or twice"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "GOOD_MORNING": {
        "label": "MORNING",
        "category": "phrase",
        "name": "Good Morning",
        "description": "Hold a flat open hand palm-inward and raise it smoothly upward like the morning sun rising.",
        "tips": [
            "Flat open hand with fingers together",
            "Smooth upward rising motion",
            "Keep wrist relaxed"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "NICE_TO_MEET_YOU": {
        "label": "NICE MEET",
        "category": "phrase",
        "name": "Nice to Meet You",
        "description": "Extend your index finger upright and bring your hand forward toward the other person in a friendly greeting.",
        "tips": [
            "Index finger extended upright",
            "Other fingers curled comfortably",
            "Smooth forward welcoming motion"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "MOM": {
        "label": "MOM",
        "category": "word",
        "name": "Mom / Mother",
        "description": "Spread all 5 fingers open (5-handshape) and tap your thumb tip gently against your chin.",
        "tips": [
            "Open 5-hand with fingers spread",
            "Tap thumb tip against your chin",
            "Keep palm facing sideways"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "DAD": {
        "label": "DAD",
        "category": "word",
        "name": "Dad / Father",
        "description": "Spread all 5 fingers open (5-handshape) and tap your thumb tip gently against your forehead.",
        "tips": [
            "Open 5-hand with fingers spread",
            "Tap thumb tip against your forehead",
            "Same handshape as Mom, higher location"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "FRIEND": {
        "label": "FRIEND",
        "category": "word",
        "name": "Friend",
        "description": "Hook your index finger like an 'X' and link/hook both index fingers together (representing two friends).",
        "tips": [
            "Bend index finger into a hook",
            "Other fingers curled comfortably",
            "Keep hand in neutral chest space"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "FAMILY": {
        "label": "FAMILY",
        "category": "word",
        "name": "Family",
        "description": "Form the 'F' handshape (thumb and index circle, 3 fingers up) and sweep forward in a small circle.",
        "tips": [
            "Touch thumb tip to index tip ('F' shape)",
            "Extend middle, ring, and pinky upright",
            "Move in a gentle outward circle"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "WATER": {
        "label": "WATER",
        "category": "word",
        "name": "Water",
        "description": "Form a 'W' handshape (index, middle, ring up) and tap your index finger gently against your chin twice.",
        "tips": [
            "Extend index, middle, and ring fingers ('W')",
            "Thumb holds pinky down",
            "Tap gently near chin"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": False},
        "difficulty": "Beginner"
    },
    "EAT": {
        "label": "EAT",
        "category": "word",
        "name": "Eat / Food",
        "description": "Bring all fingertips together into a flattened 'O' (flat-O) and tap them gently toward your mouth.",
        "tips": [
            "Pinch all 4 fingertips to thumb tip",
            "Move hand toward mouth",
            "Tap twice for 'Food'"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "DRINK": {
        "label": "DRINK",
        "category": "word",
        "name": "Drink",
        "description": "Form a 'C' handshape as if holding a cup and tilt it gently toward your mouth.",
        "tips": [
            "Curve fingers and thumb into a 'C' cup shape",
            "Tilt upward toward mouth",
            "Keep wrist relaxed"
        ],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "MORE": {
        "label": "MORE",
        "category": "word",
        "name": "More",
        "description": "Bring fingertips together into a flat 'O' shape and tap them together in front of your chest.",
        "tips": [
            "Fingertips touch thumb tip cleanly",
            "Tap hands together gently",
            "Great everyday request sign"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "STOP": {
        "label": "STOP",
        "category": "word",
        "name": "Stop",
        "description": "Hold a flat 'B' hand upright and bring it down firmly onto your open palm (or hold palm forward).",
        "tips": [
            "4 fingers straight and together ('B' hand)",
            "Firm decisive downward/forward motion",
            "Palm clear to camera"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "BATHROOM": {
        "label": "RESTROOM",
        "category": "word",
        "name": "Bathroom / Restroom",
        "description": "Form the 'T' handshape (thumb tucked under index finger) and shake your wrist gently side-to-side.",
        "tips": [
            "Closed fist with thumb tucked under index ('T')",
            "Shake gently left and right",
            "Essential everyday sign"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "HAPPY": {
        "label": "HAPPY",
        "category": "word",
        "name": "Happy",
        "description": "Use a flat open hand ('B' or open 5-hand) and brush upward on your chest twice with a smile.",
        "tips": [
            "Flat open hand facing chest",
            "Brush upward gently twice",
            "Bright, cheerful facial expression"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "SAD": {
        "label": "SAD",
        "category": "word",
        "name": "Sad",
        "description": "Hold open 5-hands in front of your face and move them gently downward.",
        "tips": [
            "All 5 fingers spread slightly",
            "Lower hands slowly downward",
            "Show a sad facial expression"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "EXCITED": {
        "label": "EXCITED",
        "category": "word",
        "name": "Excited",
        "description": "Bend your middle fingers slightly forward from an open hand and brush upward alternately near your chest.",
        "tips": [
            "Open hand with middle finger angled slightly forward",
            "Brush upward energetically",
            "Expressive, upbeat face"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "WHO": {
        "label": "WHO",
        "category": "word",
        "name": "Who?",
        "description": "Extend your index finger upright near your chin and bend/wiggle the tip slightly.",
        "tips": [
            "Index finger extended upright",
            "Other 3 fingers curled into palm",
            "Furrow eyebrows slightly for a WH-question"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "WHAT": {
        "label": "WHAT",
        "category": "word",
        "name": "What?",
        "description": "Hold open 5-hands palms up and shake them gently side-to-side.",
        "tips": [
            "Open 5-hand with palm facing upward",
            "Gentle side-to-side shake",
            "Furrow eyebrows for a WH-question"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "WHERE": {
        "label": "WHERE",
        "category": "word",
        "name": "Where?",
        "description": "Extend your index finger straight up and wave it gently side-to-side.",
        "tips": [
            "Index finger pointing straight up",
            "Wave gently left and right",
            "Other fingers curled tightly"
        ],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "RED": {
        "label": "RED",
        "category": "word",
        "name": "Red",
        "description": "Extend your index finger and brush downward gently from your chin/lower lip twice.",
        "tips": ["Index finger extended", "Start near chin/lip", "Brush downward twice"],
        "finger_states": {"thumb": False, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "BLUE": {
        "label": "BLUE",
        "category": "word",
        "name": "Blue",
        "description": "Form a 'B' handshape (4 fingers together, thumb tucked) and twist your wrist side-to-side.",
        "tips": ["4 fingers straight up together ('B')", "Thumb tucked across palm", "Twist wrist gently twice"],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "GREEN": {
        "label": "GREEN",
        "category": "word",
        "name": "Green",
        "description": "Form a 'G' handshape (index and thumb horizontal) and shake your wrist slightly side-to-side.",
        "tips": ["Index & thumb horizontal ('G')", "Other 3 fingers curled", "Gentle wrist twist"],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "YELLOW": {
        "label": "YELLOW",
        "category": "word",
        "name": "Yellow",
        "description": "Form a 'Y' handshape (thumb and pinky extended) and shake your wrist gently side-to-side.",
        "tips": ["Thumb and pinky extended ('Y')", "Middle 3 fingers curled", "Twist wrist gently"],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "WHITE": {
        "label": "WHITE",
        "category": "word",
        "name": "White",
        "description": "Place an open 5-hand on your chest and pull forward while closing fingertips together into a flat-O.",
        "tips": ["Start with open 5-hand at chest", "Pull forward closing into 'O'", "Smooth closing motion"],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "TODAY": {
        "label": "TODAY",
        "category": "word",
        "name": "Today / Now",
        "description": "Hold curved 'Y' or open hands palms-up in front of you and drop them slightly downward twice.",
        "tips": ["Thumb & pinky out ('Y') or open palm", "Drop slightly downward twice", "Stay in neutral chest space"],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": True},
        "difficulty": "Beginner"
    },
    "TOMORROW": {
        "label": "TOMORROW",
        "category": "word",
        "name": "Tomorrow",
        "description": "Make an 'A' fist with thumb up near your cheek and arc your thumb forward.",
        "tips": ["Closed fist with thumb upright ('A')", "Start near cheek/chin", "Arc forward smoothly"],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "YESTERDAY": {
        "label": "YESTERDAY",
        "category": "word",
        "name": "Yesterday",
        "description": "Make an 'A' or 'Y' handshape and touch your thumb tip to your cheek, then arc backward toward your ear.",
        "tips": ["Thumb extended upright ('A' or 'Y')", "Touch near cheek", "Arc backward toward ear"],
        "finger_states": {"thumb": True, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "NOW": {
        "label": "NOW",
        "category": "word",
        "name": "Now",
        "description": "Hold open/bent hands palms-up and lower them crisply once in front of your waist.",
        "tips": ["Open 5-hand or Y-hand", "Single crisp downward drop", "Palm facing upward"],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "LATER": {
        "label": "LATER",
        "category": "word",
        "name": "Later",
        "description": "Form an 'L' handshape (thumb & index at 90°) and pivot your index finger forward.",
        "tips": ["Make clear 'L' handshape", "Pivot index forward smoothly", "Other 3 fingers curled"],
        "finger_states": {"thumb": True, "index": True, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "LEARN": {
        "label": "LEARN",
        "category": "word",
        "name": "Learn",
        "description": "Start with an open 5-hand, close fingertips together as you lift the hand up toward your forehead.",
        "tips": ["Open hand scooping upward", "Close into flat-O near forehead", "Smooth upward motion"],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "WORK": {
        "label": "WORK",
        "category": "word",
        "name": "Work",
        "description": "Make 'S' fists and tap the wrist/base of your dominant fist onto the back of your other fist twice.",
        "tips": ["Closed 'S' fist", "Tap downward twice", "Steady wrist motion"],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "BOOK": {
        "label": "BOOK",
        "category": "word",
        "name": "Book",
        "description": "Press flat 'B' palms together and open them outward like opening a book.",
        "tips": ["Flat open palms ('B' shape)", "Open outward from pinky side", "Keep fingers straight"],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "NAME": {
        "label": "NAME",
        "category": "word",
        "name": "Name",
        "description": "Form 'H' handshape (index and middle horizontal) and tap them together twice.",
        "tips": ["Index & middle horizontal ('H')", "Tap twice in neutral space", "Ring and pinky curled"],
        "finger_states": {"thumb": False, "index": True, "middle": True, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    },
    "TEACHER": {
        "label": "TEACHER",
        "category": "word",
        "name": "Teacher",
        "description": "Start with flat-O fingertips near your forehead, move forward, then open into flat 'B' hands moving down.",
        "tips": ["Step 1: Flat-O near forehead", "Step 2: Open hands moving down", "Two-part person sign"],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Intermediate"
    },
    "PLEASE": {
        "label": "PLEASE",
        "category": "word",
        "name": "Please",
        "description": "Hold a flat open hand (fingers together, thumb out) over your chest and rub in a gentle circular motion.",
        "tips": [
            "All 5 fingers extended flat and relaxed",
            "Place palm flat facing inward toward chest",
            "Move smoothly in a small circle"
        ],
        "finger_states": {"thumb": True, "index": True, "middle": True, "ring": True, "pinky": True},
        "difficulty": "Beginner"
    },
    "SORRY": {
        "label": "SORRY",
        "category": "word",
        "name": "Sorry / Apology",
        "description": "Make a closed 'S' fist with your thumb wrapped across the front of your curled fingers and circle it gently over your chest.",
        "tips": [
            "Closed fist with all 4 fingers curled",
            "Thumb wrapped across the front of fingers",
            "Keep wrist steady while holding the fist"
        ],
        "finger_states": {"thumb": False, "index": False, "middle": False, "ring": False, "pinky": False},
        "difficulty": "Beginner"
    }
}

# Structured Curriculum for Sign Academy
CURRICULUM: List[Dict[str, Any]] = [
    {
        "id": "lesson_tutorial",
        "title": "Tutorial: Beginner Video Guide",
        "subtitle": "Watch the essential beginner video guide & practice live",
        "description": "Follow along with 'Sign Language for Beginners | An Essential Guide' by Learn How to Sign, then practice the core signs right below with real-time AI feedback.",
        "signs": ["HI", "HELLO", "BYE", "THANK_YOU", "PLEASE", "SORRY", "YES", "NO", "I_LOVE_YOU"],
        "level": "Beginner",
        "xp_per_sign": 35,
        "video_url": "https://www.youtube.com/embed/xAQ9Pegg0gc",
        "external_url": "https://share.google/IG09iMHXzQjASkjnn",
        "video_title": "Sign Language for Beginners | An Essential Guide",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_az_1",
        "title": "Alphabet A–G: First Letters",
        "subtitle": "Learn letters A, B, C, D, E, F, G step-by-step",
        "description": "Start your ASL fingerspelling journey with the first 7 letters of the alphabet (A–G).",
        "signs": ["A", "B", "C", "D", "E", "F", "G"],
        "level": "Beginner",
        "xp_per_sign": 25,
        "video_url": "https://www.youtube.com/embed/DBQINq0SsAw",
        "external_url": "https://www.youtube.com/watch?v=DBQINq0SsAw",
        "video_title": "Learn the ASL Alphabet Fast | American Sign Language ABCs",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_az_2",
        "title": "Alphabet H–N: Middle Letters",
        "subtitle": "Master H, I, J, K, L, M, N including motion 'J'",
        "description": "Practice letters H through N, including thumb-tucked M and N and the sweeping J motion.",
        "signs": ["H", "I", "J", "K", "L", "M", "N"],
        "level": "Beginner",
        "xp_per_sign": 30,
        "video_url": "https://www.youtube.com/embed/DBQINq0SsAw",
        "external_url": "https://www.youtube.com/watch?v=DBQINq0SsAw",
        "video_title": "Learn the ASL Alphabet Fast | American Sign Language ABCs",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_az_3",
        "title": "Alphabet O–U: Curves & Crosses",
        "subtitle": "Learn O, P, Q, R, S, T, U with precision",
        "description": "Practice circular O, downward P & Q, crossed R, tucked T, and upright U.",
        "signs": ["O", "P", "Q", "R", "S", "T", "U"],
        "level": "Intermediate",
        "xp_per_sign": 35,
        "video_url": "https://www.youtube.com/embed/DBQINq0SsAw",
        "external_url": "https://www.youtube.com/watch?v=DBQINq0SsAw",
        "video_title": "Learn the ASL Alphabet Fast | American Sign Language ABCs",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_az_4",
        "title": "Alphabet V–Z: Final Letters",
        "subtitle": "Finish the A–Z alphabet with V, W, X, Y, Z",
        "description": "Complete all 26 letters of the ASL manual alphabet with V, W, hooked X, shaka Y, and zig-zag Z.",
        "signs": ["V", "W", "X", "Y", "Z"],
        "level": "Beginner",
        "xp_per_sign": 35,
        "video_url": "https://www.youtube.com/embed/DBQINq0SsAw",
        "external_url": "https://www.youtube.com/watch?v=DBQINq0SsAw",
        "video_title": "Learn the ASL Alphabet Fast | American Sign Language ABCs",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_numbers",
        "title": "Numbers 1–10: Counting in ASL",
        "subtitle": "Count from 1 to 10 clearly in ASL",
        "description": "Master all ASL numbers 1 through 10 — including finger-to-thumb contacts for 6, 7, 8, and 9, plus thumbs-up 10.",
        "signs": ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN"],
        "level": "Beginner",
        "xp_per_sign": 30,
        "video_url": "https://www.youtube.com/embed/Y4stD_ypaAI",
        "external_url": "https://www.youtube.com/watch?v=Y4stD_ypaAI",
        "video_title": "How to Sign Numbers in ASL | Ultimate Guide",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_greetings",
        "title": "Daily Greetings: Hi, Hello & Bye",
        "subtitle": "Start and end friendly conversations",
        "description": "Learn everyday greetings you use every day: Hi, Hello, Bye, Good Morning, and Nice to Meet You.",
        "signs": ["HI", "HELLO", "BYE", "GOOD_MORNING", "NICE_TO_MEET_YOU"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_everyday_talk",
        "title": "Everyday Talk: How Are You & Replies",
        "subtitle": "Normal conversation phrases & polite replies",
        "description": "Practice real-life small talk: How Are You?, Fine, Yes, No, Thank You, Please, Sorry, Help, OK, and I Love You.",
        "signs": ["HOW_ARE_YOU", "FINE", "YES", "NO", "THANK_YOU", "PLEASE", "SORRY", "HELP", "OK", "I_LOVE_YOU"],
        "level": "All Levels",
        "xp_per_sign": 45,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_family",
        "title": "Family & People: Mom, Dad & Friends",
        "subtitle": "Essential signs for family and loved ones",
        "description": "Learn to sign Mom, Dad, Friend, Family, and I Love You with clear location and handshape cues.",
        "signs": ["MOM", "DAD", "FRIEND", "FAMILY", "I_LOVE_YOU"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_food_drink",
        "title": "Food & Drink: Water, Eat & More",
        "subtitle": "Daily dining and request signs",
        "description": "Practice everyday dining signs: Water, Eat, Drink, More, and Please.",
        "signs": ["WATER", "EAT", "DRINK", "MORE", "PLEASE"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_essentials",
        "title": "Emergency & Needs: Help, Stop & Restroom",
        "subtitle": "Important everyday safety and need signs",
        "description": "Master vital signs for urgent or daily needs: Help, Stop, Bathroom, Yes, and No.",
        "signs": ["HELP", "STOP", "BATHROOM", "YES", "NO"],
        "level": "All Levels",
        "xp_per_sign": 45,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_emotions",
        "title": "Emotions & Feelings: Happy, Sad & Excited",
        "subtitle": "Express how you feel clearly in ASL",
        "description": "Practice expressing feelings with handshape and facial cues: Happy, Sad, Excited, Fine, and I Love You.",
        "signs": ["HAPPY", "SAD", "EXCITED", "FINE", "I_LOVE_YOU"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_questions",
        "title": "Questions: Who, What & Where",
        "subtitle": "Ask everyday WH-questions in conversation",
        "description": "Learn essential question signs: Who, What, Where, How Are You?, and Yes/No.",
        "signs": ["WHO", "WHAT", "WHERE", "HOW_ARE_YOU", "YES"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_colors",
        "title": "Colors: Red, Blue, Green & Yellow",
        "subtitle": "Describe everyday colors in ASL",
        "description": "Practice colorful signs using fingerspelling handshapes + movement: Red, Blue, Green, Yellow, and White.",
        "signs": ["RED", "BLUE", "GREEN", "YELLOW", "WHITE"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_time",
        "title": "Days & Time: Today, Tomorrow & Now",
        "subtitle": "Talk about past, present, and future",
        "description": "Learn essential time signs using forward/backward timeline arcs: Today, Tomorrow, Yesterday, Now, and Later.",
        "signs": ["TODAY", "TOMORROW", "YESTERDAY", "NOW", "LATER"],
        "level": "Beginner",
        "xp_per_sign": 40,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    },
    {
        "id": "lesson_school_work",
        "title": "School & Work: Learn, Book & Name",
        "subtitle": "Everyday study and workplace vocabulary",
        "description": "Master practical study & work signs: Learn, Work, Book, Name, and Teacher.",
        "signs": ["LEARN", "WORK", "BOOK", "NAME", "TEACHER"],
        "level": "Beginner",
        "xp_per_sign": 45,
        "video_url": "https://www.youtube.com/embed/0FcwzMq4iWg",
        "external_url": "https://www.youtube.com/watch?v=0FcwzMq4iWg",
        "video_title": "25 Basic ASL Signs For Beginners",
        "video_author": "Learn How to Sign"
    }
]
