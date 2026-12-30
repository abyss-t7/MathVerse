globalThis.Calc20 = (() => {
  const m = globalThis.math;
  const allowed = new Set(
    "sin cos tan asin acos atan sinh cosh tanh sqrt cbrt abs log log10 exp floor ceil round factorial arg conj re im sign".split(
      " ",
    ),
  );
  const clean = (x) =>
    String(x)
      .replace(/[−–]/g, "-")
      .replace(/[×·]/g, "*")
      .replaceAll("÷", "/")
      .replaceAll("²", "^2")
      .replaceAll("³", "^3")
      .replaceAll("√", "sqrt")
      .replaceAll("π", "pi")
      .replaceAll("Ω", "ohm")
      .replace(/[µμ]/g, "u")
      .replaceAll("ln(", "log(")
      .replaceAll("°C", "degC")
      .replaceAll("°F", "degF")
      .replaceAll("°", " deg")
      .replace(/(\d),(?=\d)/g, "$1.")
      .trim();
  function safe(text, deg = false, ans = 0) {
    const expr = clean(text);
    if (!expr || expr.length > 220) throw Error("Enter up to 220 characters.");
    const node = m.parse(expr);
    let count = 0;
    node.traverse((n) => {
      if (++count > 120) throw Error("Simplify this expression first.");
      if (
        (n.isConstantNode && typeof n.value === "number" && Number.isFinite(n.value)) ||
        n.isParenthesisNode
      )
        return;
      if (n.isOperatorNode && ["+", "-", "*", "/", "^", "!", "to"].includes(n.op)) return;
      if (n.isFunctionNode && allowed.has(n.name) && n.fn.isSymbolNode && n.args.length === 1) return;
      if (
        n.isSymbolNode &&
        (allowed.has(n.name) ||
          ["e", "pi", "i", "Ans", "ans"].includes(n.name) ||
          m.Unit.isValuelessUnit(n.name))
      )
        return;
      throw Error("Use numbers, scientific functions or units here. Use Graph or Calculus for variables.");
    });
    let scope = { Ans: ans, ans };
    if (deg)
      for (let k of ["sin", "tan", "cos"]) {
        scope[k] = (a) => m[k](m.isUnit(a) ? a : m.multiply(a, Math.PI / 180));
        scope["a" + k] = (a) => m.multiply(m["a" + k](a), 180 / Math.PI);
      }
    const radians = (q) => (m.isUnit(q) ? q.toNumber("rad") : deg ? m.multiply(q, Math.PI / 180) : q);
    scope.tan = (q) => {
      const r = radians(q);
      if (typeof r === "number" && Math.abs(Math.cos(r)) < 1e-14)
        throw Error("Tangent is undefined at this angle.");
      return m.tan(r);
    };
    const val = node.evaluate(scope);
    if (!["number", "Complex", "Unit"].includes(m.typeOf(val)) || /NaN|Infinity/.test(String(val)))
      throw Error("No finite result. Check the domain or divisor.");
    return val;
  }
  const format = (v) => m.format(v, { precision: 11, lowerExp: -5, upperExp: 10 }).replaceAll("ohm", "Ω");
  function matrix(rows, op, rhs) {
    const n = rows.length;
    if (![2, 3].includes(n) || rows.some((r) => r.length !== n || r.some((x) => !Number.isFinite(x))))
      throw Error("Fill every matrix cell.");
    if (op === "Trace") return m.trace(rows);
    if (op === "Transpose") return m.transpose(rows);
    // Evaluate the polynomial with decimal guard digits. Never round a
    // determinant to zero based on an inverse-conditioning heuristic.
    if (op === "Determinant") {
      const d = m.det(rows.map(row => row.map(x => m.bignumber(String(x)))));
      const result = Number(d);
      if (!Number.isFinite(result) || (result === 0 && !m.equal(d, m.bignumber(0))))
        throw Error("Determinant outside the supported numeric range.");
      return result;
    }
    const scales = rows.map(row => Math.max(...row.map(Math.abs)));
    if (scales.some(x => !x)) throw Error("Singular matrix.");
    const normalized = rows.map((r,i) => r.map(x=>x/scales[i]));
    if (Math.abs(m.det(normalized)) < 1e-12)
      throw Error("Singular or ill-conditioned matrix. No reliable unique solution.");
    const inv = m.inv(normalized).map(r=>r.map((x,j)=>x/scales[j]));
    const out = op === "Inverse" ? inv : m.multiply(inv,rhs);
    if (!out.flat().every(Number.isFinite)) throw Error("Result outside numeric range.");
    return out;
  }
  const units = {
    Length: "m km cm mm inch ft mi",
    Area: "m^2 cm^2 ft^2",
    Mass: "kg g mg lb",
    Time: "s ms us min h",
    Speed: "m/s km/h mi/h",
    Force: "N kN lbf",
    Pressure: "Pa kPa MPa bar psi",
    Energy: "J kJ Wh kWh",
    Power: "W kW MW hp",
    Temperature: "degC degF K",
    Voltage: "V mV kV",
    Current: "A mA uA",
    Resistance: "ohm kohm Mohm",
    Capacitance: "F mF uF nF pF",
    Frequency: "Hz kHz MHz GHz",
    Angle: "deg rad",
  };
  function calculus(api, mode, expr, a, b) {
    const tree = api.tree(expr),
      f = api.fn14(tree);
    if ([...api.vars(tree)].some((k) => k !== "x")) throw Error("Use x as the variable.");
    const at = (x) => {
      const n = f({ x });
      if (!Number.isFinite(n)) throw Error("Undefined at x = " + x);
      return n;
    };
    if (mode === "Derivative") {
      at(a);
      let d = api.der(tree, "x"),
        v = api.fn14(d)({ x: a });
      if (!Number.isFinite(v)) throw Error("No finite derivative at this point.");
      return [v, "Derivative at " + a, "<math>" + api.math14(d) + "</math>"];
    }
    if (mode === "Sum") {
      if (!Number.isInteger(a) || !Number.isInteger(b) || b < a || b - a > 10000)
        throw Error("Use ascending integers up to 10,001 terms.");
      let sum = 0;
      for (let i = a; i <= b; i++) sum += at(i);
      return [sum, "Sum from " + a + " to " + b];
    }
    if (mode === "Limit") {
      const l = [0.0001, 0.00001, 0.000001].flatMap((h) => [at(a - h), at(a + h)]),
        mean = (l[4] + l[5]) / 2;
      if (l.some((v) => Math.abs(v - mean) > 0.001 * (1 + Math.abs(mean))))
        throw Error("Inconclusive. The two sides may differ.");
      return [mean, "Numerical limit estimate at " + a];
    }
    if (a === b) {
      at(a);
      return [0, "Equal bounds"];
    }
    // Composite eight-point Gauss-Legendre, with non-nested panel counts.
    // Check two successive refinements. Hard limits keep mobile use bounded.
    const nodes = [[.1834346424956498,.362683783378362],
      [.525532409916329,.3137066458778873],[.7966664774136267,.2223810344533745],
      [.9602898564975363,.1012285362903763]];
    const integrate = n => {
      const h = (b-a)/(2*n);
      let sum = 0, correction = 0;
      for (let i=0;i<n;i++) {
        const mid = a+(2*i+1)*h;
        for (const [node,weight] of nodes) {
          const y = weight*(at(mid-node*h)+at(mid+node*h))-correction;
          const t = sum+y;
          correction = (t-sum)-y;
          sum=t;
        }
      }
      return sum*h;
    };
    // Reject undefined endpoints or sampled interior singularities even when
    // symmetric quadrature would otherwise cancel their opposite sides.
    for(let i=0;i<=32;i++) at(a+(b-a)*i/32);
    let previous, stable=0;
    for (const n of [17,37,79,163,331,673,1361,2729]) {
      const v=integrate(n);
      stable = Number.isFinite(v) && Math.abs(v-previous) <= 1e-8*(1+Math.abs(v)) ? stable+1 : 0;
      if(stable>=2) return [v,"Numerical integral · "+a+" to "+b+" · assumes a smooth integrand"];
      previous=v;
    }
    throw Error("Inconclusive integral. Split the interval and check for oscillations or discontinuities.");
  }
  const keys = {
    Basic: "7 8 9 ÷ ⌫ 4 5 6 × ( 1 2 3 − ) 0 . x + =",
    Scientific: "sin cos tan ln log10 asin acos atan √ ^ π e exp abs ! ² ³ % Ans ÷",
    Algebra: "x y z a b c t θ ( ) ² ³ ^ √ cbrt frac |x| ; , =",
    Calculus: "∫ ∂ Σ lim ∇ x y z ^ ( ) sin cos exp ln π ² ³ ÷ +",
    Greek: "α β γ δ ε θ λ μ π σ φ ψ ω Ω Δ ρ η τ ξ ∞",
    Units: "V A Ω kΩ µF Hz kHz H W kW N kN Pa MPa J m cm km s ms",
    Complex: "i arg conj re im sin cos tan π e + − × ÷ ( ) ² √ . =",
  };
  const id = (x) => document.getElementById(x);
  let api,
    panel,
    target,
    lastField,
    page = "Basic",
    category = "Basic",
    deg = false,
    ans = 0,
    history = [],
    memory = 0,
    shared = "",
    last = "",
    journal = [],
    redo = [],
    mode = "Integral",
    from = 0,
    to = 2,
    group = "Length",
    size = 2,
    op = "Determinant",
    editOnly = false,
    origin = "",
    lastExpr = "",
    cellState = {},
    phase = "Rectangular";
  const special = {
    "⌫": "Backspace",
    "√": "Square root",
    "^": "Power",
    frac: "Fraction",
    "∫": "Definite integral",
    "∂": "Partial derivative",
    Σ: "Finite sum",
    "∇": "Gradient",
    π: "Pi",
    "←": "Left",
    "→": "Right",
    "×": "Multiply",
    "÷": "Divide",
    "−": "Subtract",
    "=": "Equals",
    "²": "Square",
    "³": "Cube",
  };
  const button = (key, label = key, cls = "") =>
    '<button type="button" class="' +
    cls +
    '" data-key="' +
    api.esc(key) +
    '" aria-label="' +
    api.esc(special[key] || label) +
    '">' +
    api.esc(label) +
    "</button>";
  const tabs = (names, active, prefix) =>
    names.map((n) => button(prefix + n, n, n === active ? "chosen" : "")).join("");
  const select = (name, list, value) =>
    '<select aria-label="' +
    name +
    '" id="c' +
    name +
    '">' +
    list.map((x) => "<option " + (x === value ? "selected" : "") + ">" + api.esc(x) + "</option>").join("") +
    "</select>";
  const val = (name, v, label = name) =>
    "<label>" + label + '<input id="c' + name + '" inputmode="decimal" value="' + api.esc(v) + '"></label>';
  const num = (name) => {
    let q = id("c" + name)
      .value.trim()
      .replace(",", ".");
    if (q === "" || !Number.isFinite(+q)) throw Error("Fill in each numeric field.");
    return +q;
  };
  const text = () => id("cExpr")?.value ?? shared;
  function setup(a) {
    api = a;
    history = api.read("calcHistory", []);
    deg = api.read("degrees", false);
    panel = document.createElement("section");
    panel.id = "calc20";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Calculator and math keyboard");
    id("shell").append(panel);
    document.addEventListener("focusin", (e) => {
      const q = e.target;
      if (
        q.matches(
          "#expr14, #journal, #work input[type=text],#work input:not([type]),#work textarea, #work input[type=number]",
        )
      ) {
        lastField = { el: q, key: q.dataset.v, route: api.state().key };
        if (editOnly && !panel.hidden) target = q;
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) close();
    });
    panel.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) e.preventDefault();
    });
    panel.addEventListener("click", (e) => {
      const k = e.target.closest("[data-key]")?.dataset.key;
      if (k) act(k);
    });
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
        act("run");
      }
    });
    panel.addEventListener("input", (e) => {
      if (e.target.matches("input")) {
        last = "";
        if (id("cResult")) id("cResult").textContent = "Ready";
        if (e.target.id === "cExpr") preview();
      }
      if (e.target.id.match(/^c[AB]\d/)) cellState[e.target.id.slice(1)] = e.target.value;
    });
    panel.addEventListener("change", (e) => {
      const q = e.target;
      switch (q.id) {
        case "cOperation":
          mode = q.value;
          break;
        case "cDimension":
          size = parseInt(q.value);
          cellState = {};
          break;
        case "cMatrix":
          op = q.value;
          break;
        case "cGroup":
          group = q.value;
          break;
        case "cForm":
          phase = q.value;
          break;
        default:
          if (q.matches("select")) {
            last = "";
            id("cResult").textContent = "Ready";
          }
          return;
      }
      capture();
      last = "";
      render();
    });
  }
  function capture() {
    if (id("cExpr")) shared = text();
    if (id("cLower")) from = id("cLower").value;
    if (id("cUpper")) to = id("cUpper").value;
  }
  function close() {
    if (target) target.inputMode = "";
    capture();
    panel.hidden = true;
    panel.innerHTML = "";
    document.body.classList.remove("dock20", "keys20");
    editOnly = false;
    target = null;
  }
  function field() {
    if (lastField?.route === api.state().key) {
      if (lastField.el.isConnected) return lastField.el;
      if (lastField.key)
        return (
          document.querySelector(
            '#work [data-v="' + CSS.escape(lastField.key) + '"]' + ":not([type=range])",
          ) || id("expr14")
        );
    }
    return id("expr14");
  }
  function open(kb = false, seed, which) {
    if (!panel.hidden && editOnly === kb && seed == null && !which) {
      close();
      return;
    }
    capture();
    editOnly = kb;
    target = kb ? field() : null;
    origin = target?.value || "";
    journal = [];
    redo = [];
    if (!kb && seed != null) {
      shared = String(seed);
      last = "";
    }
    if (which) page = which;

    category = kb
      ? target?.id === "journal"
        ? "Greek"
        : "Basic"
      : page === "Engineering"
        ? "Complex"
        : page === "Units"
          ? "Units"
          : page === "Scientific"
            ? "Scientific"
            : "Basic";
    document.body.classList.toggle("keys20", kb);
    document.body.classList.toggle("dock20", !kb);
    panel.hidden = false;
    render();
    if (kb && target) {
      target.inputMode = "none";
      target.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (target) {
          const rect = target.getBoundingClientRect();
          if (rect.bottom > panel.getBoundingClientRect().top || rect.top < 0)
            target.scrollIntoView({ block: "start" });
        }
      });
    }
  }
  function render() {
    const es = api.esc,
      unitsHere = units[group].split(" ");
    const edit =
      '<div class="cdisplay"><input id="cExpr" dir="ltr" inputmode="none" spellcheck="false" aria-label="Calculator expression" placeholder="Enter expression" value="' +
      es(shared) +
      '"><div id="cPreview"></div></div>';
    let content = edit;
    if (page === "Calculus")
      content =
        select("Operation", ["Integral", "Derivative", "Limit", "Sum"], mode) +
        edit +
        '<div class="crow">' +
        val("Lower", from, ["Integral", "Sum"].includes(mode) ? "From" : "At x") +
        (["Integral", "Sum"].includes(mode) ? val("Upper", to, "To") : "") +
        "</div><small>Use x and radians. Sum uses integer bounds.</small>";
    if (page === "Matrix") {
      content =
        '<div class="crow">' +
        select("Dimension", ["2 × 2", "3 × 3"], size + " × " + size) +
        select("Matrix", ["Determinant", "Trace", "Inverse", "Transpose", "Solve Ax = b"], op) +
        '</div><div class="matrix20" style="--cols:' +
        (size + (op.startsWith("Solve") ? 1 : 0)) +
        '">';
      for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
          const k = "A" + i + j;
          content += val(k, cellState[k] ?? (i === j ? 2 : 1), "a" + (i + 1) + (j + 1));
        }
        if (op.startsWith("Solve")) content += val("B" + i, cellState["B" + i] ?? i + 2, "b" + (i + 1));
      }
      content += "</div>";
    }
    if (page === "Units")
      content =
        select("Group", Object.keys(units), group) +
        val("Value", "1", "Quantity") +
        '<div class="crow">' +
        select("From", unitsHere, unitsHere[0]) +
        button("swap", "⇄") +
        select("To", unitsHere, unitsHere[1]) +
        "</div>";
    if (page === "Engineering")
      content =
        select("Form", ["Rectangular", "Polar", "Phasor to complex"], phase) +
        (phase === "Phasor to complex"
          ? '<div class="crow">' +
            val("Magnitude", 5) +
            val("Angle", 45, deg ? "Phase (°)" : "Phase (rad)") +
            "</div>"
          : edit) +
        "<small>Try 3 + 4i or 1 kΩ × 1 µF. Use explicit multiplication between quantities.</small>";
    const keypad =
      '<div class="ctabs">' +
      tabs(Object.keys(keys), category, "cat:") +
      '</div><div class="keypad">' +
      keys[category]
        .split(" ")
        .map((k) => button(k, k, k === "=" ? "apply20" : ""))
        .join("") +
      "</div>";
    panel.innerHTML =
      '<div class="chead"><b>' +
      (editOnly ? "Math keyboard" : "Calculator") +
      "</b>" +
      (editOnly
        ? ""
        : page === "Calculus"
          ? "<small>RAD</small>"
          : button("angle", deg ? "DEG" : "RAD", "chosen")) +
      button("close", "Close") +
      "</div>" +
      (editOnly
        ? '<div class="mirror" dir="ltr">' + es(origin) + "</div>"
        : '<div class="ctabs modes">' +
          tabs(["Basic", "Scientific", "Calculus", "Engineering", "Matrix", "Units"], page, "mode:") +
          "</div>" +
          content +
          '<output id="cResult" aria-live="polite">' +
          es(last || "Ready") +
          '</output><div class="crow">' +
          button("clear", "Reset") +
          button("run", page === "Units" ? "Convert" : "Calculate", "apply20") +
          "</div>") +
      (editOnly || content.includes("cExpr")
        ? '<div class="crow editrow">' +
          ["Undo", "Redo", "←", "→", "⌫", "Clear"].map((k) => button(k)).join("") +
          "</div>" +
          keypad
        : "") +
      (editOnly
        ? '<div class="crow">' + button("commit", "Apply", "apply20") + "</div>"
        : '<div class="crow">' +
          ["Copy", "Graph", "Solve", "Notes"].map((k) => button(k)).join("") +
          '</div><div class="crow">' +
          ["MC", "MR", "M+", "M−", "Ans"].map((k) => button(k)).join("") +
          "</div><details><summary>History · " +
          history.length +
          '</summary><div id="cHistory"></div>' +
          button("forget", "Clear history") +
          "</details>");
    if (!editOnly) {
      historyList();
      preview();
    }
  }
  function historyList() {
    id("cHistory").innerHTML =
      history.map(([x, y], i) => button("hist:" + i, x + " = " + y)).join("") ||
      "<small>No calculations yet.</small>";
  }
  function preview() {
    const el = id("cPreview");
    if (!el) return;
    el.innerHTML = "";
    try {
      if (text() && text().length <= 100) {
        const tr = api.tree(text());
        if (typeof tr === "number" && text().length < 6) return;
        el.innerHTML = "<math>" + api.math14(tr) + "</math>";
      }
    } catch {}
  }
  function calc() {
    capture();
    let v,
      x = shared,
      info = "",
      detail = "",
      display;
    if (page === "Matrix") {
      const range = Array.from({ length: size }, (_, i) => i),
        a = range.map((i) => range.map((j) => num("A" + i + j))),
        b = op.startsWith("Solve") ? range.map((i) => num("B" + i)) : [];
      v = matrix(a, op, b);
      x = op + " " + JSON.stringify(a) + (b.length ? " · " + JSON.stringify(b) : "");
    } else if (page === "Units") {
      x = num("Value") + " " + id("cFrom").value + " to " + id("cTo").value;
      v = m.unit(num("Value"), id("cFrom").value).to(id("cTo").value);
    } else if (page === "Calculus") {
      [v, info, detail] = calculus(api, mode, clean(x), num("Lower"), id("cUpper") ? num("Upper") : 0);
      x = info + " · " + x;
    } else if (page === "Engineering" && phase === "Phasor to complex") {
      let r = num("Magnitude"),
        t = num("Angle");
      if (r < 0) throw Error("Magnitude must be positive.");
      v = m.complex({ r, phi: deg ? (t * Math.PI) / 180 : t });
      x = r + " ∠ " + t + (deg ? "°" : " rad");
    } else {
      v = safe(x, deg, ans);
      if (page === "Engineering" && phase === "Polar") {
        if (m.isUnit(v)) throw Error("Use a complex number.");
        display =
          format(m.abs(v)) + " ∠ " + format(m.arg(v) * (deg ? 180 / Math.PI : 1)) + (deg ? "°" : " rad");
      }
    }
    const out = display || format(v);
    if (/NaN|Infinity/.test(out)) throw Error("Result outside finite range.");
    if (!Array.isArray(v)) ans = v;
    last = out;
    lastExpr = x;
    id("cResult").innerHTML =
      "<strong>" +
      api.esc(last) +
      "</strong>" +
      (info ? "<small>" + api.esc(info) + "</small>" : "") +
      (detail || "");
    history = [[x, last], ...history].slice(0, 25);
    api.write("calcHistory", history);
    historyList();
    panel.querySelector("summary").textContent = "History · " + history.length;
  }
  function act(k) {
    try {
      if (k === "close") {
        close();
        return;
      }
      if (k.startsWith("mode:") || k.startsWith("cat:")) {
        capture();
        if (k.startsWith("mode:")) {
          page = k.slice(5);
          last = "";
          category = page === "Scientific" ? "Scientific" : page === "Engineering" ? "Complex" : "Basic";
          journal = [];
          redo = [];
        } else category = k.slice(4);
        const pos = (editOnly ? target : id("cExpr"))?.selectionStart;
        render();
        if (id("cExpr") && pos != null) id("cExpr").setSelectionRange(pos, pos);
        panel
          .querySelector(".ctabs:not(.modes) .chosen")
          ?.scrollIntoView({ block: "nearest", inline: "nearest" });
        return;
      }
      if (k === "angle") {
        deg = !deg;
        api.write("degrees", deg);
        capture();
        last = "";
        render();
        return;
      }
      if (k === "forget") {
        history = [];
        api.write("calcHistory", []);
        capture();
        render();
        return;
      }
      if (k === "swap") {
        const f = id("cFrom"),
          t = id("cTo");
        [f.value, t.value] = [t.value, f.value];
        return;
      }
      if (k === "run" || (!editOnly && k === "=")) {
        calc();
        return;
      }
      if (k === "clear") {
        shared = last = "";
        lastExpr = "";
        from = 0;
        to = 2;
        cellState = {};
        render();
        return;
      }
      if (k === "commit") {
        commit();
        return;
      }
      if (k === "MC") {
        memory = 0;
        api.toast("Memory cleared");
        return;
      }
      if (["M+", "M−"].includes(k)) {
        if (!last) calc();
        if (typeof ans !== "number" || Math.abs(Number(last) - ans) > 1e-6 || !Number.isFinite(+last))
          throw Error("Store a real number.");
        memory += k === "M+" ? ans : -ans;
        api.toast("Memory · " + format(memory));
        return;
      }
      if (k === "Copy") {
        if (!last) calc();
        navigator.clipboard
          ?.writeText(last)
          .then(() => api.toast("Copied"))
          .catch(() => prompt("Copy result", last)) ?? prompt("Copy result", last);
        return;
      }
      if (k === "Notes") {
        if (!last) calc();
        let msg = lastExpr + " = " + last;
        if (api.write("notes", (api.read("notes", "") + "\n" + msg).trim())) {
          close();
          api.go("notes");
        }
        return;
      }
      if (k === "Graph" || k === "Solve") {
        let expr = id("cExpr") ? clean(text()) : last;
        if (!expr) throw Error("Enter an expression or calculate a result first.");
        if (!id("cExpr") && (!last || !Number.isFinite(Number(last))))
          throw Error("Copy this result or send it to Notes. Graph accepts scalar expressions.");
        if (k === "Graph" || k === "Solve") {
          try {
            api.tree(expr.replace(/^\s*[yz]\s*=/, ""));
          } catch (e) {
            if (!expr.includes("=") && !expr.includes(";")) {
              if (last && Number.isFinite(+last)) expr = last;
              else throw Error("Use a graphable expression such as x^2, or calculate a scalar first.");
            }
          }
        }
        if (deg && page !== "Calculus" && /sin|cos|tan/.test(expr))
          throw Error("Graph and Solver use radians. Convert the angle and switch to RAD.");
        if (k === "Graph") {
          if (page === "Calculus" && mode === "Integral")
            api.go(
              "studio?state=" +
                encodeURIComponent(
                  JSON.stringify({
                    expr,
                    span: Math.max(
                      1,
                      Math.min(
                        40,
                        Math.max(
                          4,
                          Math.abs(num("Lower")),
                          Math.abs(num("Upper")),
                          ...[num("Lower"), num("Upper")].map(
                            (x) => Math.abs(api.fn14(api.tree(expr))({ x })) || 0,
                          ),
                        ) * 1.2,
                      ),
                    ),
                    lower: num("Lower"),
                    upper: num("Upper"),
                  }),
                ),
            );
          else api.plot(expr);
        } else {
          const n = page === "Calculus" ? ({ Integral: 0, Derivative: 1, Limit: 3 }[mode] ?? 0) : 1;
          if (page === "Calculus" && mode === "Sum") throw Error("Use Calculate for a finite sum.");
          api.go(
            "solve?state=" +
              encodeURIComponent(
                JSON.stringify({
                  op: n,
                  ["eq" + n]: expr,
                  lox: id("cLower") ? num("Lower") : 0,
                  atx: id("cLower") ? num("Lower") : 1,
                  hix: id("cUpper") ? num("Upper") : 2,
                }),
              ),
          );
        }
        close();
        return;
      }
      if (k.startsWith("hist:")) {
        const [x, y] = history[+k.slice(5)];
        page = "Basic";
        last = y;
        lastExpr = x;
        shared = /^([0-9.\-]|sin|cos|tan|sqrt|ln|exp|pi)/.test(x) && !x.includes(" ∠ ") ? x : y;
        render();
        return;
      }
      let input = editOnly ? target : id("cExpr");
      if (!input) throw Error("Choose Basic or Scientific to type an expression.");
      let old = input.value,
        a = input.selectionStart ?? old.length,
        b = input.selectionEnd ?? a;
      if (editOnly && input.type === "number" && !/^(?:[0-9.]|−|⌫|Clear|Undo|Redo)$/.test(k))
        throw Error("Select an equation field for symbols.");
      if (editOnly && input.id !== "journal" && ["∫", "∂", "Σ", "lim", "∇"].includes(k)) {
        const expr = (old.slice(a, b) || old).replace(/^\s*[yz]\s*=/, "").trim() || "x";
        if (k === "Σ") {
          mode = "Sum";
          open(false, expr, "Calculus");
          return;
        }
        const o = { "∫": 0, "∂": 2, lim: 3, "∇": 6 }[k];
        close();
        api.go("solve?state=" + encodeURIComponent(JSON.stringify({ op: o, ["eq" + o]: expr })));
        return;
      }
      if (!editOnly && ["∫", "Σ", "lim", "∂", "∇"].includes(k)) {
        if (["∂", "∇"].includes(k)) {
          const o = k === "∂" ? 2 : 6;
          api.go("solve?state=" + encodeURIComponent(JSON.stringify({ op: o, ["eq" + o]: old || "x" })));
          close();
          return;
        }
        mode = { "∫": "Integral", Σ: "Sum", lim: "Limit" }[k];
        open(false, old, "Calculus");
        return;
      }
      if (k === "←" || k === "→") {
        let i = Math.min(old.length, Math.max(0, a + (k === "←" ? -1 : 1)));
        input.setSelectionRange(i, i);
        return;
      }
      let sel = old.slice(a, b),
        add =
          { MR: String(memory), frac: "(" + sel + ")/()", "|x|": "abs(" + sel + ")", "⌫": "", Clear: "" }[
            k
          ] ?? (allowed.has(k) || ["ln", "√"].includes(k) ? k + "(" + sel + ")" : k);
      let cursor = add.endsWith("()") ? 1 : 0;
      if (k === "frac" && !sel) cursor = 4;
      if (k === "Undo" || k === "Redo") {
        let [src, dest] = k === "Undo" ? [journal, redo] : [redo, journal];
        if (!src.length) return;
        dest.push(old);
        add = src.pop();
        a = 0;
        b = old.length;
      } else {
        journal.push(old);
        redo = [];
        if (k === "⌫" && a === b) a = Math.max(0, a - 1);
        if (k === "Clear") {
          a = 0;
          b = old.length;
        }
      }
      input.value = old.slice(0, a) + add + old.slice(b);
      if (input.type !== "number") {
        input.focus({ preventScroll: true });
        input.setSelectionRange(a + add.length - cursor, a + add.length - cursor);
      }
      input.dispatchEvent(new Event("input", { bubbles: true }));
      if (editOnly) {
        origin = input.value;
        panel.querySelector(".mirror").textContent = input.value;
      } else shared = input.value;
    } catch (e) {
      if (id("cResult")) {
        last = "";
        id("cResult").textContent = e.message.slice(0, 155);
      } else api.toast(e.message);
    }
  }
  function commit() {
    let t = target;
    close();
    if (!t) return;
    if (t.id === "expr14") api.plot(t.value);
    else if (t.dataset.v) t.dispatchEvent(new Event("change", { bubbles: true }));
    else t.focus();
  }
  return { setup, open, close, safe, matrix, calculus, format, units, clean };
})();
