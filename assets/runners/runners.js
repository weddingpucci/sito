/* Laura & Alessandro (bottom right) and the two dogs (bottom left)
   run while the page scrolls. Scrolling up makes them turn around.

   How it works: the bodies are Elena's drawing with the legs removed
   (*-body.webp). The legs are drawn live in SVG as jointed pieces
   (thigh, shin, foot) in the same colours, and swing through a run
   cycle (people) or a gallop (dogs) driven by how far you scroll.

   Self-contained: the only hook is one <script> line in _quarto.yml. */
(function () {
  var body = document.body;
  if (!body || !(body.classList.contains('page-it') || body.classList.contains('page-en'))) return;

  var me = document.currentScript || document.querySelector('script[src*="runners.js"]');
  var base = me ? me.src.replace(/[^\/]*$/, '') : 'assets/runners/';

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'runners.css?v=3';
  document.head.appendChild(css);

  var SVGNS = 'http://www.w3.org/2000/svg';
  var NAVY = '#044566';
  var D2R = Math.PI / 180;
  function cos(x) { return Math.cos(x); }
  function sin(x) { return Math.sin(x); }
  function bump(x) { return (1 - Math.cos(x)) / 2; }   // 0 at x=0, 1 at x=pi

  /* ---------- run cycles: angles in degrees from straight down, + = forward ---------- */

  // A person: p = phase in radians. Thigh swings, knee folds during the swing.
  function human(p, k) {
    k = k || 1;
    var thigh = 12 + 38 * k * sin(p);
    var flex = 8 + 85 * k * Math.pow(Math.max(0, cos(p + 0.35)), 1.6);
    var shin = thigh - flex;
    var foot = shin + 92 - 20 * Math.max(0, -sin(p + 0.6)) * k;  // toe points down a bit at push-off
    return [thigh, shin, foot];
  }
  // Dog gallop: p = 0 stretched out (hind back, front forward), p = pi gathered under the body
  function hind(p) {
    var a1 = 12 - 52 * cos(p);
    var a2 = a1 - 35 - 28 * bump(p);
    var a3 = a2 - 5 + 70 * bump(p);
    return [a1, a2, a3];
  }
  function front(p) {
    var q = p + 0.5;                          // front legs fold a little later
    var a1 = 22 + 55 * cos(p);
    var a2 = a1 + 6 - 52 * Math.pow(bump(q), 1.3);
    var a3 = a2 - 8 - 25 * bump(q);
    return [a1, a2, a3];
  }

  // Lola's front legs: reach forward and down like in the drawing, then tuck under the chest
  function pfront(p) {
    var q = p + 0.5;
    var a1 = 14 + 46 * cos(p);
    var a2 = a1 + 4 - 44 * Math.pow(bump(q), 1.3);
    var a3 = a2 - 6 - 20 * bump(q);
    return [a1, a2, a3];
  }

  /* ---------- the four runners ---------- */
  // Coordinates are pixels of Elena's final drawing (Laura_E_Alessandro_Sposi_NoSfondo.png, 4680 px wide);
  // the bodies are cut out of it by tools/runners_bodies.py.
  var TROUSER = '#43667f', TROUSER_FAR = '#3a5b73', SHOE = '#094768', SOCK = '#fffbf1';
  var SKIN = '#fff0e2', BSHOE = '#fffaf2';
  var DOG = '#6b6b6a', DOG_FAR = '#5c5c5b', PAW = '#9c6f4a', PAW_FAR = '#87603f', DOG_MID = '#7f6d5c', DOG_MID_FAR = '#6f6052';
  var POO = '#9a7a56', POO_FAR = '#876a4a';

  // Shoes are Elena's own, cut from the drawing with the sole flat and the toe to the right
  // (700 px square centred on the ankle). tilt: how far the sole is turned from the rig's foot line.
  var GROOM_SHOE = { img: 'shoe-groom.webp', scale: 0.92, tilt: 14, dx: 0, dy: 0 };
  var BRIDE_SHOE = { img: 'shoe-bride.webp', scale: 0.9, tilt: 10, dx: 0, dy: 0 };

  var RIGS = {
    couple: {
      img: 'couple-body.webp', view: [1330, 340, 3010, 2040], box: [1330, 340, 3010, 1900],
      cycles: 1, rest: 1.15, bob: [19, 2], outline: 34,   // bob: [amplitude, bounces per cycle]
      legs: [
        // bride (behind the skirt), a quarter cycle out of step with the groom
        { hip: [2330, 1570], fn: human, k: 0.7, off: Math.PI + 0.9, layer: 'back',
          segs: [[330, 120, SKIN], [320, 80, SKIN], [200, 56, BSHOE]], shoe: BRIDE_SHOE },
        { hip: [2390, 1570], fn: human, k: 0.7, off: 0.9, layer: 'back',
          segs: [[330, 120, SKIN], [320, 80, SKIN], [200, 56, BSHOE]], shoe: BRIDE_SHOE },
        // groom (behind the jacket)
        { hip: [3385, 1480], fn: human, k: 1, off: Math.PI, layer: 'back',
          segs: [[410, 170, TROUSER_FAR], [390, 140, TROUSER_FAR], [225, 78, SHOE]], shoe: GROOM_SHOE },
        { hip: [3490, 1480], fn: human, k: 1, off: 0, layer: 'back',
          segs: [[410, 176, TROUSER], [390, 146, TROUSER], [225, 80, SHOE]], shoe: GROOM_SHOE }
      ]
    },
    dog: {
      img: 'black-dog-body.webp', view: [400, 1220, 1040, 700], box: [400, 1220, 1040, 580],
      cycles: 1.25, rest: 0.0, bob: [18, 1], pitch: 3, outline: 30,
      legs: [
        { hip: [668, 1640], fn: hind, off: 0.45, layer: 'back', segs: [[135, 84, DOG_FAR], [130, 34, DOG_MID_FAR], [74, 28, PAW_FAR]] },
        { hip: [1080, 1650], fn: front, off: 0.45, layer: 'back', segs: [[118, 62, DOG_FAR], [124, 32, DOG_MID_FAR], [58, 28, PAW_FAR]] },
        { hip: [632, 1645], fn: hind, off: 0, layer: 'front', segs: [[140, 94, DOG], [132, 36, DOG_MID], [76, 30, PAW]] },
        { hip: [1112, 1645], fn: front, off: 0, layer: 'front', segs: [[120, 68, DOG], [128, 34, DOG_MID], [62, 30, PAW]] }
      ]
    },
    poodle: {
      img: 'poodle-body.webp', view: [720, 1790, 640, 500], box: [720, 1790, 640, 440],
      cycles: 1.5, rest: 0.0, bob: [13, 1], pitch: 4, outline: 20,
      legs: [
        // short, thick, fluffy legs that leave the body low on the chest and rump, as in Elena's drawing
        { hip: [868, 2112], fn: hind, off: 0.5, layer: 'back', segs: [[66, 60, POO_FAR], [62, 48, POO_FAR], [34, 38, POO_FAR]] },
        { hip: [1204, 2112], fn: pfront, off: 0.5, layer: 'back', segs: [[60, 56, POO_FAR], [58, 48, POO_FAR], [32, 40, POO_FAR]] },
        { hip: [846, 2112], fn: hind, off: 0, layer: 'front', segs: [[70, 66, POO], [64, 52, POO], [36, 40, POO]] },
        { hip: [1178, 2152], fn: pfront, off: 0, layer: 'front', segs: [[54, 60, POO], [50, 52, POO], [30, 44, POO]] }
      ]
    }
  };

  /* ---------- build the DOM ---------- */
  function el(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function buildRig(name, rig) {
    var wrap = document.createElement('span');
    wrap.className = 'runner runner--' + name;
    wrap.innerHTML = '<span class="shadow"></span>';
    var v = rig.view;
    var svg = el('svg', { viewBox: v.join(' '), 'aria-hidden': 'true', focusable: 'false' });
    var mover = el('g', {}, svg);
    var back = el('g', {}, mover);
    var img = el('image', { x: rig.box[0], y: rig.box[1], width: rig.box[2], height: rig.box[3] }, mover);
    img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', base + rig.img);
    img.setAttribute('href', base + rig.img);
    var frontG = el('g', {}, mover);
    rig.legs.forEach(function (leg) {
      var g = el('g', {}, leg.layer === 'front' ? frontG : back);
      leg.out = []; leg.fill = [];
      var n = leg.segs.length + (leg.sock ? 1 : 0) - (leg.shoe ? 1 : 0);
      for (var i = 0; i < n; i++) leg.out.push(el('line', { stroke: NAVY, 'stroke-linecap': 'round' }, g));
      for (i = 0; i < n; i++) leg.fill.push(el('line', { 'stroke-linecap': 'round' }, g));
      if (leg.shoe) {
        leg.shoeEl = el('image', { x: -350, y: -350, width: 700, height: 700 }, g);
        leg.shoeEl.setAttributeNS('http://www.w3.org/1999/xlink', 'href', base + leg.shoe.img);
        leg.shoeEl.setAttribute('href', base + leg.shoe.img);
      }
      if (rig.fluffy) leg.puff = el('circle', { fill: leg.segs[2][2], stroke: NAVY, 'stroke-width': 10 }, g);
    });
    wrap.appendChild(svg);
    rig.wrap = wrap; rig.mover = mover; rig.shadow = wrap.querySelector('.shadow');
    return wrap;
  }

  var couple = document.createElement('div');
  couple.className = 'runners runners--couple';
  couple.setAttribute('aria-hidden', 'true');
  couple.appendChild(buildRig('couple', RIGS.couple));

  var dogs = document.createElement('div');
  dogs.className = 'runners runners--dogs';
  dogs.setAttribute('aria-hidden', 'true');
  dogs.appendChild(buildRig('dog', RIGS.dog));
  dogs.appendChild(buildRig('poodle', RIGS.poodle));

  // Honeymoon page: the two dogs lead the way along the maps (assets/viaggio.js) instead of running in the corners.
  var aboard = document.getElementById('hm-riders');
  if (aboard) {
    couple.className = 'riders riders--couple';
    dogs.className = 'riders riders--dogs';
    aboard.appendChild(dogs);
  } else {
    body.appendChild(dogs);
    body.appendChild(couple);
  }

  /* ---------- posing ---------- */
  function setLine(l, a, b, w, color) {
    l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1));
    l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1));
    l.setAttribute('stroke-width', w);
    if (color) l.setAttribute('stroke', color);
  }
  function step(p, len, deg) {
    return [p[0] + len * sin(deg * D2R), p[1] + len * cos(deg * D2R)];
  }

  // blend: 0 = resting pose (the drawing's stride), 1 = full running cycle
  function poseRig(rig, phase, blend) {
    var p = phase * rig.cycles * Math.PI * 2;
    var p0 = rig.rest * Math.PI * 2;
    var bobY = -rig.bob[0] * blend * Math.abs(sin(p * rig.bob[1] / 2 + (rig.bob[1] === 1 ? Math.PI / 2 : 0)));
    if (rig.bob[1] === 1) bobY = -rig.bob[0] * blend * (0.5 + 0.5 * cos(p));   // dogs: highest when stretched out
    var pitch = rig.pitch ? rig.pitch * blend * sin(p) : 0;
    var cx = rig.view[0] + rig.view[2] / 2, cy = rig.view[1] + rig.view[3] / 2;
    rig.mover.setAttribute('transform', 'translate(0 ' + bobY.toFixed(1) + ') rotate(' + (-pitch).toFixed(2) + ' ' + cx + ' ' + cy + ')');
    rig.shadow.style.transform = 'scaleX(' + (1 + bobY / 120).toFixed(3) + ')';

    rig.legs.forEach(function (leg) {
      var run = leg.fn(p + leg.off, leg.k), rest = leg.fn(p0 + leg.off, leg.k);
      var ang = [0, 1, 2].map(function (i) { return rest[i] + (run[i] - rest[i]) * blend; });
      var pts = [leg.hip];
      for (var i = 0; i < 3; i++) pts.push(step(pts[i], leg.segs[i][0], ang[i]));
      var o = rig.outline || 22; // outline thickness (both sides together)
      var j = 0;
      for (i = 0; i < 3; i++) {
        var a = pts[i], b = pts[i + 1], s = leg.segs[i];
        if (i === 2) { a = step(pts[2], s[1] * 0.35, ang[2] + 180); }  // heel sticks out a little behind the ankle
        if (leg.sock && i === 2) {
          var sa = step(pts[2], 30, ang[1] + 180);
          setLine(leg.out[j], sa, pts[2], leg.segs[1][1] * 0.52 + o);
          setLine(leg.fill[j], sa, pts[2], leg.segs[1][1] * 0.52, SOCK); j++;
        }
        if (i === 2 && leg.shoe) {
          var sh = leg.shoe;
          leg.shoeEl.setAttribute('transform', 'translate(' + (pts[2][0] + sh.dx).toFixed(1) + ' ' + (pts[2][1] + sh.dy).toFixed(1) +
            ') rotate(' + (90 - ang[2] - sh.tilt).toFixed(1) + ') scale(' + sh.scale + ')');
          continue;
        }
        setLine(leg.out[j], a, b, s[1] + o);
        setLine(leg.fill[j], a, b, s[1], s[2]); j++;
      }
      if (leg.puff) {
        var pp = pts[3];
        leg.puff.setAttribute('cx', pp[0].toFixed(1)); leg.puff.setAttribute('cy', pp[1].toFixed(1));
        leg.puff.setAttribute('r', (leg.segs[2][1] * 0.62).toFixed(1));
      }
    });
  }

  function poseAll(phase, blend, flip) {
    var fx = Math.abs(flip) < 0.04 ? (flip < 0 ? -0.04 : 0.04) : flip;
    ['couple', 'dog', 'poodle'].forEach(function (k) {
      poseRig(RIGS[k], phase, blend);
      RIGS[k].wrap.style.transform = 'scaleX(' + fx.toFixed(3) + ')';
    });
  }

  /* ---------- scroll driving ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateVisibility() {
    var show = window.scrollY > window.innerHeight * 0.5;
    couple.classList.toggle('is-visible', show);
    dogs.classList.toggle('is-visible', show);
  }

  poseAll(0, 0, 1);
  // for testing: window.__runners.pose(phase 0..1, blend 0..1, flip)
  window.__runners = { pose: poseAll, heading: 1 };   // heading: set to -1 by viaggio.js when the dogs run to the left

  if (reduce) {
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return;
  }

  var STRIDE = 260;     // px of scrolling for one running cycle
  var MAX_STEP = 0.032; // cycles per frame at most (~2 strides a second), so fast scrolling stays calm
  var lastY = window.scrollY, phase = 0, speed = 0, dir = 1, flip = 1, blend = 0, ticking = false;

  function onScroll() {
    updateVisibility();
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  function frame() {
    var y = window.scrollY, dy = y - lastY;
    lastY = y;
    if (dy !== 0) dir = dy > 0 ? 1 : -1;
    var v = Math.abs(dy);
    if (aboard && window.__runners.moving) v = Math.max(v, window.__runners.moving);   // still gliding along the route
    speed += (Math.min(v, 40) - speed) * (v > speed ? 0.3 : 0.025);
    var target = Math.min(speed / 3, 1);
    blend += (target - blend) * (target > blend ? 0.12 : 0.05);
    phase += Math.min(Math.max(v, speed) / STRIDE, MAX_STEP);
    var want = aboard ? (window.__runners.heading || 1) : dir;
    flip += (want - flip) * 0.18;

    poseAll(phase, blend, flip);

    if (blend > 0.01 || speed > 0.05 || Math.abs(want - flip) > 0.01 || (aboard && window.__runners.moving)) {
      requestAnimationFrame(frame);
    } else {
      blend = 0; speed = 0; flip = want;
      poseAll(phase, 0, flip);
      ticking = false;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.__runners.kick = onScroll;
  updateVisibility();
})();
