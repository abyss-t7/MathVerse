const test = require("node:test"),
  assert = require("node:assert/strict");
global.math = require("../docs/vendor/math.js");
require("../docs/engineering.js");
require("../docs/models20.js");
require("../docs/calculator.js");
const { labs, dept, byId } = Engineering;
test("32 unique lab routes in 8 departments", () => {
  assert.equal(dept.length, 8);
  assert.equal(Object.keys(byId).length, 32);
  dept.forEach((_, d) => assert.equal(labs.filter((l) => l.d === d).length, 4));
});
for (const l of labs)
  test(l.title + " model and diagram at defaults and edges", () => {
    const go = (params) => {
      const outputs = l.run(...params);
      assert.equal(outputs.length, 3);
      assert.ok(outputs.every(Number.isFinite));
      const svg = Scene20(l, params, {}, true);
      assert.match(svg, /^<svg/);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    };
    go(l.defaults);
    for (let mask = 0; mask < 8; mask++) go(l.inputs.map((q, i) => q[3 + ((mask >> i) & 1)]));
  });
test("Independent results for each discipline", () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, a + " vs " + b);
  near(byId.filter.run(1000 / (2 * Math.PI), 1, 1)[0], Math.SQRT1_2);
  near(byId.gears.run(600, 18, 36)[0], 300);
  near(byId.beam.run(6, 1000, 200)[0], 1500);
  near(byId.beam.run(4, 1000, 200)[1], 500);
  near(byId.adder.run(1, 1, 1)[1], 1);
  near(byId.orbit.run(400, 6371, 398600)[0], 7.672594);
  near(byId.numeric.run(2, 2, 1)[0], 3);
  near(byId.training.run(0, 0.05, 2)[0], 56 / 3);
  near(byId.arm.run(90, -90, 32)[1], 32);
});
test("Calculator supports quantities, angles, numbers and complex values", () => {
  const { safe, matrix } = Calc20;
  assert.equal(safe("1 kΩ × 1 µF").toNumber("ms"), 1);
  assert.equal(safe("2+3×4"), 14);
  assert.equal(safe("2,5+1"), 3.5);
  assert.equal(safe("5!"), 120);
  assert.equal(safe("30%"), 0.3);
  assert.equal(safe("1e-3"), 0.001);
  assert.equal(safe("3+4i").abs(), 5);
  assert.ok(Math.abs(safe("sin(30)", true) - 0.5) < 1e-10);
  assert.ok(Math.abs(safe("sin(π/6)") - 0.5) < 1e-10);
  assert.throws(() => safe("1 m + 2 s"));
  assert.throws(() => safe("1/0"));
  assert.throws(() => safe("a=1"));
  assert.throws(() =>
    matrix(
      [
        [0.1, 0.3],
        [0.3, 0.9],
      ],
      "Inverse",
    ),
  );
  assert.deepEqual(
    matrix(
      [
        [2, 0, 0],
        [0, 1, 0],
        [0, 0, 3],
      ],
      "Solve Ax = b",
      [4, 3, 15],
    ),
    [2, 3, 5],
  );
  for (const s of Object.values(Calc20.units)) {
    const u = s.split(" ");
    for (let v of u) assert.ok(Number.isFinite(math.unit(1, u[0]).toNumber(v)), v);
  }
});
test("Relative percentages and tangent poles are handled explicitly", () => {
  assert.equal(Calc20.safe("100+10%"), 110);
  assert.throws(() => Calc20.safe("tan(90)", true), /undefined/);
  assert.throws(() => Calc20.safe("tan(pi/2)"), /undefined/);
});
