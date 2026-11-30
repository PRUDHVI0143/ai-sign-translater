// Standalone browser-side 5-parameter 3D geometric ASL classifier,
// temporal consensus smoother, and learning evaluator.

const vec3 = (a, b) => [b.x - a.x, b.y - a.y, (b.z || 0) - (a.z || 0)];
const dist3 = (a, b) => Math.hypot(...vec3(a, b));
const dist2 = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

function cos3(v1, v2) {
  const m1 = Math.hypot(...v1);
  const m2 = Math.hypot(...v2);
  if (m1 * m2 < 1e-8) return 0;
  return Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (m1 * m2)));
}

function fingerMetrics(hand, base) {
  const wrist = hand[0];
  const mcp = hand[base];
  const pip = hand[base + 1];
  const dip = hand[base + 2];
  const tip = hand[base + 3];
  const c1 = cos3(vec3(mcp, pip), vec3(pip, dip));
  const c2 = cos3(vec3(pip, dip), vec3(dip, tip));
  const straightCos = 0.5 * (c1 + c2);
  const wristRatio = dist3(tip, wrist) / Math.max(1e-4, dist3(pip, wrist));
  const knuckleRatio = dist3(tip, mcp) / Math.max(1e-4, dist3(pip, mcp));
  const isExt = straightCos > 0.52 && wristRatio > 1.06;
  return { straightCos, wristRatio, knuckleRatio, isExt };
}

// Temporal smoothing & motion trajectory buffers
const signHistory = [];
const motionHistory = [];
const MAX_HISTORY = 7;
const MAX_MOTION = 16;

function detectMotion() {
  if (motionHistory.length < 8) return { j_swoop: false, z_zig: false, yes_nod: false };
  const pYs = motionHistory.map((p) => p.pinky.y);
  const pXs = motionHistory.map((p) => p.pinky.x);
  const iXs = motionHistory.map((p) => p.index.x);
  const iYs = motionHistory.map((p) => p.index.y);
  const wYs = motionHistory.map((p) => p.wrist.y);
  return {
    j_swoop: Math.max(...pYs) - Math.min(...pYs) > 0.08 && Math.max(...pXs) - Math.min(...pXs) > 0.04,
    z_zig: Math.max(...iXs) - Math.min(...iXs) > 0.09 && Math.max(...iYs) - Math.min(...iYs) > 0.06,
    yes_nod: Math.max(...wYs) - Math.min(...wYs) > 0.055
  };
}

