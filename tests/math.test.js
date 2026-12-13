const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createCalculator, evaluate } = require("../math.js");

function run(keys) {
  const calculator = createCalculator();
  for (const key of keys) calculator.press(key);
  return calculator.screen().value;
}

test("precedence and left associativity", () => {
  assert.equal(run("2+3*4="), "14");
  assert.equal(run("20/5/2="), "2");
  assert.equal(run("1-6/2+7="), "5");
});
test("decimal input and floating point noise", () => {
  assert.equal(run(".1+.2="), "0.3");
  assert.equal(run("0002..3+1="), "3.3");
});
test("negative operands", () => {
  assert.equal(run("-2*-3="), "6");
  assert.equal(run(["2", "sign", "+", "3", "="]), "1");
});
test("clear, backspace and operator replacement", () => {
  assert.equal(run(["5", "+", "back", "2", "back", "3"]), "53");
  assert.equal(run(["1", "clear", "2"]), "2");
  assert.equal(run("4+*5="), "20");
});
test("errors and recovery", () => {
  assert.equal(run("2/0="), "Cannot divide by zero");
  assert.equal(run("2/0=3+2="), "5");
  assert.throws(() => evaluate(["1e308", "*", "100"]), /range/);
});
test("continue a result or start fresh", () => {
  assert.equal(run("1+1=*3="), "6");
  assert.equal(run("1+1=5"), "5");
  assert.equal(run("1+="), "1");
});
test("recall a history result", () => {
  const c = createCalculator();
  c.recall("12");
  c.press("/");
  c.press("3");
  assert.deepEqual(c.press("="), { expression: "12 ÷ 3", value: "4" });
});
