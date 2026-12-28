// Each lab defines [label, unit, default, min, max, step] controls, an
// ordered set of measurements and a pure numerical model in the stated units.
globalThis.Engineering = (() => {
  const { PI, cos, sin, exp, sqrt, log, log10, atan, hypot, pow } = Math,
    rad = PI / 180,
    tau = 2 * PI;
  const dept = [
    [
      "Electrical engineering",
      "Electrical",
      "#61d6ff",
      "برقی انجینئرنگ",
      "Electricidad",
      "الهندسة الكهربائية",
    ],
    [
      "Mechanical engineering",
      "Mechanical",
      "#ffb15e",
      "مکینیکل انجینئرنگ",
      "Mecánica",
      "الهندسة الميكانيكية",
    ],
    ["Civil engineering", "Civil", "#7fe2c0", "سول انجینئرنگ", "Civil", "الهندسة المدنية"],
    ["Computer engineering", "Computer", "#b4a0ff", "کمپیوٹر انجینئرنگ", "Computación", "هندسة الحاسوب"],
    ["Aerospace engineering", "Aerospace", "#8fbaff", "فضائی انجینئرنگ", "Aeroespacial", "هندسة الطيران"],
    ["Mathematics", "Mathematics", "#ff90bd", "ریاضی", "Matemáticas", "الرياضيات"],
    ["AI & machine learning", "AI & ML", "#5de3eb", "مصنوعی ذہانت", "IA y aprendizaje", "الذكاء الاصطناعي"],
    ["Robotics", "Robotics", "#ff9865", "روبوٹکس", "Robótica", "الروبوتات"],
  ];
  const labs = [];
  const add = (d, id, title, args, out, formula, note, run, prior) => {
    const inputs = args.split("|").map((s) => s.split(":").map((q, i) => (i < 2 ? q : +q)));
    const outputs = out.split("|").map((x) => x.split(":").slice(0,2).map(q=>q.trim()));
    // Round off trigonometric cancellation at exact axes on the teaching grid.
    // Keep tiny genuine convergence errors in the numerical and ML models.
    const trig = ["arm","vector","torque","scope"].includes(id);
    const lab = {
      d,
      id,
      title,
      inputs,
      outputs,
      formula,
      note,
      run: trig ? (...args)=>run(...args).map(x=>Math.abs(x)<1e-12 ? 0 : x) : run,
      prior,
      defaults: inputs.map((i) => i[2]),
    };
    labs.push(lab);
  };
  add(
    0,
    "filter",
    "RC low-pass filter",
    "Frequency:Hz:150:0:1500:5|Resistance:kΩ:1:0.2:5:0.1|Capacitance:µF:1:0.2:5:0.1",
    "Gain:V/V|Cutoff:Hz|Phase:°",
    "G = 1 / √(1 + (f/fc)²)   ·   fc = 1000 / (2πRC)",
    "Take the output across the capacitor. Higher frequencies bypass it more easily. At cutoff the amplitude is about 70.71% of its low-frequency value. Assume an ideal voltage source and no load.",
    (f, r, c) => {
      let k = 1000 / (tau * r * c);
      return [1 / hypot(1, f / k), k, -atan(f / k) / rad];
    },
    "Exponents and AC signals",
  );
  add(
    0,
    "ac",
    "AC impedance",
    "Frequency:Hz:50:10:500:5|Resistance:Ω:20:1:100:1|Inductance:mH:40:5:200:5",
    "Impedance:Ω|Reactance:Ω|Phase:°",
    "X = 2πfL / 1000   ·   Z = √(R² + X²)",
    "For a series RL circuit, the resistive and inductive voltage components are perpendicular in the phasor diagram. Use millihenries for L. A larger coil makes the current lag further.",
    (f, r, l) => {
      let x = (tau * f * l) / 1000;
      return [hypot(r, x), x, atan(x / r) / rad];
    },
    "Right triangles and phase",
  );
  add(
    0,
    "scope",
    "Oscilloscope",
    "Time:ms:2:0:20:0.1|Frequency:Hz:100:25:500:5|Peak voltage:V:5:1:15:1",
    "Voltage:V|RMS:V|Period:ms",
    "v = A sin(2πft / 1000)   ·   Vrms = A / √2",
    "Move time along one sinusoid. The peak is not the effective voltage. RMS predicts the heating effect on a resistor. The ideal trace contains no noise or DC offset.",
    (t, f, a) => [a * sin((tau * f * t) / 1000), a / sqrt(2), 1000 / f],
    "Sine and radians",
  );
  add(
    0,
    "transformer",
    "Ideal transformer",
    "Secondary turns:turns:100:20:800:10|Primary turns:turns:500:50:1000:10|Primary voltage:V:230:10:250:5",
    "Output voltage:V|Turns ratio:×|Current ratio:×",
    "Vs = Vp Ns / Np   ·   Is / Ip = Np / Ns",
    "Compare the secondary and primary winding counts. More secondary turns raise the AC voltage and lower the available current for equal input power. Ignore winding losses.",
    (s, p, v) => [(v * s) / p, s / p, p / s],
    "Ratios and AC voltage",
  );
  add(
    1,
    "gears",
    "Gear train",
    "Driver speed:rpm:600:50:1500:10|Driver teeth:teeth:18:12:48:1|Driven teeth:teeth:36:12:60:1",
    "Output speed:rpm|Torque ratio:×|Tooth rate:Hz",
    "n₂ = n₁ T₁ / T₂   ·   M₂ / M₁ = T₂ / T₁",
    "Two ideal external gears share the same tooth passage rate and rotate in opposite directions. Doubling the driven tooth count halves speed and doubles the available torque.",
    (n, a, b) => [(n * a) / b, b / a, (n * a) / 60],
    "Proportions",
  );
  add(
    1,
    "torque",
    "Torque & leverage",
    "Force:N:80:5:200:5|Arm length:m:0.4:0.1:1:0.05|Angle:°:60:0:180:5",
    "Torque:N·m|Tangential force:N|Radial force:N",
    "M = F r sin θ   ·   Ft = F sin θ",
    "Only the perpendicular force component turns the arm. Compare 30° with 150° before trying the maximum at 90°. The pivot is frictionless.",
    (f, r, a) => [f * r * sin(a * rad), f * sin(a * rad), f * cos(a * rad)],
    "Vector components",
  );
  add(
    1,
    "engine",
    "Engine cycle",
    "Bore:mm:86:50:120:1|Stroke:mm:86:40:140:1|Cylinders:count:4:1:12:1",
    "Displacement:cm³|One cylinder:cm³|Piston area:cm²",
    "V = n π B² S / 4000   ·   A = π B² / 400",
    "The piston sweeps a cylinder on each stroke. Convert cubic millimetres to cubic centimetres. Change the bore and compare its squared effect with the linear effect of stroke.",
    (b, s, n) => [(n * PI * b * b * s) / 4000, (PI * b * b * s) / 4000, (PI * b * b) / 400],
    "Cylinder volume",
  );
  add(
    1,
    "heat",
    "Thermodynamics",
    "Hot source:K:600:350:1000:10|Cold sink:K:300:100:340:10|Heat input:J:1000:100:3000:50",
    "Efficiency:%|Work:J|Rejected heat:J",
    "η = 100(1 − Tc / Th)   ·   W = Qin η / 100",
    "Use absolute temperatures. A reversible Carnot engine gives an upper bound on efficiency between two reservoirs. Work and rejected heat must add up to the input.",
    (h, c, q) => [100 * (1 - c / h), q * (1 - c / h), (q * c) / h],
    "Energy conservation",
  );
  add(
    2,
    "beam",
    "Beam bending",
    "Span:m:4:1:10:0.25|Center load:N:1000:100:3000:50|Rigidity EI:kN·m²:200:50:800:10",
    "Peak moment:N·m|Each reaction:N|Deflection:mm",
    "M = PL / 4   ·   R = P / 2   ·   δ = PL³ / (48 EI)",
    "A centered point load acts on a simply supported beam. Each reaction is half the load. Multiply that reaction by half the span. Small deflection theory ignores self-weight. EI in kN·m² gives δ in mm with P in N.",
    (l, p, e) => [(l * p) / 4, p / 2, (p * l ** 3) / (48 * e)],
    "Static equilibrium",
  );
  add(
    2,
    "bridge",
    "Bridge loading",
    "Span:m:24:5:60:1|Distributed load:kN/m:8:1:30:1|Girder count:count:2:1:6:1",
    "Moment per girder:kN·m|End reaction:kN|Total load:kN",
    "M = wL² / (8n)   ·   R = wL / 2",
    "Model the deck as equally loaded, simply supported girders. The total reaction at each end balances half the uniform load. Ignore continuous spans and dynamic effects.",
    (l, w, n) => [(w * l * l) / (8 * n), (w * l) / 2, w * l],
    "Uniform loads",
  );
  add(
    2,
    "truss",
    "Triangular truss",
    "Apex load:kN:12:2:50:1|Half span:m:3:1:6:0.25|Height:m:2:1:5:0.25",
    "Compression:kN|Tie tension:kN|Each reaction:kN",
    "C = P √(a²+h²) / (2h)   ·   T = Pa / (2h)",
    "Resolve a symmetric apex load along two pin-jointed inclined struts. Their vertical components balance the load. A shallower roof increases horizontal thrust.",
    (p, a, h) => [(p * hypot(a, h)) / (2 * h), (p * a) / (2 * h), p / 2],
    "Force resolution",
  );
  add(
    2,
    "stress",
    "Axial stress",
    "Axial force:kN:20:5:100:1|Area:mm²:250:100:1000:10|Young modulus:GPa:200:50:220:5",
    "Stress:MPa|Strain:µε|Extension per m:mm",
    "σ = 1000 F / A   ·   ε = σ / E",
    "Assume a uniform prismatic member in uniaxial elastic tension. Convert kN to N. A stress of one N/mm² equals one MPa. Check material limits separately.",
    (f, a, e) => [(1000 * f) / a, (1e6 * f) / a / e, (1000 * f) / a / e],
    "Units and stress",
  );
  add(
    3,
    "cpu",
    "CPU performance",
    "Clock:GHz:3:0.5:5:0.1|Cycles per instruction:CPI:2:0.5:6:0.1|Instructions:million:600:100:2000:50",
    "Time:ms|Throughput:MIPS|Cycles:million",
    "t = I × CPI / f   ·   MIPS = 1000 f / CPI",
    "Convert millions of instructions and gigahertz to milliseconds. Compare a higher clock rate with a lower average cycle count for the same instruction stream.",
    (f, c, i) => [(i * c) / f, (1000 * f) / c, i * c],
    "Frequency and time",
  );
  add(
    3,
    "cache",
    "Memory hierarchy",
    "Hit rate:%:95:50:100:1|Hit time:ns:2:1:10:1|Miss penalty:ns:80:10:200:5",
    "Average time:ns|Miss rate:%|Penalty contribution:ns",
    "AMAT = t + (1 − H/100) p",
    "Every access checks the cache. Only a miss pays the extra memory penalty. Compare the average cost of raising the hit rate with that of a faster cache.",
    (h, t, p) => [t + ((100 - h) * p) / 100, 100 - h, ((100 - h) * p) / 100],
    "Weighted averages",
  );
  add(
    3,
    "adder",
    "Digital full adder",
    "Input A:bit:1:0:1:1|Input B:bit:0:0:1:1|Carry in:bit:1:0:1:1",
    "Sum:bit|Carry out:bit|Total:count",
    "S = (A + B + C) mod 2   ·   Cout = floor(total / 2)",
    "Toggle each input. The least significant bit remains in the sum. A second bit carries to the next column when two or three inputs are high.",
    (a, b, c) => [(a + b + c) % 2, Math.floor((a + b + c) / 2), a + b + c],
    "Binary digits",
  );
  add(
    3,
    "bus",
    "Bus bandwidth",
    "Clock:MHz:400:50:1000:25|Width:bytes:8:1:16:1|Transfers per tick:count:2:1:4:1",
    "Bandwidth:GB/s|Transfer rate:MT/s|Period:ns",
    "B = f w n / 1000   ·   T = 1000 / f",
    "Estimate peak throughput from bytes per transaction and transfers per cycle. Decimal gigabytes are used. Real systems lose time to arbitration and waiting.",
    (f, w, n) => [(f * w * n) / 1000, f * n, 1000 / f],
    "Bits and bytes",
  );
  add(
    4,
    "lift",
    "Wing lift",
    "Airspeed:m/s:65:10:120:1|Wing area:m²:16:5:40:1|Lift coefficient:CL:0.8:0.1:1.5:0.05",
    "Lift:N|Dynamic pressure:Pa|Supported mass:kg",
    "L = ½ ρ v² S CL   ·   q = ½ ρ v²",
    "Use sea-level air density 1.225 kg/m³. Double speed while holding area and lift coefficient fixed. Treat the flow as incompressible and ignore stall. Use g = 9.81 m/s².",
    (v, s, c) => [0.6125 * v * v * s * c, 0.6125 * v * v, (0.6125 * v * v * s * c) / 9.81],
    "Dynamic pressure",
  );
  add(
    4,
    "drag",
    "Aerodynamic drag",
    "Airspeed:m/s:40:5:120:1|Reference area:m²:3:1:10:0.5|Drag coefficient:CD:0.3:0.05:1:0.05",
    "Drag:N|Power:kW|Dynamic pressure:Pa",
    "D = ½ ρ v² S CD   ·   P = Dv / 1000",
    "At fixed density 1.225 kg/m³ and drag coefficient, the resisting force grows with speed squared. Required power therefore grows with speed cubed.",
    (v, s, c) => [0.6125 * v * v * s * c, 0.0006125 * v ** 3 * s * c, 0.6125 * v * v],
    "Work and power",
  );
  add(
    4,
    "orbit",
    "Circular orbit",
    "Altitude:km:400:200:36000:100|Body radius:km:6371:1000:8000:1|Gravity parameter:km³/s²:398600:10000:500000:100",
    "Speed:km/s|Period:min|Radius:km",
    "r = R + h   ·   v = √(μ / r)   ·   T = 2πr / (60v)",
    "For a circular orbit, gravity supplies the centripetal acceleration. Measure r from the body center. The initial values approximate Earth. Neglect drag and other bodies.",
    (h, r, m) => [sqrt(m / (h + r)), (tau * (h + r) ** 1.5) / sqrt(m) / 60, h + r],
    "Circular motion",
  );
  add(
    4,
    "glide",
    "Glide range",
    "Height:m:1500:100:5000:100|Lift to drag ratio:ratio:12:4:40:1|Horizontal speed:m/s:30:10:80:1",
    "Range:km|Time:min|Sink rate:m/s",
    "R = h × (L/D) / 1000   ·   t = 1000 R / (60v)",
    "For a steady unpowered glide through still air, the horizontal distance per metre of descent equals the lift-to-drag ratio. Ignore changing density and wind.",
    (h, r, v) => [(h * r) / 1000, (h * r) / v / 60, v / r],
    "Similar triangles",
  );
  add(
    5,
    "surface",
    "Multivariable surface",
    "Coordinate x::1:-3:3:0.1|Coordinate y::0.5:-3:3:0.1|Coefficient a::1:0.25:3:0.25",
    "Height:z|Slope x:∂x|Slope y:∂y",
    "z = a(x² − y²)   ·   ∇z = (2ax, −2ay)",
    "Inspect the saddle. Hold one coordinate fixed to see a parabola. At the origin both first partial derivatives vanish even though the surface has no maximum or minimum there.",
    (x, y, a) => [a * (x * x - y * y), 2 * a * x, -2 * a * y],
    "Partial derivatives",
  );
  add(
    5,
    "decay-ode",
    "Differential equations",
    "Time:s:2:0:8:0.1|Decay rate:1/s:0.5:0.1:1:0.1|Initial value::10:1:30:1",
    "Value:|Rate:1/s|Half-life:s",
    "dy/dt = −ky   ·   y = y₀ exp(−kt)",
    "A constant fractional decay rate makes the curve fall fastest at the start. Separate the variables and integrate. The half-life is ln(2)/k regardless of the starting value.",
    (t, k, y) => [y * exp(-k * t), -k * y * exp(-k * t), log(2) / k],
    "Natural logarithms",
  );
  add(
    5,
    "numeric",
    "Numerical integration",
    "Intervals:count:4:1:50:1|Upper bound::2:1:6:0.25|Coefficient a::1:0.5:4:0.25",
    "Trapezoid estimate::|Exact area::|Absolute error::",
    "I = ab³ / 3   ·   Trap = I + ab³ / (6n²)",
    "Integrate ax² from zero to b with n equal trapezoids. The chords lie above this convex curve. Doubling n reduces the error by a factor of four.",
    (n, b, a) => [a * b ** 3 * (1 / 3 + 1 / (6 * n * n)), (a * b ** 3) / 3, (a * b ** 3) / (6 * n * n)],
    "Area under a graph",
  );
  add(
    5,
    "vector",
    "Vector projection",
    "Angle:°:45:0:180:1|Length A::3:1:10:0.5|Length B::4:1:10:0.5",
    "Dot product::|Scalar projection::|Cross magnitude::",
    "A · B = ab cos θ   ·   |A × B| = ab sin θ",
    "Project A onto the direction of B. A negative result means the projected component points in the opposite direction. Compare parallel and perpendicular vectors.",
    (t, a, b) => [a * b * cos(t * rad), a * cos(t * rad), a * b * sin(t * rad)],
    "Cosine",
  );
  add(
    6,
    "neuron",
    "Neural activation",
    "Input x::-1:-4:4:0.1|Weight w::1.5:-3:3:0.1|Bias b::0.5:-3:3:0.1",
    "Activation::|Weighted input::|Local derivative::",
    "z = wx + b   ·   s = 1 / (1 + exp(−z))",
    "A sigmoid neuron compresses a weighted input to the interval from zero to one. Its local derivative s(1−s) is largest near zero weighted input. Extreme values saturate.",
    (x, w, b) => {
      let z = x * w + b,
        s = 1 / (1 + exp(-z));
      return [s, z, s * (1 - s)];
    },
    "Exponentials",
  );
  add(
    6,
    "gradient-lab",
    "Gradient descent",
    "Iteration:step:4:0:25:1|Learning rate::0.15:0.05:1.05:0.05|Initial w::5:1:8:1",
    "Loss::|Weight::|Gradient::",
    "L = w²   ·   wₙ = w₀ (1 − 2η)ⁿ",
    "Update a single weight by subtracting the learning rate times 2w. Try a rate above one and watch the squared error grow. A rate of one produces oscillation.",
    (n, e, w) => {
      let k = w * pow(1 - 2 * e, n);
      return [k * k, k, 2 * k];
    },
    "Derivative of a square",
  );
  add(
    6,
    "training",
    "Train a linear model",
    "Epoch:step:6:0:25:1|Learning rate::0.05:0.01:0.2:0.01|True slope::2:1:5:0.25",
    "Mean squared error::|Learned slope::|Prediction at x = 4::",
    "ŷ = wx   ·   w ← w − η (28/3)(w − a)",
    "Train from zero on (1,a), (2,2a) and (3,3a). The average of x² is 14/3. Fit a line through the origin by gradient descent, then test its prediction for x = 4.",
    (n, e, a) => {
      let w = 0;
      for (let i = 0; i < n; i++) w -= ((e * 28) / 3) * (w - a);
      // Compute residual directly to avoid cancelling two nearly equal slopes.
      const error = a * pow(1-(28*e)/3,n);
      return [(14 / 3) * error ** 2, w, 4 * w];
    },
    "Slope and squared error",
  );
  add(
    6,
    "precision",
    "Classifier metrics",
    "True positives:count:80:1:100:1|False positives:count:10:0:100:1|False negatives:count:20:0:100:1",
    "Precision:%|Recall:%|F1 score:%",
    "P = TP / (TP + FP)   ·   R = TP / (TP + FN)",
    "Precision counts correct predicted positives. Recall counts captured actual positives. F1 is their harmonic mean. Explore the cost of false alarms and missed cases.",
    (t, p, n) => [(100 * t) / (t + p), (100 * t) / (t + n), (200 * t) / (2 * t + p + n)],
    "Confusion matrices",
  );
  add(
    7,
    "arm",
    "Robotic arm",
    "Shoulder:°:58:0:140:1|Elbow:°:-68:-140:140:1|Link length:cm:32:12:45:1",
    "Tool height:cm|Horizontal reach:cm|Distance:cm",
    "y = L(sin α + sin(α+β))   ·   x = L(cos α + cos(α+β))",
    "Use two equal links. The elbow angle is relative to the shoulder. Add the projected lengths to find the tool point relative to the base joint. This ideal model ignores collisions and payload.",
    (a, b, l) => {
      let x = l * (cos(a * rad) + cos((a + b) * rad)),
        y = l * (sin(a * rad) + sin((a + b) * rad));
      return [y, x, 2*l*cos(b*rad/2)];
    },
    "Trigonometry and vectors",
  );
  add(
    7,
    "sensor",
    "Ultrasonic sensor",
    "Echo time:ms:6:1:25:0.5|Temperature:°C:20:0:40:1|Delay:ms:0.1:0:0.9:0.1",
    "Distance:cm|Sound speed:m/s|Flight time:ms",
    "c = 331 + 0.6T   ·   d = c(t − delay) / 20",
    "Subtract the electronic delay and halve the travel distance because the pulse returns to the sensor. Assume still dry air and a flat reflector.",
    (t, T, d) => [((331 + 0.6 * T) * (t - d)) / 20, 331 + 0.6 * T, t - d],
    "Speed and time",
  );
  add(
    7,
    "drive",
    "Differential drive",
    "Left speed:cm/s:15:0:50:1|Right speed:cm/s:28:0:50:1|Track width:cm:20:10:40:1",
    "Turn rate:rad/s|Forward speed:cm/s|Turn in 2 s:°",
    "ω = (vR − vL) / b   ·   v = (vR + vL) / 2",
    "Two wheels roll without slipping. Equal speeds give straight motion. The larger the axle spacing, the slower the same speed difference turns the vehicle.",
    (l, r, b) => [(r - l) / b, (r + l) / 2, (2 * (r - l)) / b / rad],
    "Angular velocity",
  );
  add(
    7,
    "control",
    "Feedback control",
    "Sample:step:5:0:24:1|Gain::0.3:0.1:1.9:0.1|Target:°:90:10:150:5",
    "Position:°|Error:°|Next correction:°",
    "eₙ = target (1 − K)ⁿ   ·   u = K eₙ",
    "Start at zero and add the proportional correction once per sample. Gains above one overshoot the target. This discrete controller has no delay or saturation.",
    (n, k, t) => {
      let e = t * pow(1 - k, n);
      return [t - e, e, k * e];
    },
    "Geometric sequences",
  );
  const validParams = (lab,row) => Array.isArray(row) && row.length === lab.inputs.length &&
    lab.inputs.every(([,,,lo,hi,step],i)=>{
      const x=row[i], k=(x-lo)/step;
      return Number.isFinite(x) && x>=lo && x<=hi && Math.abs(k-Math.round(k))<1e-6;
    });
  const correct = (answer,expected) => Number.isFinite(answer) && Number.isFinite(expected) &&
    Math.abs(answer-expected) <= (expected===0 ? 1e-10 : 0.005*Math.abs(expected));
  return { dept, labs, validParams, correct, byId: Object.fromEntries(labs.map((l) => [l.id, l])) };
})();