function classifySingleFrame(hand) {
  const palm = Math.max(0.01, dist3(hand[0], hand[9]));

  const idxM = fingerMetrics(hand, 5);
  const midM = fingerMetrics(hand, 9);
  const rngM = fingerMetrics(hand, 13);
  const pnkM = fingerMetrics(hand, 17);

  const index = idxM.isExt;
  const middle = midM.isExt;
  const ring = rngM.isExt;
  const pinky = pnkM.isExt;

  const thumbCos = cos3(vec3(hand[2], hand[3]), vec3(hand[3], hand[4]));
  const dThumbIdxMcp = dist3(hand[4], hand[5]) / palm;
  const dThumbMidMcp = dist3(hand[4], hand[9]) / palm;
  const dThumbRngMcp = dist3(hand[4], hand[13]) / palm;
  const dThumbPinkyMcp = dist3(hand[4], hand[17]) / palm;
  const thumb = (thumbCos > 0.28 && dThumbIdxMcp > 0.50) || dThumbPinkyMcp > 1.05;

  const pIndex = dist3(hand[4], hand[8]) / palm;
  const pMiddle = dist3(hand[4], hand[12]) / palm;
  const pRing = dist3(hand[4], hand[16]) / palm;
  const pPinky = dist3(hand[4], hand[20]) / palm;
  const spreadIM = dist3(hand[8], hand[12]) / palm;
  const spreadIMPip = dist3(hand[6], hand[10]) / palm;

  const dxIdx = hand[8].x - hand[5].x;
  const dyIdx = hand[8].y - hand[5].y;
  const dxMid = hand[12].x - hand[9].x;
  const dyMid = hand[12].y - hand[9].y;

  const indexHorizontal = Math.abs(dxIdx) > Math.abs(dyIdx) * 1.15;
  const middleHorizontal = Math.abs(dxMid) > Math.abs(dyMid) * 1.10;
  const indexDown = dyIdx > 0.05 && Math.abs(dyIdx) >= Math.abs(dxIdx) * 0.7;
  const thumbDown = hand[4].y - hand[2].y > 0.035;

  const dxTips = hand[12].x - hand[8].x;
  const dxPips = hand[10].x - hand[6].x;
  const fingersCrossed = dxTips * dxPips < 0 || (spreadIM / Math.max(0.05, spreadIMPip) < 0.72 && spreadIM < 0.28);

  const angleTI =
    (Math.acos(
      Math.max(
        -1,
        Math.min(
          1,
          (dxIdx * (hand[4].x - hand[2].x) + dyIdx * (hand[4].y - hand[2].y)) /
            (Math.hypot(dxIdx, dyIdx) * Math.hypot(hand[4].x - hand[2].x, hand[4].y - hand[2].y) || 1)
        )
      )
    ) *
      180) /
    Math.PI;

  const motion = detectMotion();
  const extCount = [index, middle, ring, pinky].filter(Boolean).length;

  let sign = 'UNKNOWN';
  let confidence = 0.4;

  // 1. I LOVE YOU / HELLO / B
  if (thumb && index && !middle && !ring && pinky) {
    sign = 'I_LOVE_YOU';
    confidence = 0.95;
  } else if (index && middle && ring && pinky) {
    // Separate B (thumb tucked across palm) from HELLO/FIVE (thumb abducted)
    if (!thumb || (dThumbPinkyMcp < 0.90 && dThumbIdxMcp < 0.50)) {
      sign = 'B';
      confidence = 0.93;
    } else {
      sign = 'HELLO';
      confidence = 0.92;
    }
  } else if (thumb && index && middle && !ring && !pinky && !indexDown && !indexHorizontal && spreadIM >= 0.28) {
    sign = 'THREE';
    confidence = 0.91;
  } else if (thumb && !index && !middle && !ring && pinky) {
    sign = 'Y';
    confidence = 0.95;
  } else if (index && !middle && !ring && !pinky && indexHorizontal) {
    sign = 'G';
    confidence = 0.89;
  } else if (index && middle && !ring && !pinky && indexHorizontal && middleHorizontal) {
    sign = 'H';
    confidence = 0.90;
  } else if (index && !ring && !pinky && indexDown) {
    if (middle || midM.knuckleRatio > 0.95) {
      sign = 'P';
      confidence = 0.88;
    } else if (thumb || thumbDown) {
      sign = 'Q';
      confidence = 0.89;
    }
  } else if (index && !middle && !ring && !pinky) {
    if (thumb && angleTI >= 50 && angleTI <= 135) {
      sign = 'L';
      confidence = 0.96;
    } else if (motion.z_zig) {
      sign = 'Z';
      confidence = 0.87;
    } else if (pMiddle < 0.46 || pRing < 0.46) {
      sign = 'D';
      confidence = 0.92;
    } else {
      sign = 'ONE';
      confidence = 0.89;
    }
  } else if (!index && !middle && !ring && pinky) {
    sign = motion.j_swoop ? 'J' : 'I';
    confidence = motion.j_swoop ? 0.87 : 0.95;
  } else if (index && middle && !ring && !pinky) {
    if (fingersCrossed) {
      sign = 'R';
      confidence = 0.90;
    } else if (spreadIM >= 0.40) {
      sign = 'V';
      confidence = 0.93;
    } else {
      sign = 'U';
      confidence = 0.92;
    }
  } else if (index && middle && ring && !pinky) {
    if (pPinky < 0.44) {
      sign = 'SIX';
      confidence = 0.91;
    } else {
      sign = 'W';
      confidence = 0.94;
    }
  } else if (index && middle && !ring && pinky && pRing < 0.44) {
    sign = 'SEVEN';
    confidence = 0.91;
  } else if (index && !middle && ring && pinky && pMiddle < 0.44) {
    sign = 'EIGHT';
    confidence = 0.91;
  } else if (!index && middle && ring && pinky && pIndex < 0.40) {
    sign = 'F';
    confidence = 0.94;
  } else if (index && !ring && !pinky && midM.straightCos > 0.25 && midM.knuckleRatio > 0.95) {
    sign = 'K';
    confidence = 0.86;
  } else if (thumb && extCount === 0 && !thumbDown && pIndex > 0.50) {
    sign = 'TEN';
    confidence = 0.87;
  } else if (extCount === 0) {
    if (pIndex < 0.34 && pMiddle < 0.42 && pRing < 0.46) {
      sign = 'O';
      confidence = 0.91;
    } else if (thumb && pIndex >= 0.34 && pIndex <= 0.95) {
      sign = 'C';
      confidence = 0.87;
    } else if (!thumb && idxM.knuckleRatio > 0.82 && idxM.knuckleRatio < 1.25) {
      sign = 'X';
      confidence = 0.86;
    } else if (!thumb && dThumbMidMcp < 0.45 && pIndex < 0.55) {
      sign = 'E';
      confidence = 0.86;
    } else if (!thumb && dThumbPinkyMcp < 0.52 && dThumbRngMcp < 0.44) {
      sign = 'M';
      confidence = 0.86;
    } else if (!thumb && dThumbRngMcp < 0.46 && dThumbMidMcp < 0.42) {
      sign = 'N';
      confidence = 0.86;
    } else if (!thumb && dThumbIdxMcp < 0.36 && dThumbMidMcp < 0.46) {
      sign = 'T';
      confidence = 0.85;
    } else if (motion.yes_nod) {
      sign = 'YES';
      confidence = 0.86;
    } else if (dThumbIdxMcp < 0.50) {
      sign = 'S';
      confidence = 0.88;
    } else {
      sign = 'A';
      confidence = 0.90;
    }
  }

  return {
    sign,
    confidence,
    finger_states: { thumb, index, middle, ring, pinky }
  };
}

