// character-rig.js: a jointed, flat-style 2D character in SVG, posed by numbers, for videos made with
// render-video.mjs (and usable live on a page).
//
// WHAT: builds one character as nested SVG groups (hips > torso > neck > head; shoulders > upper arm >
//   forearm > hand; hips > thigh > shin > foot), each joint a rotate() so a pose is just angles.
//   Adds a face (eyes that blink and look, brows, a mouth that smiles, frowns and opens), keyframe
//   sampling with easing, a walk cycle, a wave and a blink helper. Adult proportions (about 6.4 heads tall,
//   premium.md section 4), a neutral face by default (smile only on the payoff beat), a shade tone on the torso
//   and darker back limbs, no outlines; every colour comes from the caller (use the site's DNA ramp).
//   ease.outBack overshoots: use it only on something that physically snaps, never on a person or on text.
// WHEN: a short 2D story (a customer at a wheel, a homeowner on the phone, a patient raising a hand)
//   inside window.renderFrame(t). Load it with a classic <script src> (works from file://).
// INPUTS: CharacterRig.create(parentSvgGroup, options) with options:
//   { skin, hair, shirt, trousers, shoes, ink, cheek (blush off unless given), scale (1 = about 290px tall), hairStyle: 'short'|'bun'|'none' }
//   rig.set(pose) applies a pose; pose fields (degrees, forward = the way the character faces):
//   x, y (hip position in parent units), dir (1 faces right, -1 left), lean (torso), head (tilt),
//   armL/armR: [shoulder, elbow] (shoulder 0 = hanging, 90 = straight forward, 180 = up; elbow bends the
//   forearm forward/up), legL/legR: [hip, knee] (hip 0 = straight down, 90 = thigh forward horizontal;
//   knee bends the shin back), blink 0..1, look [-1..1, -1..1], smile -1..1, mouthOpen 0..1, brow -1..1,
//   plant (y = ground line: moves the body so the lower foot touches it).
// RETURNS: create() returns { root, set(pose), hand('L'|'R'), pose, footY(pose) }. hand() is the <g> at a
//   hand, so props (a phone, a pot) follow the arm. CharacterRig.sample(keys, t) returns the eased pose
//   at t from [{t, ease?, ...poseFields}] (ease applies to the segment that ends at that key).
//   CharacterRig.walk(phase, stride) and wave(phase) return partial poses to merge.
// DO NOT USE FOR: realistic people, lip-sync, hands with fingers, or a likeness of a real person.
//   Characters are invented; record the video as code-made in the site's OWNERSHIP.md.
(function (global) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const D = Math.PI / 180;

  const ease = {
    linear: (x) => x,
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out: (x) => 1 - Math.pow(1 - x, 3),
    in: (x) => x * x * x,
    outBack: (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
    hold: () => 0,
  };

  const DEFAULT = { x: 0, y: 0, dir: 1, lean: 0, head: 0, armL: [8, 12], armR: [-6, 14], legL: [4, 4], legR: [-4, 4], blink: 0, look: [0, 0], smile: 0, mouthOpen: 0, brow: 0 };
  // Bone lengths in rig units at scale 1. Hip to head top about 150, feet to head top about 290, head
  // height 44, so about 6.4 heads tall (adult; about 4 heads reads as children's TV). head is the half height.
  const B = { torso: 96, neck: 10, head: 22, upper: 54, fore: 50, thigh: 66, shin: 64, limb: 12 };

  function lerp(a, b, k) {
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], k));
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
    return k < 1 ? a : b; // booleans and strings switch at the end of the segment
  }

  // keys: [{t, ease, ...fields}] sorted by t. Missing fields carry over from the previous key.
  function sample(keys, t) {
    const filled = []; let acc = { ...DEFAULT };
    for (const k of keys) { const { t: kt, ease: ke, ...rest } = k; acc = { ...acc, ...rest }; filled.push({ t: kt, ease: ke || 'inOut', p: acc }); }
    if (t <= filled[0].t) return { ...filled[0].p };
    for (let i = 1; i < filled.length; i++) {
      const a = filled[i - 1], b = filled[i];
      if (t <= b.t) {
        const k = (ease[b.ease] || ease.inOut)((t - a.t) / (b.t - a.t || 1));
        const out = {}; for (const f in b.p) out[f] = lerp(a.p[f] ?? b.p[f], b.p[f], k); return out;
      }
    }
    return { ...filled[filled.length - 1].p };
  }

  // phase in cycles (1 = two steps). Returns legs, arms and a hip bob to merge into a pose.
  function walk(phase, stride = 1) {
    const s = Math.sin(phase * 2 * Math.PI), c = Math.cos(phase * 2 * Math.PI);
    return {
      legL: [22 * s * stride, Math.max(0, 38 * c * stride) + 6],
      legR: [-22 * s * stride, Math.max(0, -38 * c * stride) + 6],
      armL: [-18 * s * stride, 18], armR: [18 * s * stride, 18],
      bob: -Math.abs(Math.sin(phase * 2 * Math.PI)) * 5 * stride, lean: 4 * stride,
    };
  }
  function wave(phase) { return { armR: [160, 35 + 25 * Math.sin(phase * 2 * Math.PI)] }; }
  // Blink helper: 0..1 closedness for a list of blink start times (each blink 0.16 s).
  function blinkAt(t, times) { for (const s of times) { const d = t - s; if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI); } return 0; }

  function create(parent, o = {}) {
    const c = { skin: '#c98d6b', hair: '#3a2418', shirt: '#0935b1', trousers: '#4a3127', shoes: '#251712', ink: '#251712', cheek: null, scale: 1, hairStyle: 'short', ...o };
    const root = el('g', {}, parent);
    const flip = el('g', {}, root);
    const body = el('g', {}, flip); // moved by lean and bob

    // A tapered limb as one closed path (premium.md section 3: paths, not primitives), wide at the joint it hangs
    // from, narrower at the far end, with a soft muscle bulge on the front side, round ends.
    const taper = (len, wA, wB, bulge) => {
      const a = wA / 2, b = wB / 2, m = len * 0.38;
      return `M${-a} 0 Q${-a - bulge * 0.4} ${m} ${-b} ${len} A${b} ${b} 0 0 0 ${b} ${len} Q${a + bulge} ${m} ${a} 0 A${a} ${a} 0 0 0 ${-a} 0 Z`;
    };
    const limb = (g, len, colour, width) => el('path', { d: taper(len, width, width * 0.72, width * 0.18), fill: colour }, g);
    const makeLeg = (shade) => {
      const hip = el('g', {}, flip); limb(hip, B.thigh, shade, B.limb + 3);
      const knee = el('g', { transform: `translate(0 ${B.thigh})` }, hip); limb(knee, B.shin, shade, B.limb + 1);
      const foot = el('g', { transform: `translate(0 ${B.shin})` }, knee);
      el('path', { d: 'M-7 -4 Q-7 5 0 5 L17 5 Q20 5 18.5 0.5 Q15.5 -5 5 -5.5 Z', fill: c.shoes }, foot);
      return { hip, knee };
    };
    const makeArm = (shade, parentG) => {
      const sh = el('g', { transform: `translate(0 ${-B.torso + 12})` }, parentG);
      const upper = el('g', {}, sh); limb(upper, B.upper, shade, B.limb);
      const elbow = el('g', { transform: `translate(0 ${B.upper})` }, upper); limb(elbow, B.fore, shade, B.limb - 2);
      const hand = el('g', { transform: `translate(0 ${B.fore})` }, elbow);
      el('path', { d: 'M-5 -3 Q-6 4 -1 7 Q4 8 6 3 Q6 -3 0 -5 Q-4 -5 -5 -3 Z', fill: c.skin }, hand);
      return { upper, elbow, hand };
    };
    // Back limbs are drawn a little darker so depth reads without outlines.
    const darker = 'brightness(0.86)';
    const legBack = makeLeg(c.trousers); legBack.hip.style.filter = darker;
    flip.insertBefore(legBack.hip, body);
    const armBack = makeArm(c.shirt, body); armBack.upper.parentNode.style.filter = darker;
    // Torso: a soft trapezoid from hips to shoulders.
    el('path', { d: `M-17 6 Q-20 ${-B.torso / 2} -15 ${-B.torso + 6} Q-8 ${-B.torso - 2} 0 ${-B.torso - 3} Q8 ${-B.torso - 2} 15 ${-B.torso + 6} Q20 ${-B.torso / 2} 17 6 Q0 10 -17 6 Z`, fill: c.shirt }, body);
    // Shade tone on the side away from the light, so the shirt has two tones (premium.md section 4).
    el('path', { d: `M4 8 Q14 ${-B.torso / 2} 11 ${-B.torso + 4} Q15 ${-B.torso + 6} 15 ${-B.torso + 6} Q20 ${-B.torso / 2} 17 6 Q10 9 4 8 Z`, fill: c.shirt, style: 'filter:brightness(0.82)' }, body);
    const neck = el('g', { transform: `translate(0 ${-B.torso})` }, body);
    el('path', { d: `M-5 4 L-4.5 ${-B.neck - 4} L4.5 ${-B.neck - 4} L5 4 Z`, fill: c.skin }, neck);
    const head = el('g', { transform: `translate(0 ${-B.neck - B.head + 4})` }, neck);
    if (c.hairStyle === 'bun') el('circle', { cx: -13, cy: -16, r: 8, fill: c.hair }, head);
    el('path', { d: `M-16 -6 Q-16 -22 0 -22 Q16 -22 16 -6 Q16 8 9 16 Q4 22 -1 22 Q-9 21 -13 12 Q-16 4 -16 -6 Z`, fill: c.skin }, head);
    if (c.hairStyle !== 'none') el('path', { d: `M${-B.head + 3} -4 Q${-B.head} ${-B.head - 6} 2 ${-B.head - 4} Q${B.head} ${-B.head} ${B.head - 4} -10 Q12 -20 -6 -16 Q-18 -14 ${-B.head + 3} -4 Z`, fill: c.hair }, head);
    // Face sits toward the facing side (profile three-quarter).
    const face = el('g', { transform: 'translate(6 1) scale(0.62)' }, head);
    const eyes = [-9, 11].map((x) => { const g = el('g', { transform: `translate(${x} -2)` }, face); const e = el('ellipse', { rx: 3.6, ry: 4.6, fill: c.ink }, g); return { g, e, x }; });
    const brows = [-9, 11].map((x) => el('path', { d: '', stroke: c.ink, 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, face));
    if (c.cheek) el('circle', { cx: 16, cy: 12, r: 5, fill: c.cheek, opacity: 0.18 }, face);
    const mouth = el('path', { d: '', fill: c.ink, stroke: c.ink, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, face);
    const legFront = makeLeg(c.trousers);
    const armFront = makeArm(c.shirt, body);

    let pose = { ...DEFAULT };
    const footY = (p) => {
      const f = (l) => B.thigh * Math.cos(l[0] * D) + B.shin * Math.cos((l[0] - l[1]) * D);
      return Math.max(f(p.legL), f(p.legR)) + 5;
    };
    function set(p) {
      pose = { ...pose, ...p };
      const q = pose, s = c.scale;
      let y = q.y + (q.bob || 0);
      if (q.plant !== undefined && q.plant !== null) y = q.plant - footY(q) * s + (q.bob || 0);
      root.setAttribute('transform', `translate(${q.x} ${y}) scale(${s})`);
      flip.setAttribute('transform', `scale(${q.dir < 0 ? -1 : 1} 1)`);
      body.setAttribute('transform', `rotate(${q.lean})`);
      // Rotation sign: forward = toward +x. A bone pointing down rotated by -a swings forward.
      legFront.hip.setAttribute('transform', `rotate(${-q.legL[0]})`); legFront.knee.setAttribute('transform', `translate(0 ${B.thigh}) rotate(${q.legL[1]})`);
      legBack.hip.setAttribute('transform', `rotate(${-q.legR[0]})`); legBack.knee.setAttribute('transform', `translate(0 ${B.thigh}) rotate(${q.legR[1]})`);
      armFront.upper.setAttribute('transform', `rotate(${-q.armL[0]})`); armFront.elbow.setAttribute('transform', `translate(0 ${B.upper}) rotate(${-q.armL[1]})`);
      armBack.upper.setAttribute('transform', `rotate(${-q.armR[0]})`); armBack.elbow.setAttribute('transform', `translate(0 ${B.upper}) rotate(${-q.armR[1]})`);
      neck.setAttribute('transform', `translate(0 ${-B.torso}) rotate(${q.head})`);
      const open = Math.max(0, Math.min(1, q.blink));
      for (const e of eyes) { e.g.setAttribute('transform', `translate(${e.x + q.look[0] * 2.5} ${-2 + q.look[1] * 2})`); e.e.setAttribute('ry', String(Math.max(0.6, 4.6 * (1 - open)))); }
      brows.forEach((b, i) => { const x = eyes[i].x, yb = -13 - q.brow * 3, tilt = (i ? 1 : -1) * q.brow * 1.5; b.setAttribute('d', `M${x - 5} ${yb + tilt} Q${x} ${yb - 2} ${x + 5} ${yb - tilt}`); });
      const w = 9, sm = q.smile * 6, op = q.mouthOpen * 9;
      mouth.setAttribute('d', op > 0.5
        ? `M${1 - w} 12 Q1 ${12 + sm + op} ${1 + w} 12 Q1 ${12 + sm * 0.3 + op * 0.25} ${1 - w} 12 Z`
        : `M${1 - w} 12 Q1 ${12 + sm} ${1 + w} 12`);
      mouth.setAttribute('fill', op > 0.5 ? c.ink : 'none');
      return api;
    }
    const api = { root, set, hand: (side) => (side === 'R' ? armBack.hand : armFront.hand), get pose() { return pose; }, footY };
    set(DEFAULT);
    return api;
  }

  global.CharacterRig = { create, sample, walk, wave, blinkAt, ease, DEFAULT, BONES: B };
})(typeof window !== 'undefined' ? window : globalThis);
