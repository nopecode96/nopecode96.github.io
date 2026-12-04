const LANG = document.documentElement.lang === 'id' ? 'id' : 'en';
const T = (en, id) => (LANG === 'id' ? id : en);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Email is assembled only when the button is used, so it is not in the page text */
document.querySelectorAll('[data-mail]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const [u, d] = a.dataset.mail.split('|').map((x) => [...x].reverse().join(''));
  location.href = 'mailto:' + u + '@' + d;
}));

/* Reveal on scroll, and start the chat sequence when it is seen */
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in', 'play'); io.unobserve(e.target); }
}, { threshold: 0.2 });
document.querySelectorAll('.reveal, .chat').forEach((el) => io.observe(el));

/* Screenshots start tilted in 3D and straighten as they reach the middle of the screen */
const tilts = [...document.querySelectorAll('.tilt')];
const pointer = { x: 0, y: 0 };
function updateTilts() {
  const vh = innerHeight;
  for (const el of tilts) {
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2;
    const p = Math.max(0, 1 - Math.min(1, Math.abs(center - vh * 0.5) / (vh * 0.75)));
    const ease = 1 - Math.pow(1 - p, 3);
    const side = el.dataset.tilt === 'right' ? -1 : 1;
    const rx = (1 - ease) * 16 + pointer.y * -3;
    const ry = side * (1 - ease) * 22 + pointer.x * 4;
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(0.9 + ease * 0.1).toFixed(3)})`;
    const stack = el.querySelector('.stack');
    if (stack) {
      const spread = 1 - ease;
      stack.querySelector('.s1').style.transform = `translateZ(${-60 - spread * 80}px) translateX(${-spread * 30}px) rotate(-6deg)`;
      stack.querySelector('.s3').style.transform = `translateZ(${-20 - spread * 60}px) translateX(${spread * 30}px) rotate(5deg)`;
    }
  }
}
if (!reduce) {
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { updateTilts(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; onScroll(); }, { passive: true });
  updateTilts();
}

/* Animated workflows: nodes, elbow links, packets that travel the active path */
const NW = 180, NH = 62;
const FLOWS = {
  akpjuts: {
    h: 250,
    nodes: {
      a: [20, 20, T('Contractor signs up', 'Rekanan mendaftar'), 'app.akpjuts.id'],
      b: [280, 20, T('Documents verified', 'Dokumen diverifikasi'), T('admin · satker desk', 'admin · meja satker')],
      c: [540, 20, T('Contract e-signed', 'Kontrak di-e-sign'), 'HMAC SHA-256'],
      d: [800, 20, T('Poles geotagged', 'Tiang di-geotag'), T('Flutter · GPS + time', 'Flutter · GPS + waktu')],
      e: [800, 160, T('Progress checked', 'Progres dicek'), T('S-curve vs plan', 'kurva S vs rencana')],
      f: [540, 160, T('Payment released', 'Dana dicairkan'), T('staged terms', 'per termin')],
      g: [280, 160, T('Audit bundle', 'Bundel audit'), T('6 PDFs + QR codes', '6 PDF + kode QR')],
      h: [20, 160, T('Anyone verifies', 'Siapa pun bisa cek'), 'akpjuts.id/verify'],
    },
    edges: [['a','b'],['b','c'],['c','d'],['d','e'],['e','f'],['f','g'],['g','h']],
    scenes: [{ path: ['a','b','c','d','e','f','g','h'], say: T('<b>Eight statuses, one direction.</b> Money moves only after the field data checks out.', '<b>Delapan status, satu arah.</b> Dana bergerak hanya setelah data lapangan lolos cek.') }],
  },
  locallytrip: {
    h: 330,
    nodes: {
      in: [20, 134, T('New story', 'Cerita baru'), T('written in Indonesian', 'ditulis dalam Bahasa')],
      g: [300, 10, T('Gemini models', 'Model Gemini'), T('tried in order', 'dicoba berurutan'), 'ai'],
      m: [300, 92, T('Translation API', 'API terjemahan'), 'MyMemory'],
      hx: [300, 174, T('Heuristic', 'Heuristik'), T('keeps formatting', 'format tetap rapi')],
      o: [300, 256, T('Original text', 'Teks asli'), T('never blank', 'tidak pernah kosong')],
      out: [800, 134, T('English version', 'Versi Inggris'), T('Markdown intact', 'Markdown utuh')],
      log: [800, 256, T('Quota log', 'Log kuota'), T('every AI call', 'tiap panggilan AI'), 'ai'],
    },
    edges: [['in','g','ai'],['g','m','fb'],['m','hx','fb'],['hx','o','fb'],['g','out','ai'],['m','out'],['hx','out'],['o','out'],['g','log','ai']],
    scenes: [
      { path: ['in','g','out'], also: ['log'], down: [], say: T('<b>Normal day:</b> Gemini translates, the call is logged against the quota.', '<b>Hari normal:</b> Gemini menerjemahkan, panggilannya tercatat di log kuota.') },
      { path: ['in','g','m','out'], down: ['g'], say: T('<b>Gemini fails:</b> the translation API takes over. Readers never notice.', '<b>Gemini gagal:</b> API terjemahan mengambil alih. Pembaca tidak sadar.') },
      { path: ['in','g','m','hx','out'], down: ['g','m'], say: T('<b>Both services down:</b> a heuristic pass keeps the layout and fills what it can.', '<b>Dua layanan mati:</b> heuristik menjaga tata letak dan mengisi yang bisa.') },
      { path: ['in','g','m','hx','o','out'], down: ['g','m','hx'], say: T('<b>Worst case:</b> the original text is shown. Never an empty page.', '<b>Skenario terburuk:</b> teks asli yang tampil. Halaman tidak pernah kosong.') },
    ],
  },
  etalase: {
    h: 270,
    nodes: {
      msg: [20, 104, T('Seller asks', 'Seller bertanya'), T('on Telegram', 'di Telegram')],
      esc: [260, 104, T('Escalation check', 'Cek eskalasi'), T('rules, no model', 'aturan, tanpa model')],
      hum: [520, 10, T('Human team', 'Tim manusia'), T('payouts, consulting', 'pencairan, konsultasi'), 'human'],
      gem: [520, 104, 'Gemini 2.5 Flash', T('grounded in the KB', 'berbasis knowledge base'), 'ai'],
      faq: [520, 198, T('Rule-based FAQ', 'FAQ berbasis aturan'), T('when the model is down', 'saat model mati')],
      rep: [800, 104, T('Answer sent', 'Jawaban terkirim'), T('same chat', 'di chat yang sama')],
    },
    edges: [['msg','esc'],['esc','hum'],['esc','gem','ai'],['gem','faq','fb'],['hum','rep'],['gem','rep','ai'],['faq','rep']],
    scenes: [
      { path: ['msg','esc','gem','rep'], down: [], say: T('<b>"How do I add a custom domain?"</b> The model answers from the knowledge base.', '<b>"Cara pasang domain sendiri?"</b> Model menjawab dari knowledge base.') },
      { path: ['msg','esc','hum','rep'], down: [], say: T('<b>"My payout hasn\'t arrived."</b> Money never goes to the model. A person replies.', '<b>"Dana saya belum masuk."</b> Urusan uang tidak pernah ke model. Manusia yang membalas.') },
      { path: ['msg','esc','gem','faq','rep'], down: ['gem'], say: T('<b>Model unavailable:</b> the FAQ rules answer instead of an error.', '<b>Model tidak tersedia:</b> aturan FAQ yang menjawab, bukan pesan error.') },
    ],
  },
  asistencuan: {
    h: 290,
    nodes: {
      tr: [20, 114, T("Today's product", 'Produk hari ini'), T('trending today', 'sedang tren')],
      ai: [270, 114, T('AI writer', 'Penulis AI'), T('one prompt, five parts', 'satu prompt, lima bagian'), 'ai'],
      hk: [530, 0, 'Hook', T('stops the scroll', 'bikin berhenti scroll'), 'ai'],
      sh: [530, 76, T('Shot list', 'Daftar shot'), T('hands, no face', 'tangan, tanpa wajah'), 'ai'],
      vo: [530, 152, 'Voiceover', T('read over the clip', 'dibacakan di video'), 'ai'],
      cp: [530, 228, 'Caption', T('hashtags included', 'lengkap dengan hashtag'), 'ai'],
      wa: [800, 114, T('WhatsApp message', 'Pesan WhatsApp'), T('to every subscriber', 'ke tiap pelanggan'), 'human'],
    },
    edges: [['tr','ai','ai'],['ai','hk','ai'],['ai','sh','ai'],['ai','vo','ai'],['ai','cp','ai'],['hk','wa','ai'],['sh','wa','ai'],['vo','wa','ai'],['cp','wa','ai']],
    scenes: [{ path: ['tr','ai',['hk','sh','vo','cp'],'wa'], say: T('<b>One product in, one message out.</b> Sellers just record and post.', '<b>Satu produk masuk, satu pesan keluar.</b> Seller tinggal rekam dan posting.') }],
  },
  forwarding: {
    h: 270,
    nodes: {
      ta: [20, 20, 'pt-a.sistem…', T('tenant subdomain', 'subdomain tenant')],
      tb: [20, 188, 'pt-b.sistem…', T('tenant subdomain', 'subdomain tenant')],
      mw: [240, 104, 'Edge middleware', T('resolves the tenant', 'mengenali tenant')],
      q: [460, 104, T('Scoped query', 'Query terbatas'), 'WHERE tenantId = …'],
      job: [680, 20, 'Job file', T('AWB · BL · DO as PDF', 'AWB · BL · DO jadi PDF')],
      inv: [680, 188, 'Invoice', T('freight VAT applied', 'PPN freight otomatis')],
    },
    edges: [['ta','mw'],['tb','mw'],['mw','q'],['q','job'],['q','inv']],
    scenes: [
      { path: ['ta','mw','q','job'], say: T('<b>Company A</b> opens a job file. Only A\'s rows are reachable.', '<b>Perusahaan A</b> membuka job file. Hanya data A yang terjangkau.') },
      { path: ['tb','mw','q','inv'], say: T('<b>Company B</b> issues an invoice through the same code, isolated by tenant.', '<b>Perusahaan B</b> menerbitkan invoice lewat kode yang sama, terpisah per tenant.') },
    ],
    auto: true,
  },
};
const SVGNS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, parent) => { const e = document.createElementNS(SVGNS, n); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
function elbow(A, B) {
  const [ax, ay] = A, [bx, by] = B;
  if (ax === bx) { const x = ax + NW / 2; return by > ay ? `M${x} ${ay + NH}V${by}` : `M${x} ${ay}V${by + NH}`; }
  const fwd = bx > ax;
  const x1 = fwd ? ax + NW : ax, x2 = fwd ? bx : bx + NW, y1 = ay + NH / 2, y2 = by + NH / 2;
  const mx = (x1 + x2) / 2;
  return y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${mx - 10}Q${mx} ${y1} ${mx} ${y1 + Math.sign(y2 - y1) * 10}V${y2 - Math.sign(y2 - y1) * 10}Q${mx} ${y2} ${mx + (fwd ? 10 : -10)} ${y2}H${x2}`;
}
function buildFlow(box) {
  const def = FLOWS[box.dataset.flow];
  const svg = el('svg', { viewBox: `0 0 990 ${def.h}`, role: 'img', 'aria-label': box.querySelector('h4').textContent });
  const defs = el('defs', {}, svg);
  const f = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  el('feGaussianBlur', { stdDeviation: '3', result: 'b' }, f);
  const m = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
  const eg = el('g', {}, svg), ng = el('g', {}, svg), pg = el('g', {}, svg);
  const edges = {};
  for (const [a, b, kind] of def.edges) edges[a + '>' + b] = el('path', { d: elbow(def.nodes[a], def.nodes[b]), class: 'e' + (kind ? ' ' + kind : '') }, eg);
  const nodes = {};
  for (const [id, [x, y, t, sub, kind]] of Object.entries(def.nodes)) {
    const g = el('g', { class: 'n' + (kind ? ' ' + kind : ''), transform: `translate(${x} ${y})` }, ng);
    el('rect', { width: NW, height: NH, rx: 12 }, g);
    el('text', { x: 14, y: 27, class: 't' }, g).textContent = t;
    el('text', { x: 14, y: 46, class: 's' }, g).textContent = sub;
    nodes[id] = g;
  }
  box.querySelector('.flow-canvas').appendChild(svg);
  const say = box.querySelector('.say');
  let scene = 0, token = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function reset(sc) {
    Object.values(nodes).forEach((n) => n.classList.remove('lit', 'down'));
    Object.values(edges).forEach((e) => e.classList.remove('on'));
    (sc.down || []).forEach((id) => nodes[id].classList.add('down'));
    say.innerHTML = sc.say;
  }
  async function travel(path, my) {
    const kind = path.classList.contains('ai') ? 'ai' : path.classList.contains('fb') ? 'fb' : '';
    path.classList.add('on');
    if (reduce) return;
    const dot = el('circle', { r: 4.5, class: 'pkt ' + kind }, pg);
    const len = path.getTotalLength(), dur = Math.max(450, len * 2.2), t0 = performance.now();
    await new Promise((res) => {
      const step = (t) => {
        if (my !== token) { dot.remove(); return res(); }
        const k = Math.min(1, (t - t0) / dur), pt = path.getPointAtLength(len * k);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        k < 1 ? requestAnimationFrame(step) : (dot.remove(), res());
      };
      requestAnimationFrame(step);
    });
  }
  async function play(i) {
    const my = ++token, sc = def.scenes[i];
    reset(sc);
    const steps = sc.path;
    [].concat(steps[0]).forEach((id) => nodes[id].classList.add('lit'));
    if (reduce) {
      steps.flat().forEach((id) => nodes[id].classList.add('lit'));
      for (let k = 1; k < steps.length; k++) for (const a of [].concat(steps[k - 1])) for (const b of [].concat(steps[k])) edges[a + '>' + b]?.classList.add('on');
      (sc.also || []).forEach((id) => nodes[id].classList.add('lit'));
      return;
    }
    for (let k = 1; k < steps.length && my === token; k++) {
      const from = [].concat(steps[k - 1]), to = [].concat(steps[k]);
      const runs = [];
      for (const a of from) for (const b of to) if (edges[a + '>' + b]) runs.push(travel(edges[a + '>' + b], my));
      if (k === 1 && sc.also) for (const id of sc.also) for (const a of from) if (edges[a + '>' + id]) runs.push(travel(edges[a + '>' + id], my).then(() => nodes[id].classList.add('lit')));
      await Promise.all(runs);
      if (my !== token) return;
      to.forEach((id) => nodes[id].classList.add('lit'));
      await wait(180);
    }
    await wait(2200);
    if (my !== token) return;
    if (def.auto || def.scenes.length === 1) { scene = (scene + 1) % def.scenes.length; setPressed(); }
    play(scene);
  }
  const btns = [...box.querySelectorAll('.scen button')];
  function setPressed() { btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === scene))); }
  btns.forEach((b) => b.addEventListener('click', () => { scene = +b.dataset.i; setPressed(); play(scene); }));
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; play(scene); }
    else if (!e.isIntersecting && started) { started = false; token++; }
  }, { threshold: 0.25 }).observe(box);
}
document.querySelectorAll('.flow').forEach(buildFlow);