export function classifyBrowserHand(hand, dictionary = {}) {
  if (!hand || hand.length < 21) {
    signHistory.length = 0;
    motionHistory.length = 0;
    return {
      sign: 'NONE',
      confidence: 0,
      category: 'none',
      name: 'No Hand Detected',
      description: 'Position your hand clearly in front of the camera.',
      finger_states: {}
    };
  }

  motionHistory.push({ wrist: hand[0], index: hand[8], pinky: hand[20] });
  if (motionHistory.length > MAX_MOTION) motionHistory.shift();

  const raw = classifySingleFrame(hand);
  signHistory.push({ sign: raw.sign, conf: raw.confidence });
  if (signHistory.length > MAX_HISTORY) signHistory.shift();

  // Temporal consensus vote
  const scores = {};
  const counts = {};
  for (const item of signHistory) {
    if (item.sign !== 'UNKNOWN') {
      scores[item.sign] = (scores[item.sign] || 0) + item.conf;
      counts[item.sign] = (counts[item.sign] || 0) + 1;
    }
  }

  let bestSign = raw.sign;
  let bestConf = raw.confidence;
  const entries = Object.entries(scores);
  if (entries.length > 0) {
    entries.sort((a, b) => b[1] - a[1]);
    bestSign = entries[0][0];
    const ratio = counts[bestSign] / signHistory.length;
    bestConf = Math.min(0.99, (scores[bestSign] / counts[bestSign]) * (0.65 + 0.35 * ratio));
    if (signHistory.length >= 3 && ratio < 0.38) {
      bestSign = 'UNKNOWN';
      bestConf = 0.40;
    }
  }

  const info = dictionary[bestSign] || {};
  return {
    sign: bestSign,
    confidence: Number(bestConf.toFixed(2)),
    category: info.category || 'sign',
    name: info.name || bestSign.replace(/_/g, ' '),
    description: info.description || 'Browser AI hand recognition active.',
    finger_states: raw.finger_states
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
      const sr = classifySingleFrame(item.landmarks);
      const lr = evaluateBrowserLearning(key, { ...sr, sign: sr.sign }, dictionary);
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
