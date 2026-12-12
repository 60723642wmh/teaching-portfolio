// 散货船货舱分段几何建模
// 坐标约定（单位 m）：x 沿船长（0 为前端剖切面），y 向上（0 为基线），z 横向（+ 为右舷）
// 所有构件先按右舷写好横剖面坐标 [z, y]，再按 s = ±1 镜像到左舷
window.buildHull = function (THREE, mergeGeometries) {
  // ── 主要尺度 ──
  const L = 22.0;        // 分段长度
  const B2 = 16.0;       // 半宽
  const D = 18.0;        // 型深
  const HDB = 1.8;       // 双层底高
  const R = 2.0;         // 舭部半径
  const FS = 0.85;       // 肋距
  const HOP = [10, 16, 7.8];            // 底边舱：斜板从 (10, HDB) 到 (16, 7.8)
  const TOP_LOW = [16, 13.0];           // 顶边舱斜板下端（舷侧）
  const TOP_IN = [9.5, 16.8];           // 顶边舱斜板上端（舱口侧）
  const HATCH = 9.5;                    // 舱口半宽
  const COAM = 1.8;                     // 围板高
  const HATCH_END = 17.0;               // 舱口端围板位置
  const BHD_X = 19.5;                   // 横舱壁中面
  const TP = 0.03;                      // 板厚（显示用，略有放大）
  const TW = 0.02;                      // 骨材腹板厚
  const WEB_X = [];                     // 实肋板 / 强框肋位
  for (let i = 0; i < 8; i++) WEB_X.push(1.275 + 2.55 * i);

  const store = {}; // partId -> { side -> [geometry] }
  function add(id, side, g) {
    if (Array.isArray(g)) { g.forEach(x => add(id, side, x)); return; }
    store[id] = store[id] || {};
    (store[id][side] = store[id][side] || []).push(g);
  }

  // ── 基础几何工具 ──
  // 横剖面上从 p1 到 p2 的一条板，沿 x 从 x0 延伸到 x1
  function strip(p1, p2, x0, x1, t = TP) {
    const dz = p2[0] - p1[0], dy = p2[1] - p1[1];
    const len = Math.hypot(dz, dy);
    const g = new THREE.BoxGeometry(x1 - x0, t, len);
    g.rotateX(Math.atan2(-dy, dz));
    g.translate((x0 + x1) / 2, (p1[1] + p2[1]) / 2, (p1[0] + p2[0]) / 2);
    return g;
  }
  function polyStrips(pts, x0, x1, t) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) out.push(strip(pts[i], pts[i + 1], x0, x1, t));
    return out;
  }
  // 纵骨（角钢）：p 为板上焊接点，n 为指向骨材一侧的单位法向
  function stiffener(p, n, x0, x1, d = 0.3, fw = 0.1) {
    const top = [p[0] + n[0] * d, p[1] + n[1] * d];
    const tdir = [-n[1], n[0]];
    const fEnd = [top[0] + tdir[0] * fw, top[1] + tdir[1] * fw];
    return [strip(p, top, x0, x1, TW), strip(top, fEnd, x0, x1, TW)];
  }
  // 横向板（肋板、强框、肘板）：横剖面多边形 + 椭圆孔，厚度沿 x
  const toYZ = new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1);
  function transPlate(pts, holes, x, t = TP) {
    const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
    (holes || []).forEach(h => {
      const p = new THREE.Path();
      p.absellipse(-h[0], h[1], h[2], h[3], 0, Math.PI * 2, false);
      s.holes.push(p);
    });
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 20 });
    g.applyMatrix4(toYZ);
    g.translate(x - t / 2, 0, 0);
    return g;
  }
  // 纵向竖板（桁材）：x-y 平面多边形 + 孔，厚度沿 z
  function longPlate(pts, holes, z, t = TP) {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    (holes || []).forEach(h => {
      const p = new THREE.Path();
      p.absellipse(h[0], h[1], h[2], h[3], 0, Math.PI * 2, false);
      s.holes.push(p);
    });
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 20 });
    g.translate(0, 0, z - t / 2);
    return g;
  }
  // 由 8 个角点构成的凸六面体（墩座），自动校正面朝向
  function hexa(v) {
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const c = new THREE.Vector3();
    v.forEach(p => c.add(new THREE.Vector3(...p)));
    c.multiplyScalar(1 / 8);
    const pos = [];
    const A = new THREE.Vector3(), Bv = new THREE.Vector3(), C = new THREE.Vector3();
    faces.forEach(f => {
      [[f[0], f[1], f[2]], [f[0], f[2], f[3]]].forEach(tri => {
        A.set(...v[tri[0]]); Bv.set(...v[tri[1]]); C.set(...v[tri[2]]);
        const n = new THREE.Vector3().subVectors(Bv, A).cross(new THREE.Vector3().subVectors(C, A));
        const mid = new THREE.Vector3().add(A).add(Bv).add(C).multiplyScalar(1 / 3).sub(c);
        const order = n.dot(mid) >= 0 ? tri : [tri[0], tri[2], tri[1]];
        order.forEach(i => pos.push(...v[i]));
      });
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }
  function boxAt(cx, cy, cz, sx, sy, sz) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(cx, cy, cz);
    return g;
  }

  // 舭部圆弧点（右舷，从船底到舷侧）
  const bilgeArc = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / 10);
    bilgeArc.push([B2 - R + R * Math.cos(a), R + R * Math.sin(a)]);
  }
  // 顶边舱斜板：给定 y 求 z
  const topSlopeZ = y => TOP_IN[0] + (TOP_IN[1] - y) * (TOP_LOW[0] - TOP_IN[0]) / (TOP_IN[1] - TOP_LOW[1]);

  // ════════ 中线构件 ════════
  add('keelPlate', 0, strip([-0.9, 0], [0.9, 0], 0, L));
  add('innerBottom', 0, strip([-HOP[0], HDB], [HOP[0], HDB], 0, L));
  add('centerGirder', 0, boxAt(L / 2, HDB / 2, 0, L, HDB, TP));
  add('crossDeck', 0, strip([-HATCH, D], [HATCH, D], HATCH_END, L));
  add('hatchEndCoaming', 0, transPlate([[-HATCH, D], [HATCH, D], [HATCH, D + COAM], [-HATCH, D + COAM]], null, HATCH_END));
  add('coamingTopPlate', 0, boxAt(HATCH_END + 0.3, D + COAM, 0, 0.6, TP, 2 * HATCH + 0.6));

  // 横舱壁：下墩、上墩、槽型舱壁
  const lowTopY = HDB + 2.5, upBotY = 15.8;
  const lowTopZ = HOP[0] + (lowTopY - HDB);       // 下墩顶部与底边舱斜板交点
  const upBotZ = topSlopeZ(upBotY);               // 上墩底部与顶边舱斜板交点
  add('lowerStool', 0, hexa([
    [17.5, HDB, -HOP[0]], [21.5, HDB, -HOP[0]], [21.5, HDB, HOP[0]], [17.5, HDB, HOP[0]],
    [18.7, lowTopY, -lowTopZ], [20.3, lowTopY, -lowTopZ], [20.3, lowTopY, lowTopZ], [18.7, lowTopY, lowTopZ],
  ]));
  add('upperStool', 0, hexa([
    [18.7, upBotY, -upBotZ], [20.3, upBotY, -upBotZ], [20.3, upBotY, upBotZ], [18.7, upBotY, upBotZ],
    [18.2, D, -HATCH], [20.8, D, -HATCH], [20.8, D, HATCH], [18.2, D, HATCH],
  ]));
  {
    // 槽型剖面（z-x 平面）：面板 0.9 m，腹板投影 0.6 m，槽深 0.8 m
    const W = upBotZ, amp = 0.4, t = 0.04;
    const segs = [[0.9, 0], [0.6, 1], [0.9, 0], [0.6, -1]];
    let z = -W, x = BHD_X - amp, i = 0;
    const line = [[z, x]];
    while (z < W - 1e-6) {
      const [dz, dir] = segs[i % 4];
      let frac = 1, nz = z + dz;
      if (nz > W) { frac = (W - z) / dz; nz = W; }
      x += dir * 2 * amp * frac; z = nz;
      line.push([z, x]); i++;
    }
    const outline = line.map(([a, b]) => new THREE.Vector2(a, b + t / 2))
      .concat(line.slice().reverse().map(([a, b]) => new THREE.Vector2(a, b - t / 2)));
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: upBotY - lowTopY, bevelEnabled: false });
    g.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1));
    g.translate(0, lowTopY, 0);
    add('corrBhd', 0, g);
  }

  // ════════ 左右舷对称构件 ════════
  for (const s of [1, -1]) {
    const P = ([z, y]) => [z * s, y];               // 镜像
    const Ps = pts => pts.map(P);
    const N = ([nz, ny]) => [nz * s, ny];

    // ── 外板 ──
    add('bottomShell', s, strip(P([0.9, 0]), P([B2 - R, 0]), 0, L));
    add('bilgeStrake', s, polyStrips(Ps(bilgeArc), 0, L));
    add('sideShell', s, strip(P([B2, R]), P([B2, 16]), 0, L));
    add('sheerStrake', s, strip(P([B2, 16]), P([B2, D]), 0, L, 0.035));
    {
      const a = -Math.PI / 4;
      const p = [B2 - R + R * Math.cos(a), R + R * Math.sin(a)];
      const q = [p[0] + 0.4 * Math.SQRT1_2, p[1] - 0.4 * Math.SQRT1_2];
      add('bilgeKeel', s, strip(P(p), P(q), 3, 19, 0.025));
    }

    // ── 甲板 ──
    add('deckPlate', s, strip(P([HATCH, D]), P([14.5, D]), 0, L));
    add('stringerPlate', s, strip(P([14.5, D]), P([B2, D]), 0, L, 0.035));
    for (let z = 10.3; z < 15.6; z += FS) add('deckLong', s, stiffener(P([z, D - TP / 2]), N([0, -1]), 0, L));

    // ── 双层底 ──
    const girderHoles = [];
    for (let i = 1; i <= 7; i++) girderHoles.push([2.55 * i, HDB / 2, 0.45, 0.35]);
    for (const zg of [5, 10]) add('sideGirder', s, longPlate([[0, 0], [L, 0], [L, HDB], [0, HDB]], girderHoles, zg * s));
    for (const x of WEB_X) {
      add('solidFloor', s, transPlate(Ps([[0.02, 0], [HOP[0], 0], [HOP[0], HDB], [0.02, HDB]]),
        [P([2.5, 0.9]).concat([0.6, 0.4]), P([7.5, 0.9]).concat([0.6, 0.4])], x));
    }
    const nearGirder = z => [0, 5, 10].some(g => Math.abs(z - g) < 0.3);
    for (let z = FS; z < B2 - R - 0.3; z += FS) {
      if (nearGirder(z)) continue;
      add('bottomLong', s, stiffener(P([z, TP / 2]), N([0, 1]), 0, L));
    }
    for (let z = FS; z < HOP[0] - 0.2; z += FS) {
      if (nearGirder(z)) continue;
      add('innerBottomLong', s, stiffener(P([z, HDB - TP / 2]), N([0, -1]), 0, L));
    }

    // ── 底边舱 ──
    const hopA = [HOP[0], HDB], hopB = [HOP[1], HOP[2]];
    add('hopperSlope', s, strip(P(hopA), P(hopB), 0, L));
    for (const x of WEB_X) {
      add('hopperWeb', s, transPlate(Ps([[HOP[0], 0], ...bilgeArc, hopB, hopA]), [P([13.5, 2.2]).concat([1.0, 0.7])], x));
    }
    {
      const len = Math.hypot(hopB[0] - hopA[0], hopB[1] - hopA[1]);
      const u = [(hopB[0] - hopA[0]) / len, (hopB[1] - hopA[1]) / len];
      for (let d = FS; d < len - 0.4; d += FS) {
        add('hopperLong', s, stiffener(P([hopA[0] + u[0] * d, hopA[1] + u[1] * d]), N([u[1], -u[0]]), 0, L, 0.25));
      }
      for (let y = 2.6; y < HOP[2] - 0.5; y += FS) add('hopperLong', s, stiffener(P([B2, y]), N([-1, 0]), 0, L, 0.25));
    }

    // ── 顶边舱 ──
    add('topsideSlope', s, strip(P(TOP_LOW), P(TOP_IN), 0, L));
    add('topsideVert', s, strip(P(TOP_IN), P([HATCH, D]), 0, L));
    for (const x of WEB_X) {
      add('topsideWeb', s, transPlate(Ps([TOP_LOW, [B2, D], [HATCH, D], TOP_IN]), [P([13.4, 16.6]).concat([1.2, 0.55])], x));
    }
    {
      const len = Math.hypot(TOP_IN[0] - TOP_LOW[0], TOP_IN[1] - TOP_LOW[1]);
      const u = [(TOP_IN[0] - TOP_LOW[0]) / len, (TOP_IN[1] - TOP_LOW[1]) / len];
      for (let d = FS; d < len - 0.4; d += FS) {
        add('topsideLong', s, stiffener(P([TOP_LOW[0] + u[0] * d, TOP_LOW[1] + u[1] * d]), N([-u[1], u[0]]), 0, L, 0.25));
      }
      for (let y = 13.85; y < D - 0.6; y += FS) add('topsideLong', s, stiffener(P([B2, y]), N([-1, 0]), 0, L, 0.25));
    }

    // ── 舷侧肋骨与肘板（每个肋位） ──
    const fz = B2 - 0.35;                           // 肋骨腹板内缘
    const yLow = HDB + (fz - HOP[0]);               // 肋骨内缘与底边舱斜板交点
    const yHigh = TOP_IN[1] - (fz - TOP_IN[0]) * (TOP_IN[1] - TOP_LOW[1]) / (TOP_LOW[0] - TOP_IN[0]);
    for (let k = 0; k < 26; k++) {
      const x = 0.425 + FS * k;
      if (Math.abs(x - BHD_X) < 0.6) continue;
      add('sideFrame', s, transPlate(Ps([[B2, HOP[2]], [fz, yLow], [fz, yHigh], [B2, TOP_LOW[1]]]), null, x, TW));
      add('sideFrame', s, boxAt(x, (yLow + yHigh) / 2, s * (fz - 0.01), 0.15, yHigh - yLow, TW));
      const zb = fz - 1.4;
      add('frameBracketLower', s, transPlate(Ps([[fz, yLow], [fz, yLow + 1.4], [zb, HDB + (zb - HOP[0])]]), null, x, TW));
      add('frameBracketUpper', s, transPlate(Ps([[fz, yHigh], [fz, yHigh - 1.4], [zb, TOP_IN[1] - (zb - TOP_IN[0]) * 3.8 / 6.5]]), null, x, TW));
    }

    // ── 横舱壁端部平板（简化） ──
    add('bhdSidePlate', s, transPlate(Ps([[upBotZ, lowTopY], [lowTopZ, lowTopY], hopB, TOP_LOW, [upBotZ, upBotY]]), null, BHD_X, 0.04));

    // ── 舱口 ──
    add('hatchSideCoaming', s, strip(P([HATCH, D]), P([HATCH, D + COAM]), 0, HATCH_END));
    add('coamingTopPlate', s, strip(P([HATCH - 0.05, D + COAM]), P([HATCH + 0.6, D + COAM]), 0, HATCH_END + 0.6));
    for (const x of WEB_X) {
      if (x > HATCH_END) continue;
      add('coamingStay', s, transPlate(Ps([[HATCH, D], [HATCH + 1.3, D], [HATCH, D + COAM - 0.05]]), null, x, TW));
    }
    add('hatchCover', s, boxAt(HATCH_END / 2, D + COAM + 0.35, s * (HATCH + 0.4) / 2, HATCH_END - 0.2, 0.6, HATCH + 0.36));
  }

  // ── 合并：每个构件每舷合成一个网格，便于点选 ──
  const meshes = [];
  for (const id in store) {
    for (const side in store[id]) {
      const geos = store[id][side].map(g => {
        const ng = g.index ? g.toNonIndexed() : g;
        ng.deleteAttribute('uv');
        return ng;
      });
      const merged = mergeGeometries(geos, false);
      merged.computeBoundingBox();
      meshes.push({ id, side: Number(side), geometry: merged });
    }
  }
  return { meshes, size: { L, B: 2 * B2, D: D + COAM } };
};