/* Hero: the five systems as a live 3D map around one core.
   Blue nodes have AI in the loop; data pulses travel along their links. */
async function hero() {
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  let THREE, renderer;
  try {
    THREE = await import('/assets/three.module.min.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.6, 9.5);

  const AI = new THREE.Color('#8CA4FF'), CORE = new THREE.Color('#6F8A84'), INK = new THREE.Color('#E9EFED');
  const world = new THREE.Group();
  scene.add(world);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({ color: INK, wireframe: true, transparent: true, opacity: 0.35 }));
  const coreIn = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0),
    new THREE.MeshBasicMaterial({ color: AI, transparent: true, opacity: 0.18 }));
  world.add(core, coreIn);

  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.3, 'rgba(255,255,255,0.45)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();

  // AK-PJUTS, Locallytrip, Etalase, AsistenCuan, SistemForwarding
  const systems = [
    { ai: false, r: 3.0, tilt: 0.35, speed: 0.10, phase: 0.0 },
    { ai: true,  r: 3.6, tilt: -0.5, speed: 0.08, phase: 1.3 },
    { ai: true,  r: 2.6, tilt: 0.9,  speed: 0.12, phase: 2.6 },
    { ai: true,  r: 4.1, tilt: -0.15, speed: 0.06, phase: 3.9 },
    { ai: false, r: 3.3, tilt: -0.85, speed: 0.09, phase: 5.1 },
  ];
  for (const s of systems) {
    const color = s.ai ? AI : CORE;
    const orbit = new THREE.Group(); orbit.rotation.x = s.tilt; orbit.rotation.z = s.tilt * 0.4; world.add(orbit);
    const ring = new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, s.r, s.r).getPoints(128).map(p => new THREE.Vector3(p.x, 0, p.y)));
    orbit.add(new THREE.LineLoop(ring, new THREE.LineBasicMaterial({ color, transparent: true, opacity: s.ai ? 0.22 : 0.12 })));
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(s.ai ? 0.2 : 0.17, 0), new THREE.MeshBasicMaterial({ color }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: s.ai ? 0.9 : 0.4, depthWrite: false }));
    halo.scale.setScalar(s.ai ? 0.95 : 0.6);
    node.add(halo); orbit.add(node);
    const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: s.ai ? 0.45 : 0.2 }));
    orbit.add(link);
    const pulses = [];
    if (s.ai) for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: AI, transparent: true, depthWrite: false }));
      sp.scale.setScalar(0.28); orbit.add(sp); pulses.push({ sp, off: i / 3 });
    }
    Object.assign(s, { node, link, pulses });
  }

  const N = 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 7 + Math.random() * 14, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#9FB3AD', size: 0.035, transparent: true, opacity: 0.55 }));
  scene.add(dust);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    world.position.x = w > 860 ? 3.3 : 0.6; world.position.y = w > 860 ? 0 : 2.6;
  }
  addEventListener('resize', resize); resize();

  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const tmp = new THREE.Vector3();
  function frame(t) {
    const time = t / 1000;
    core.rotation.y = time * 0.15; core.rotation.x = time * 0.07;
    coreIn.rotation.y = -time * 0.3; coreIn.scale.setScalar(1 + Math.sin(time * 2) * 0.06);
    for (const s of systems) {
      const a = s.phase + time * s.speed * 2;
      s.node.position.set(Math.cos(a) * s.r, 0, Math.sin(a) * s.r);
      s.node.rotation.y = time;
      const arr = s.link.geometry.attributes.position.array;
      arr[3] = s.node.position.x; arr[5] = s.node.position.z; s.link.geometry.attributes.position.needsUpdate = true;
      for (const p of s.pulses) {
        const k = (time * 0.45 + p.off) % 1;
        p.sp.position.copy(tmp.copy(s.node.position).multiplyScalar(k));
        p.sp.material.opacity = Math.sin(k * Math.PI) * 0.95;
      }
    }
    dust.rotation.y = time * 0.01;
    world.rotation.y += (mx * 0.5 - world.rotation.y) * 0.04;
    world.rotation.x += (my * 0.25 + 0.12 - world.rotation.x) * 0.04;
    renderer.render(scene, camera);
  }
  if (reduce) { frame(4000); return; }
  let running = true;
  new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) requestAnimationFrame(loop); }).observe(canvas);
  function loop(t) { if (!running) return; frame(t); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
}
hero();
