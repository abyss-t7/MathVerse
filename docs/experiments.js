// MathVerse experiment engine. All numeric work uses the same models as the lab.
globalThis.Experiments = (() => {
  "use strict";
  const fmt = n => n === 0 ? "0" : String(+n.toPrecision(6));
  const near = (a,b) => Math.abs(a-b) <= 64 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b));
  const label = ([n,u]) => u.trim() ? n + " (" + u.trim() + ")" : n;
  const parseNumber = text => {
    const s = String(text).trim().replace("−","-").replace(",",".");
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
    const value = Number(s);
    return Math.abs(value) <= 1e100 ? value : NaN;
  };
  function series(lab,values,i,j) {
    const [,,,min,max,step] = lab.inputs[i], copy = [...values];
    const n = Math.round((max-min)/step);
    const rows = Array.from({length:n+1}, (_,k) => {
      const x = +(min+k*step).toFixed(9);
      copy[i] = x;
      return [x,lab.run(...copy)[j]];
    });
    let low = Infinity, high = -Infinity;
    for (const [,y] of rows) { low = Math.min(low,y); high = Math.max(high,y); }
    return {rows, low, high, flat:near(low,high)};
  }
  // Enumeration remains valid for digital signals and non-monotonic response curves.
  function solve(s,goal,current) {
    if (!Number.isFinite(goal)) throw Error("Enter a finite target in the displayed unit.");
    const outside = goal < s.low && !near(goal,s.low) || goal > s.high && !near(goal,s.high);
    const bounded = Math.max(s.low,Math.min(goal,s.high));
    let best = Infinity, chosen = null, count = 0;
    for (const [x,y] of s.rows) {
      const dist = Math.abs(y-bounded);
      const tied = chosen && (near(dist,best) || (near(y,bounded) && near(chosen.y,bounded)));
      if (tied) {
        count++;
        if (Math.abs(x-current) < Math.abs(chosen.x-current)) chosen = {x,y};
      } else if (dist < best) {
        best = dist;
        count = 1;
        chosen = {x,y};
      }
    }
    return {...chosen, outside, count, exact:near(goal,chosen.y), error:chosen.y-goal};
  }
  function measure(lab,values,i,j,source) {
    const lines = source.trim().split(/\r?\n/);
    if (!source.trim() || lines.length>200) throw Error("Enter 1 to 200 rows of two numbers each.");
    const [name,,,lo,hi,step] = lab.inputs[i], copy = [...values];
    const rows = lines.map((line,k) => {
      const err = message => { throw Error("Row "+(k+1)+" — "+message); };
      const parts = line.trim().split(line.includes(";") ? ";" : line.includes("\t") ? "\t" : ",");
      const [x,observed] = parts.map(parseNumber);
      if (parts.length!==2 || ![x,observed].every(Number.isFinite)) err("Use two numbers. Skip column headings.");
      if (x<lo || x>hi) err(name+" must be between "+lo+" and "+hi+".");
      // Physical observations need not fall on a slider stop. Counts and bits do.
      if (["step","turns","teeth","count","bit","bytes"].includes(lab.inputs[i][1]) && !Number.isInteger((x-lo)/step))
        err("Use whole values for "+name.toLowerCase()+".");
      copy[i]=x;
      const predicted=lab.run(...copy)[j];
      return [x,observed,predicted,observed-predicted];
    });
    const mean = f => rows.reduce((sum,r)=>sum+f(r[3]),0)/rows.length;
    return {rows,rmse:Math.sqrt(mean(r=>r*r)),mae:mean(Math.abs),bias:mean(r=>r)};
  }

  // @0..2 are inputs. #0..2 are calculated outputs. Expressions are for display only.
  // Rows may be reordered to teach intermediate quantities before the final result.
  const notes = {
    filter: [
      "1:1000 / (2π × @1 × @2)|0:1 / √(1 + (@0 / #1)²)|2:−atan(@0 / #1) × 180/π",
      "What happens to the cutoff if you double the capacitance?",
      "It halves. A larger capacitor takes longer to charge through the same resistor. At cutoff the gain is about 0.707."
    ],
    ac: [
      "1:2π × @0 × @2 / 1000|0:√(@1² + #1²)|2:atan(#1 / @1) × 180/π",
      "Why is the impedance smaller than resistance plus reactance?",
      "The two voltage components are 90° apart. They form perpendicular sides of a triangle, so use its hypotenuse."
    ],
    scope: [
      "2:1000 / @1|0:@2 × sin(2π × @1 × @0 / 1000)|1:@2 / √2",
      "At 100 Hz, what should the voltage be at 2.5 ms?",
      "One period is 10 ms. A quarter of a cycle after a rising zero crossing, the sine wave reaches its positive peak. RMS uses the entire cycle."
    ],
    transformer: [
      "1:@0 / @1|0:@2 × @0 / @1|2:@1 / @0",
      "If the voltage doubles, can the current also double?",
      "For fixed input power in an ideal transformer, doubling voltage halves current. Check that the two ratios multiply to one."
    ],
    gears: [
      "2:@0 × @1 / 60|0:@0 × @1 / @2|1:@2 / @1",
      "What stays equal at the contact point of the two gears?",
      "The same number of teeth pass each second. A gear with twice as many teeth turns half as fast, with twice the ideal torque."
    ],
    torque: [
      "1:@0 × sin(@2°)|0:@1 × #1|2:@0 × cos(@2°)",
      "Can a large force produce zero torque?",
      "Yes. At 0° or 180° the line of action passes through the pivot. The entire force is radial and the tangential component is zero."
    ],
    engine: [
      "2:π × @0² / 400|1:π × @0² × @1 / 4000|0:@2 × #1",
      "Which matters more for displacement, a 10% increase in bore or in stroke?",
      "Bore enters the area squared, so a 10% wider bore gives 21% more displacement. A 10% longer stroke gives 10% more."
    ],
    heat: [
      "0:100 × (1 − @1 / @0)|1:@2 × (1 − @1 / @0)|2:@2 − #1",
      "If you double heat input at fixed temperatures, what happens to efficiency?",
      "It stays the same. Work and rejected heat both double. Use temperatures on the Kelvin scale."
    ],
    beam: [
      "1:@1 / 2|0:#1 × (@0 / 2)|2:@1 × @0³ / (48 × @2)",
      "Double the span from 4 m to 8 m. Which result grows eightfold?",
      "Deflection scales with span cubed. Peak moment only doubles, and the two reactions remain equal to half the load. Changing EI affects deflection alone."
    ],
    bridge: [
      "2:@0 × @1|1:#2 / 2|0:@1 × @0² / (8 × @2)",
      "Why can extra girders lower their individual moments without changing the end reactions?",
      "Girders share the load. The supports still carry the same total weight, and the reported end reaction covers all girders together."
    ],
    truss: [
      "2:@0 / 2|1:#2 × @1 / @2|0:√(#1² + #2²)",
      "Does a shallower triangle reduce tie tension?",
      "It increases tension. The horizontal component must be larger for a shallow strut to carry the same vertical load."
    ],
    stress: [
      "0:1000 × @0 / @1|1:1000 × #0 / @2|2:#1 / 1000",
      "What changes when the material becomes twice as stiff under the same stress?",
      "Strain and extension halve. One MPa equals one N/mm². Dividing MPa by GPa requires a factor of 1/1000 before converting strain to microstrain."
    ],
    cpu: [
      "2:@2 × @1|0:#2 / @0|1:1000 × @0 / @1",
      "Can a 2 GHz CPU beat a 3 GHz CPU for the same instruction count?",
      "At CPI 1 the first completes 2000 million instructions per second. At CPI 2 the second completes 1500. Both clock rate and CPI matter."
    ],
    cache: [
      "1:100 − @0|2:#1 × @2 / 100|0:@1 + #2",
      "At a 95% hit rate, how much does an 80 ns miss penalty add on average?",
      "Five accesses per hundred miss. They add 5 × 80 / 100 = 4 ns per access on average, on top of the hit time."
    ],
    adder: [
      "2:@0 + @1 + @2|0:#2 mod 2|1:floor(#2 / 2)",
      "Where does the extra one go when all three inputs are one?",
      "Three is 11 in binary. The low bit remains in this column. The high bit carries a value of two into the next column."
    ],
    bus: [
      "1:@0 × @2|0:#1 × @1 / 1000|2:1000 / @0",
      "Does a wider bus shorten a clock cycle?",
      "No. It moves more bytes per transfer. A faster clock shortens the cycle. Peak bandwidth ignores idle cycles and protocol overhead."
    ],
    lift: [
      "1:0.5 × 1.225 × @0²|0:#1 × @1 × @2|2:#0 / 9.81",
      "Why does doubling speed give four times the lift in this model?",
      "Dynamic pressure scales with speed squared. Density, lift coefficient and wing area are held constant. Supported mass assumes lift balances weight."
    ],
    drag: [
      "2:0.5 × 1.225 × @0²|0:#2 × @1 × @2|1:#0 × @0 / 1000",
      "At fixed drag coefficient, how much more power is needed at twice the speed?",
      "The drag force quadruples. Multiplying by twice the speed makes the power eight times as large."
    ],
    orbit: [
      "2:@0 + @1|0:√(@2 / #2)|1:2π × #2 / (60 × #0)",
      "Why does a higher circular orbit take longer?",
      "Its circumference grows while its orbital speed falls. Measure orbital radius from the center of the body."
    ],
    glide: [
      "0:@0 × @1 / 1000|2:@2 / @1|1:@0 / (60 × #2)",
      "At a fixed glide ratio, does higher horizontal speed extend range?",
      "Range stays the same because the vertical speed increases in proportion. Time aloft decreases. Real glide ratio varies with speed."
    ],
    surface: [
      "0:@2 × (@0² − @1²)|1:2 × @2 × @0|2:−2 × @2 × @1",
      "Why can both slopes vanish at the origin without a minimum?",
      "Along x the surface rises from the origin. Along y it falls. The origin is a saddle point and both first derivatives are zero there."
    ],
    "decay-ode": [
      "0:@2 × exp(−@1 × @0)|1:−@1 × #0|2:ln(2) / @1",
      "What fraction remains after two half-lives?",
      "Each half-life removes half of what remains. After two, the remaining fraction is ½ × ½ = ¼, regardless of the initial value."
    ],
    numeric: [
      "1:@2 × @1³ / 3|2:@2 × @1³ / (6 × @0²)|0:#1 + #2",
      "How many times smaller is the error when you double the interval count?",
      "For this quadratic, the trapezoid error is proportional to 1/n². Doubling n reduces the error to one quarter. The secants lie above the curve."
    ],
    vector: [
      "1:@1 × cos(@0°)|0:#1 × @2|2:@1 × @2 × sin(@0°)",
      "At what angle does the dot product vanish while cross magnitude peaks?",
      "At 90° the projection along B is zero. The parallelogram has its largest possible area for these two lengths."
    ],
    neuron: [
      "1:@0 × @1 + @2|0:1 / (1 + exp(−1 × #1))|2:#0 × (1 − #0)",
      "Where is a sigmoid most sensitive to its weighted input?",
      "At z = 0 the activation is 0.5 and its slope is 0.25. Far from zero the activation saturates and the slope approaches zero."
    ],
    "gradient-lab": [
      "1:@2 × (1 − 2 × @1)^@0|2:2 × #1|0:#1²",
      "What happens at learning rates 0.5, 1 and 1.05?",
      "For this loss, 0.5 reaches zero in one update. At 1 the sign flips with constant loss. At 1.05 the magnitude grows each step."
    ],
    training: [
      "1:@2 × [1 − (1 − 28 × @1 / 3)^@0]|0:(14 / 3) × [@2 × (1 − 28 × @1 / 3)^@0]²|2:4 × #1",
      "How can the slope cross the true value and still improve?",
      "The error multiplies by (1 − 28η/3) each epoch. A negative multiplier with magnitude below one alternates sides while shrinking the error."
    ],
    precision: [
      "0:100 × @0 / (@0 + @1)|1:100 × @0 / (@0 + @2)|2:200 × @0 / (2 × @0 + @1 + @2)",
      "If you reduce false positives alone, does recall change?",
      "Recall uses true positives and false negatives. Fewer false alarms improve precision while leaving recall unchanged."
    ],
    arm: [
      "1:@2 × [cos(@0°) + cos((@0 + @1)°)]|0:@2 × [sin(@0°) + sin((@0 + @1)°)]|2:√(#1² + #0²)",
      "If only the shoulder turns, why does the distance from the base stay fixed?",
      "The whole arm rotates with the same bend at the elbow. Horizontal and vertical projections change, but the two links keep the same triangle."
    ],
    sensor: [
      "2:@0 − @2|1:331 + 0.6 × @1|0:#1 × #2 / 20",
      "Why divide by 20 when converting sound speed and milliseconds to centimetres?",
      "The conversion from m/s times ms to cm divides by ten. The pulse travels out and back, so divide by two again."
    ],
    drive: [
      "1:(@0 + @1) / 2|0:(@1 − @0) / @2|2:2 × #0 × 180/π",
      "How can the robot move straight without stopping?",
      "Equal positive wheel speeds give zero difference and a positive average. Swapping unequal speeds reverses the turn while preserving forward speed."
    ],
    control: [
      "1:@2 × (1 − @1)^@0|0:@2 − #1|2:@1 × #1",
      "Why does the position overshoot when the gain exceeds one?",
      "Each correction removes more than the current error. The next error changes sign. For gains between one and two its magnitude still shrinks."
    ]
  };
  function explain(lab, values) {
    const [expressions, question, answer] = notes[lab.id], output = lab.run(...values);
    const steps = expressions.split("|").map(line=>{
      const [ix, template] = line.split(":");
      const equation = template.replace(/([@#])(\d)/g, (_,symbol,index)=>{
        const n = (symbol==="@" ? values : output)[index];
        return n < 0 ? "("+fmt(n)+")" : fmt(n);
      });
      return {title:lab.outputs[ix][0],equation,result:(fmt(output[ix])+" "+lab.outputs[ix][1]).trim()};
    });
    return {steps,question,answer};
  }
  return {fmt,label,parseNumber,series,solve,measure,explain,near};
})();
