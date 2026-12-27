// Right-handed coordinates in model space. Orthographic camera and
// depth-sorted vector geometry keep the same model available in printed reports.
globalThis.Scene20 = function (lab, v, cam = {}, mini = false) {
  const { exp, sin, cos, sqrt, hypot, PI, abs, min, max } = Math,
    D = PI / 180,
    tau = 2 * PI,
    yaw = cam.yaw ?? -0.52,
    pitch = cam.pitch ?? 0.36,
    scale = (cam.zoom || 1) * 46,
    sa = sin(yaw),
    ca = cos(yaw),
    sp = sin(pitch),
    cp = cos(pitch),
    p = ([x, y, z]) => [
      300 + scale * (x * ca - z * sa),
      183 - scale * (y * cp - (x * sa + z * ca) * sp),
      y * sp + (x * sa + z * ca) * cp,
    ],
    plus = (a, b) => a.map((t, i) => t + b[i]),
    mul = (a, f) => a.map((t) => t * f),
    sub = (a, b) => plus(a, mul(b, -1)),
    unit = (a) => mul(a, 1 / (hypot(...a) || 1)),
    cross = ([x, y, z], [i, j, k]) => [y * k - z * j, z * i - x * k, x * j - y * i],
    rnd = (x) => Math.round(x * 10) / 10,
    points = (a) => a.map((q) => rnd(q[0]) + "," + rnd(q[1])).join(" "),
    rgb = (col, f) =>
      "rgb(" +
      [1, 3, 5].map((k) => min(255, Math.round(parseInt(col.slice(k, k + 2), 16) * f))).join(",") +
      ")",
    faces = [],
    seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    cyan = "#62eddc",
    navy = "#324c6a",
    dark = "#192c43",
    white = "#daf2ff",
    orange = "#ff9848",
    steel = "#92aecb",
    blue = "#5c9dff",
    accent = Engineering.dept[lab.d][2];
  const face = (q, c, edge = "", lit = true) => {
    const pts = q.map(p),
      n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))),
      light = lit ? 0.47 + 0.36 * abs(n[1]) + 0.22 * abs(n[2]) + 0.18 * (n[0] * n[1]) : 1,
      col = rgb(c, light);
    faces.push([
      pts.reduce((a, b) => a + b[2], 0) / q.length,
      '<polygon points="' +
        points(pts) +
        '" fill="' +
        col +
        '" stroke="' +
        (edge || col) +
        '" stroke-width=".7"/>',
    ]);
  };
  function line(q, c = cyan, w = 1.6, fg = false, dash = "") {
    const pts = q.map(p);
    faces.push([
      fg ? 100 : pts.reduce((a, b) => a + b[2], 0) / q.length,
      '<polyline fill="none" points="' +
        points(pts) +
        '" stroke="' +
        c +
        '" stroke-width="' +
        w +
        '" stroke-dasharray="' +
        dash +
        '" stroke-linecap="round" stroke-linejoin="round"/>',
    ]);
  }
  function dot(q, r, c, front = true) {
    let [x, y, z] = p(q);
    faces.push([
      front ? 101 : z,
      '<circle cx="' +
        rnd(x) +
        '" cy="' +
        rnd(y) +
        '" r="' +
        r +
        '" fill="' +
        c +
        '" stroke="#142939" stroke-width="1.4"/>',
    ]);
  }
  function prism(a, b, w, h, c, ref = [0, 0, 1]) {
    let x = unit(sub(b, a)),
      y = unit(cross(ref, x));
    if (hypot(...y) < 0.01) y = [0, 1, 0];
    let z = cross(x, y);
    const end = (m) =>
      [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ].map(([j, k]) => plus(plus(m, mul(y, (w * j) / 2)), mul(z, (h * k) / 2)));
    let e = end(a),
      f = end(b);
    face(e, c);
    face(f, c);
    e.forEach((q, i) => {
      let j = (i + 1) % 4;
      face([q, e[j], f[j], f[i]], c);
    });
  }
  function box(x, y, z, w, h, l, c) {
    prism([x - w / 2, y, z], [x + w / 2, y, z], h, l, c);
  }
  function cyl(a, b, r, c, r2 = r, sides = mini ? 12 : 24) {
    let axis = unit(sub(b, a)),
      u = unit(cross(axis, abs(axis[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
      w = cross(axis, u);
    let ring = (q, rad) =>
      seq(sides, (i) => {
        let t = (i * tau) / sides;
        return plus(q, plus(mul(u, rad * cos(t)), mul(w, rad * sin(t))));
      });
    let s = ring(a, r),
      t = ring(b, r2);
    s.forEach((q, i) => {
      let j = (i + 1) % sides;
      face([q, s[j], t[j], t[i]], c);
    });
    face(s, c);
    face(t, c);
  }
  function disk(q, r, w, c) {
    cyl(plus(q, [0, 0, -w / 2]), plus(q, [0, 0, w / 2]), r, c);
  }
  function arrow(a, b, col) {
    const d = unit(sub(b, a)),
      base = plus(b, mul(d, -0.42));
    cyl(a, base, 0.055, col);
    cyl(base, b, 0.19, col, 0.005);
  }
  const [a, b, c] = v,
    id = lab.id,
    m = lab.run(...v),
    s = m[0],
    frac = (a - lab.inputs[0][3]) / (lab.inputs[0][4] - lab.inputs[0][3]);
  const circle = (q, r, flat = false) =>
    seq(65, (i) =>
      plus(q, [
        r * cos((i * tau) / 64),
        flat ? 0 : r * sin((i * tau) / 64),
        flat ? r * sin((i * tau) / 64) : 0,
      ]),
    );
  let bg = '<g fill="none" stroke="#6392bf" stroke-width=".8" opacity=".18">';
  for (let i = -11; i <= 11; i++)
    for (let j of [0, 1]) {
      let pts = [-12, 12].map((t) => p(j ? [i, -2.25, t] : [t, -2.25, i]));
      bg += '<polyline points="' + points(pts) + '"/>';
    }
  bg += "</g>";
  if (id === "arm" || id === "control") {
    let h = id === "arm" ? a : m[0],
      k = id === "arm" ? b : -45,
      L = id === "arm" ? c / 13 : 2.3;
    let base = [-1.85, -1.32, 0],
      j = plus(base, [L * cos(h * D), L * sin(h * D), 0]),
      tip = plus(j, [L * cos((h + k) * D), L * sin((h + k) * D), 0]);
    if (!mini)
      for (let r of [1.35, 2.8, 4.3]) line(circle([-1.85, -2.22, 0], r, true), "#45768a", 1, false, "4 5");
    cyl([-1.85, -2.2, 0], [-1.85, -2, 0], 1.12, navy);
    cyl([-1.85, -2, 0], [-1.85, -1.6, 0], 0.96, orange, 0.66);
    function limb(u, v, width) {
      prism(u, v, width, 0.63, orange);
      const vec = sub(v, u);
      for (let z of [0.33, -0.33]) {
        let off = [0, 0, z];
        prism(
          plus(plus(u, mul(vec, 0.22)), off),
          plus(plus(u, mul(vec, 0.78)), off),
          width * 0.45,
          0.04,
          "#d96720",
        );
        prism(
          plus(plus(u, mul(vec, 0.27)), off),
          plus(plus(u, mul(vec, 0.7)), off),
          width * 0.1,
          0.065,
          "#ffc275",
        );
      }
    }
    limb(base, j, 0.74);
    limb(j, tip, 0.56);
    for (let [i, q] of [base, j, tip].entries()) {
      let r = [0.62, 0.51, 0.35][i];
      disk(q, r, 0.91, orange);
      disk(q, r * 0.8, 0.99, navy);
      disk(q, r * 0.58, 1.03, steel);
      disk(q, r * 0.28, 1.07, dark);
      for (let z of [-0.55, 0.55]) dot(plus(q, [0, 0, z]), 3, cyan, false);
    }
    cyl(tip, plus(tip, [0, -0.46, 0]), 0.19, steel);
    let gr = plus(tip, [0, -0.51, 0]);
    box(...gr, 0.69, 0.2, 0.38, navy);
    for (let dx of [-0.28, 0.28])
      prism(plus(gr, [dx, 0, 0]), plus(gr, [dx * 0.55, -0.46, 0]), 0.12, 0.22, white);
    line([tip, [tip[0], -2.21, 0]], cyan, 1.2, false, "4 4");
    line(circle([tip[0], -2.21, 0], 0.25, true), cyan, 2);
  } else if (lab.d === 2) {
    let span = id === "stress" ? 3.5 : id === "truss" ? b * 0.54 + 1.35 : 2.3 + 2.15 * frac,
      y = -0.6;
    if (id === "stress") {
      cyl([-2.9, 0, 0], [2.9, 0, 0], sqrt(b) * 0.04, steel);
      for (let k of [-1, 1]) {
        box(3 * k, 0, 0, 0.25, 2.5, 2.6, accent);
        arrow([3 * k, 0, 0], [k * (4 + frac), 0, 0], orange);
      }
    } else {
      for (let x of [-span, span]) {
        box(x, -1.98, 0, 1, 0.35, 1.65, navy);
        cyl([x, -1.8, 0], [x, y - 0.2, 0], 0.6, steel, 0.25);
      }
      box(0, y, 0, 2 * span + 0.4, 0.28, 1.25, steel);
      if (id === "truss" || id === "bridge") {
        let n = id === "bridge" ? 6 : 1;
        for (let z of [-0.55, 0.55])
          for (let i = 0; i < n; i++) {
            let u = -span + (i * span * 2) / n,
              w = u + (span * 2) / n,
              h = y + (id === "bridge" ? 1 : c * 0.63);
            prism([u, y, z], [(u + w) / 2, h, z], 0.15, 0.15, accent);
            prism([(u + w) / 2, h, z], [w, y, z], 0.15, 0.15, accent);
            if (i + 1 < n)
              prism([(u + w) / 2, h, z], [(u + w) / 2 + (2 * span) / n, h, z], 0.12, 0.13, white);
            if (z > 0) arrow([(u + w) / 2, h + 1.27, 0], [(u + w) / 2, h + 0.13, 0], orange);
          }
      } else {
        box(0, y + 0.19, 0, span * 2 + 0.5, 0.12, 1.34, cyan);
        arrow([0, 1.3 + b / 2400, 0], [0, y + 0.31, 0], orange);
        for (let k of [-1, 1]) arrow([k * span, -2.45, 0.94], [k * span, -0.75, 0.94], cyan);
        line(
          seq(41, (i) => {
            let x = i / 20 - 1;
            return [x * span, y - 0.2 - min(0.97, m[2] * 0.024) * (1 - x * x), 0.72];
          }),
          orange,
          2.8,
          true,
        );
      }
    }
  } else if (lab.d === 4) {
    if (id === "orbit") {
      let r = 1.35,
        orbit = 2.25 + frac * 2;
      disk([0, 0, 0], r, 0.06, "#316897");
      for (let j = -4; j <= 4; j++)
        line(circle([0, (j * r) / 5, 0], sqrt(1 - (j / 5) ** 2) * r, true), cyan, 1);
      line(circle([0, 0, 0], orbit, true), white, 1.5);
      box(orbit, 0, 0, 0.54, 0.52, 0.5, orange);
      box(orbit, 0.02, 0, 0.34, 0.11, 2, blue);
    } else {
      // Wing planform, swept tail and two turbofan nacelles.
      cyl([-3.35, 0, 0], [2.5, 0, 0], 0.16, white, 0.43);
      cyl([2.5, 0, 0], [3.52, 0, 0], 0.43, white, 0.07);
      for (let k of [-1, 1]) {
        let wing = [
          [0.99, 0.05, 0],
          [-1.2, 0.24, k * 3.88],
          [-1.68, 0.24, k * 3.9],
          [-0.7, 0.04, 0],
        ];
        face(wing, "#bad9f9");
        face(
          [
            [-2.3, 0.15, 0],
            [-3.4, 0.2, k * 1.46],
            [-3.6, 0.2, k * 1.46],
            [-3, 0.18, 0],
          ],
          blue,
        );
        cyl([-0.2, -0.31, k * 1.25], [0.99, -0.31, k * 1.25], 0.28, steel);
        cyl([0.99, -0.31, k * 1.25], [1.01, -0.31, k * 1.25], 0.22, dark);
      }
      face(
        [
          [-3.24, 0, 0],
          [-3.55, 1.44, 0],
          [-3.09, 1.44, 0],
          [-2, 0, 0],
        ],
        blue,
      );
      for (let i = -7; i <= 7; i++) dot([i * 0.26, 0.17, 0.33], 1.64, dark, false);
      for (let j = -2; j <= 2; j++)
        line(
          seq(36, (i) => [i * 0.3 - 5, 1 + 0.3 * cos(i / 5) + j * 0.37, -2.5]),
          "#47b5d3",
          1,
          false,
          "5 4",
        );
      arrow([0, 0.32, 0], [0, 1.4 + frac * 1.45, 0], cyan);
      arrow([-1, 0, 0.64], [-2.3 - frac, 0, 0.64], orange);
    }
  } else if (lab.d === 1) {
    if (id === "gears") {
      let r = (b / (b + c)) * 3.7,
        R = 3.7 - r;
      for (let [x, rad, n, angle, col] of [
        [-r, r, b, a * 0.005, orange],
        [R, R, c, (0.5 * tau - a * 0.005 * b) / c, steel],
      ]) {
        disk([x, 0, 0], rad * 0.93, 0.65, col);
        disk([x, 0, 0], rad * 0.67, 0.71, navy);
        disk([x, 0, 0], rad * 0.27, 0.93, steel);
        for (let j = 0; j < n; j++) {
          let t = (j * tau) / n + angle;
          prism(
            [x + rad * 0.89 * cos(t), rad * 0.89 * sin(t), 0],
            [x + rad * 1.05 * cos(t), rad * 1.05 * sin(t), 0],
            (rad * 3) / n,
            0.63,
            col,
          );
        }
      }
    } else if (id === "torque") {
      disk([-2, 0, 0], 0.48, 1, steel);
      let x = 5 * b - 2;
      box((x - 2) / 2, 0, 0, x + 2, 0.22, 0.4, orange);
      arrow([x, 0, 0], [x + 2 * cos(c * D), 2 * sin(c * D), 0], cyan);
    } else {
      let y = frac * 2 - 1,
        r = id === "engine" ? a / 85 : 1;
      for (let i of [-1, 1]) box(i * (r + 0.2), 0, 0, 0.25, 4, 2.3, navy);
      cyl([0, y - 0.4, 0], [0, y, 0], r, steel);
      cyl([0, y, 0], [0, 1.94, 0], r, orange);
      box(0, 2.06, 0, r * 2 + 0.6, 0.25, 2.55, steel);
      prism([0, y - 0.35, 0], [0.5, -2.1, 0], 0.27, 0.48, white);
      disk([0.5, -2.1, 0], 0.58, 0.6, navy);
    }
  } else if (lab.d === 3 || lab.d === 0) {
    box(0, -0.75, 0, 7, 0.26, 4.2, "#155465");
    for (let i = -4; i <= 4; i++)
      for (let side of [-1, 1]) {
        let x = side * 3.25;
        line(
          [
            [x, -0.61, i * 0.4],
            [x * 0.68, -0.6, i * 0.4],
            [x * 0.48, -0.6, i * 0.27],
            [0, -0.6, i * 0.27],
          ],
          i % 2 ? cyan : orange,
          1.4,
        );
        dot([x, -0.56, i * 0.4], 2.8, orange, false);
      }
    if (lab.d === 3) {
      for (let i = -5; i <= 5; i++)
        for (let side of [-1, 1]) box(i * 0.25, -0.46, side * 1.5, 0.12, 0.22, 0.59, white);
      for (let i = 0; i < (id === "cache" ? 3 : 1); i++) box(0, -0.23 + i * 0.48, 0, 3.25, 0.47, 2.75, navy);
      box(0, id === "cache" ? 1.06 : 0.13, 0, 2.55, 0.15, 2.12, accent);
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          box(
            i * 0.43,
            id === "cache" ? 1.18 : 0.25,
            j * 0.35,
            0.38,
            0.11,
            0.29,
            (i * 5 + j + 12) / 25 <= frac ? white : "#6161ac",
          );
    } else if (id === "scope") {
      box(0, 0.67, 0, 5.8, 2.85, 1.67, steel);
      box(0, 0.66, 0.89, 5.33, 2.49, 0.17, dark);
      line(
        seq(150, (i) => [i * 0.033 - 2.5, 0.67 + (sin((tau * b * 0.02 * i) / 149) * c) / 15, 1.01]),
        cyan,
        2.4,
        true,
      );
      dot([frac * 4.92 - 2.5, 0.67 + s / 15, 1.02], 5, orange);
    } else {
      for (let k of [-1, 1]) {
        let x = 1.45 * k;
        if (k > 0 && id !== "transformer") {
          cyl([x, -0.6, 0], [x, 1.6, 0], 0.67, blue);
          cyl([x, 1.6, 0], [x, 1.68, 0], 0.65, white);
          line(
            [
              [x - 0.4, 1.7, 0],
              [x + 0.4, 1.7, 0],
            ],
            navy,
            3,
          );
        } else {
          cyl([x, -0.6, 0], [x, 1.72, 0], 0.49, steel);
          line(
            seq(200, (i) => [x + 0.69 * cos(i * 0.27), -0.46 + i * 0.01, 0.69 * sin(i * 0.27)]),
            orange,
            5,
            true,
          );
        }
      }
      for (let i = 0; i < 5; i++) dot([-0.73 + i * 0.35, -0.36, 1.35], 4, i / 5 <= frac ? cyan : navy);
    }
  } else if (lab.d === 6) {
    let layers = [3, 5, 4, 2].map((n, k) =>
      seq(n, (i) => [(k - 1.5) * 2, (i - (n - 1) / 2) * 1.12, (i % 2) * 0.8]),
    );
    layers.forEach((row, j) =>
      row.forEach((pt, k) => {
        for (let q of layers[j + 1] || []) line([pt, q], (k + j) % 3 ? "#586f95" : cyan, 1.3);
        dot(pt, 10, j === 3 ? orange : k / row.length <= frac ? cyan : "#7392ff");
      }),
    );
  } else if (lab.d === 5) {
    if (id === "vector") {
      arrow([-2, 0, 0], [c * 0.54 - 2, 0, 0], cyan);
      arrow([-2, 0, 0], [b * 0.49 * cos(a * D) - 2, b * 0.49 * sin(a * D), 0], orange);
    } else {
      const n = mini ? 12 : 22;
      function point(i, j) {
        let x = (i * 6) / n - 3,
          z = (j * 6) / n - 3;
        return [
          x,
          id === "decay-ode"
            ? (c / 12) * exp(-b * (x + 3)) - 1
            : id === "numeric"
              ? (c * (x + 3) ** 2) / 50 - 1
              : (x * x - z * z) * c * 0.19,
          z,
        ];
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          face(
            [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)],
            i + j < n ? "#9359df" : "#e676ca",
            "#f4b9ee",
            true,
          );
      dot(point(n * frac, id === "surface" ? ((b + 3) * n) / 6 : n / 2), 6, cyan);
    }
  } else {
    box(-0.9, -0.2, 0, 3.5, 0.58, 2.6, orange);
    for (let z of [-1.4, 1.4]) disk([-0.9, -0.72, z], 1, 0.46, navy);
    for (let z of [-0.55, 0.55]) cyl([0.7, 0.16, z], [1.27, 0.16, z], 0.36, steel);
    if (id === "sensor") box(2 + frac * 2, 0.07, 0, 0.29, 3.5, 3, blue);
    for (let z of [-0.55, 0.55])
      line(
        [
          [1.3, 0.16, z],
          [2 + frac * 2, 0.16, z],
        ],
        cyan,
        2,
        true,
        "3 4",
      );
  }
  return (
    '<svg viewBox="0 0 600 354" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
    lab.title +
    ' model">' +
    bg +
    faces
      .sort((a, b) => a[0] - b[0])
      .map((q) => q[1])
      .join("") +
    "</svg>"
  );
};
