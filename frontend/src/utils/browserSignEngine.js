// Standalone browser-side 3D geometric ASL classifier & learning evaluator
// Used automatically on static deployments (e.g. GitHub Pages) when the Python backend is offline.

const vec3 = (a, b) => [b.x - a.x, b.y - a.y, (b.z || 0) - (a.z || 0)];
const dist3 = (a, b) => Math.hypot(...vec3(a, b));

function cos3(v1, v2) {
  const m1 = Math.hypot(...v1);
  const m2 = Math.hypot(...v2);
  if (m1 * m2 < 1e-8) return 0;
  return Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (m1 * m2)));
}

function fingerExtended(hand, base) {
  const wrist = hand[0];
  const mcp = hand[base];
  const pip = hand[base + 1];
  const dip = hand[base + 2];
  const tip = hand[base + 3];
  const c = 0.5 * (cos3(vec3(mcp, pip), vec3(pip, dip)) + cos3(vec3(pip, dip), vec3(dip, tip)));
  return c > 0.58 && dist3(tip, wrist) > dist3(pip, wrist) * 1.08;
}

export function classifyBrowserHand(hand, dictionary = {}) {
  if (!hand || hand.length < 21) {
    return {
      sign: 'NONE',
      confidence: 0,
      category: 'none',
      name: 'No Hand Detected',
      description: 'Position your hand clearly in front of the camera.',
      finger_states: {}
    };
  }

  const palm = Math.max(0.01, dist3(hand[0], hand[9]));
  const thumbCos = cos3(vec3(hand[2], hand[3]), vec3(hand[3], hand[4]));
  const dThumbIdx = dist3(hand[4], hand[5]) / palm;
  const dThumbPinky = dist3(hand[4], hand[17]) / palm;
  const thumb = (thumbCos > 0.22 && dThumbIdx > 0.42) || dThumbPinky > 0.95;

  const index = fingerExtended(hand, 5);
  const middle = fingerExtended(hand, 9);
  const ring = fingerExtended(hand, 13);
  const pinky = fingerExtended(hand, 17);

  const pIndex = dist3(hand[4], hand[8]) / palm;
  const pMiddle = dist3(hand[4], hand[12]) / palm;
  const pRing = dist3(hand[4], hand[16]) / palm;
  const pPinky = dist3(hand[4], hand[20]) / palm;
  const spreadIM = dist3(hand[8], hand[12]) / palm;

  const dxIdx = hand[8].x - hand[5].x;
  const dyIdx = hand[8].y - hand[5].y;
  const angleTI =
    (Math.acos(
      Math.max(
        -1,
        Math.min(
          1,
          ((dxIdx * (hand[4].x - hand[2].x) + dyIdx * (hand[4].y - hand[2].y)) /
            (Math.hypot(dxIdx, dyIdx) * Math.hypot(hand[4].x - hand[2].x, hand[4].y - hand[2].y) || 1))
        )
      )
    ) *
      180) /
    Math.PI;

  let sign = 'UNKNOWN';
  let confidence = 0.4;

  if (thumb && index && !middle && !ring && pinky) {
    sign = 'I_LOVE_YOU';
    confidence = 0.94;
  } else if (thumb && index && middle && ring && pinky) {
    sign = 'HELLO';
    confidence = 0.92;
  } else if (thumb && index && middle && !ring && !pinky && spreadIM >= 0.30) {
    sign = 'THREE';
    confidence = 0.90;
  } else if (thumb && !index && !middle && !ring && pinky) {
    sign = 'Y';
    confidence = 0.94;
  } else if (index && !middle && !ring && !pinky) {
    if (thumb && angleTI >= 50 && angleTI <= 135) {
      sign = 'L';
      confidence = 0.95;
    } else if (pMiddle < 0.45 || pRing < 0.45) {
      sign = 'D';
      confidence = 0.90;
    } else {
      sign = 'ONE';
      confidence = 0.88;
    }
  } else if (!index && !middle && !ring && pinky) {
    sign = 'I';
    confidence = 0.94;
  } else if (index && middle && !ring && !pinky) {
    sign = spreadIM >= 0.42 ? 'V' : 'U';
    confidence = 0.92;
  } else if (index && middle && ring && !pinky) {
    if (pPinky < 0.42) {
      sign = 'SIX';
      confidence = 0.90;
    } else {
      sign = 'W';
      confidence = 0.93;
    }
  } else if (index && middle && !ring && pinky && pRing < 0.42) {
    sign = 'SEVEN';
    confidence = 0.90;
  } else if (index && !middle && ring && pinky && pMiddle < 0.42) {
    sign = 'EIGHT';
    confidence = 0.90;
  } else if (index && middle && ring && pinky && !thumb) {
    sign = 'B';
    confidence = 0.92;
  } else if (!index && middle && ring && pinky && pIndex < 0.38) {
    sign = 'F';
    confidence = 0.93;
  } else if (!index && !middle && !ring && !pinky) {
    if (pIndex < 0.34 && pMiddle < 0.42) {
      sign = 'O';
      confidence = 0.90;
    } else if (thumb && pIndex >= 0.34 && pIndex <= 0.95) {
      sign = 'C';
      confidence = 0.86;
    } else if (dThumbIdx < 0.50) {
      sign = 'S';
      confidence = 0.87;
    } else {
      sign = 'A';
      confidence = 0.89;
    }
  }

  const info = dictionary[sign] || {};
  return {
    sign,
    confidence,
    category: info.category || 'sign',
    name: info.name || sign.replace(/_/g, ' '),
    description: info.description || 'Browser AI hand recognition active.',
    finger_states: { thumb, index, middle, ring, pinky }
  };
}

