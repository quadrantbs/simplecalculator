"use strict";

// Tokens alternate between decimal values and operators. Only keypad actions
// can insert tokens. Multiplication and division bind before addition.
function evaluate(tokens) {
  let sum = 0;
  let term = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const n = Number(tokens[i + 1]);
    if (op === "+" || op === "-") {
      sum += term;
      term = op === "+" ? n : -n;
    } else if (op === "*") {
      term *= n;
    } else if (op === "/") {
      if (n === 0) throw new Error("Cannot divide by zero");
      term /= n;
    } else throw new Error("Invalid operation");
  }
  const value = sum + term;
  if (!Number.isFinite(value)) throw new Error("Out of range");
  return String(Number(value.toPrecision(12)));
}

function formatExpression(parts) {
  const symbols = { "*": "×", "/": "÷", "-": "−" };
  return parts.map((s) => symbols[s] || s).join(" ");
}

function createCalculator() {
  let parts = [];
  let entry = "";
  let previous = "";
  let error = "";

  function reset() {
    parts = [];
    entry = previous = error = "";
  }

  function recall(value) {
    reset();
    entry = value;
    previous = "History";
  }

  function press(key) {
    if (key === "clear") return reset();
    if (error) reset();
    const digit = /^[0-9.]$/.test(key);
    if (previous && digit) reset();
    if (key === "=") {
      if (!parts.length || !entry || entry === "-") return;
      const tokens = [...parts, entry];
      const expression = formatExpression(tokens);
      try {
        entry = evaluate(tokens);
        parts = [];
        previous = expression + " =";
        return { expression, value: entry };
      } catch (e) {
        previous = expression;
        error = e.message;
      }
      return;
    }
    if (key === "back" && previous) return reset();
    previous = "";
    if (key === "back") {
      if (entry) entry = /e/i.test(entry) ? "" : entry.slice(0, -1);
      else if (parts.length) {
        parts.pop();
        entry = parts.pop();
      }
    } else if (key === "sign") {
      entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
    } else if (digit) {
      if (/e/i.test(entry)) return;
      if (key === ".") {
        if (!entry.includes(".")) entry += !entry || entry === "-" ? "0." : ".";
      } else if (entry.replace(/[-.]/g, "").length < 12) {
        entry = entry.replace(/^(-?)0$/, "$1") + key;
      }
    } else if (["+", "-", "*", "/"].includes(key)) {
      if (entry === "-") return;
      if (!entry && key === "-" && (!parts.length || ["*", "/"].includes(parts.at(-1)))) {
        entry = "-";
      } else if (!entry && parts.length) {
        parts[parts.length - 1] = key;
      } else if (parts.length < 100) {
        parts.push(entry || "0", key);
        entry = "";
      } else {
        error = "Expression too long";
      }
    }
  }
  return {
    press,
    recall,
    screen: () => ({
      value: error || entry || parts.at(-2) || "0",
      expression: previous || formatExpression(parts),
    }),
  };
}

if (typeof module !== "undefined") module.exports = { createCalculator, evaluate };
