// From the MathVerse 23 project root, use Node 24+:
// node --test tests/numerics.test.cjs
// Three failures are expected on the original upload. No package installs.
// These are diagnostic tests. They do not edit the application or its data.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const load = name => require(path.resolve('docs', name + '.js'));
globalThis.math = load('vendor/math');
load('calculator');
const calculator = globalThis.Calc20;

function integral(f) {
  // Isolate the numerical method from text parsing. The browser reproduction
  // steps in the audit exercise the student-facing parser separately.
  const api = { tree: () => f, fn14: fn => ({x}) => fn(x), vars: () => ['x'] };
  return calculator.calculus(api, 'Integral', 'f(x)', 0, 1)[0];
}
function checkOscillation(f, target) {
  let value;
  try { value = integral(f); }
  catch (error) {
    // A clear uncertainty warning is acceptable for these hard cases.
    assert.match(error.message, /unstable|oscillat|inconclusive|unreliable|cannot resolve|converge/i);
    return;
  }
  assert.ok(Number.isFinite(value) && Math.abs(value - target) < 1e-6,
    'Expected ' + target + ' or an explicit warning. Got ' + value);
}
test('Control • integral of x squared from 0 to 1', () => {
  assert.ok(Math.abs(integral(x => x*x) - 1/3) < 1e-10);
});
test('Oscillation • cos(3200*pi*x) integrates to zero', () => {
  checkOscillation(x => Math.cos(3200*Math.PI*x), 0);
});
test('Oscillation • sin(1600*pi*x)^2 integrates to one half', () => {
  checkOscillation(x => Math.sin(1600*Math.PI*x)**2, 0.5);
});
test('Control • repeated rows give a zero determinant', () => {
  assert.ok(Math.abs(calculator.matrix([[1,2,3],[1,2,3],[0,0,1]], 'Determinant')) < 1e-10);
});
test('Scale • diagonal determinant equals the product of its entries', () => {
  const value = calculator.matrix([[1e8,0,0],[0,1,0],[0,0,1]], 'Determinant');
  assert.ok(Math.abs(value - 1e8) < 1e-5, 'Expected 100000000. Got ' + value);
});