export function evaluateBrowserLearning(target, signResult, dictionary = {}) {
  const key = (target || 'A').toUpperCase();
  const expected = dictionary[key]?.finger_states || {};
  const actual = signResult.finger_states || {};
  if (!Object.keys(actual).length) {
    return {
      target: key,
      match_score: 0,
      feedback: ['Position your hand clearly within the camera frame.'],
      is_held_stable: false
    };
  }

  let score = 0;
  const tips = [];
  for (const f of ['thumb', 'index', 'middle', 'ring', 'pinky']) {
    if (!!expected[f] === !!actual[f]) {
      score += 14;
    } else {
      tips.push(expected[f] ? `Extend your ${f} finger.` : `Curl your ${f} finger into your palm.`);
    }
  }
  if (signResult.sign === key) {
    score = Math.max(score, Math.round((signResult.confidence || 0.85) * 100));
  } else {
    score = Math.min(95, score + 15);
  }
  score = Math.max(5, Math.min(100, score));
  if (score >= 80) tips.splice(0, tips.length, 'Perfect! Hold steady to complete this sign.');

  return {
    target: key,
    match_score: score,
    feedback: tips.length ? tips : ['Match the reference handshape on the right.'],
    is_held_stable: false
  };
}

export function analyzeBrowserSequence(target, frames = [], dictionary = {}) {
  const key = (target || 'THANK_YOU').toUpperCase();
  const valid = frames.filter((f) => f?.landmarks && f.landmarks.length >= 21);
  if (valid.length < 4) {
    return {
      target: key,
      passed: false,
      overall_score: 0,
      step1_ok: false,
      movement_ok: false,
      step2_ok: false,
      feedback: 'Not enough hand frames recorded. Keep your hand visible during recording.'
    };
  }

  const mid = Math.floor(valid.length / 2);
  const bestInChunk = (chunk) => {
    let best = 0;
    for (const item of chunk) {
      const sr = classifyBrowserHand(item.landmarks, dictionary);
      const lr = evaluateBrowserLearning(key, sr, dictionary);
      if (lr.match_score > best) best = lr.match_score;
    }
    return best;
  };

  const s1 = bestInChunk(valid.slice(0, mid));
  const s2 = bestInChunk(valid.slice(mid));
  const wrists = valid.map((f) => f.landmarks[0]);
  const tips = valid.map((f) => f.landmarks[8]);
  const span = (pts) => {
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    return Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  };
  const movementOk = Math.max(span(wrists), span(tips)) >= 0.045;
  const step1Ok = s1 >= 65;
  const step2Ok = s2 >= 65;
  const overall = Math.max(5, Math.min(100, Math.round(0.4 * s1 + 0.4 * s2 + (movementOk ? 20 : 5))));
  const passed = step1Ok && step2Ok && overall >= 72;

  return {
    target: key,
    passed,
    overall_score: overall,
    step1_ok: step1Ok,
    movement_ok: movementOk,
    step2_ok: step2Ok,
    feedback: passed
      ? `Great 2-step execution for ${key.replace(/_/g, ' ')}!`
      : !step1Ok
      ? 'Step 1 handshape was unclear at the start.'
      : !movementOk
      ? 'Move your hand clearly from Step 1 to Step 2.'
      : 'Finish clearly in the Step 2 pose.'
  };
}
