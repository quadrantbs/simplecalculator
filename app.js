"use strict";

const calculator = createCalculator();
const byId = (id) => document.getElementById(id);
const output = document.querySelector("output");
const list = document.querySelector("ol");
const sound = byId("sound");
const audio = byId("click");
const storageKey = "simplecalculator:history:v1";
const keys = new Map(
  Array.from(document.querySelectorAll("[data-key]"), (button) => [button.dataset.key, button])
);

function noStorage() {
  byId("storage").textContent = "Storage unavailable. Changes only last in this tab.";
}

function readHistory() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(items)
      ? items
          .filter(
            (row) =>
              typeof row?.expression === "string" &&
              row.expression.length < 1200 &&
              typeof row.value === "string" &&
              row.value.length <= 24 &&
              /^-?\d+(\.\d+)?(e[+-]?\d+)?$/.test(row.value) &&
              Number.isFinite(Number(row.value))
          )
          .slice(0, 20)
      : [];
  } catch {
    return [];
  }
}
let historyItems = readHistory();

function showHistory() {
  list.replaceChildren();
  byId("erase").disabled = !historyItems.length;
  byId("empty").hidden = historyItems.length > 0;
  for (const item of historyItems) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    const result = document.createElement("b");
    result.textContent = item.value;
    button.append(item.expression + " =", result);
    button.addEventListener("click", () => {
      calculator.recall(item.value);
      render();
      output.scrollIntoView({ block: "nearest" });
    });
    li.append(button);
    list.append(li);
  }
  list.scrollTop = 0;
}

function saveHistory() {
  try {
    if (historyItems.length) localStorage.setItem(storageKey, JSON.stringify(historyItems));
    else localStorage.removeItem(storageKey);
    byId("storage").textContent = "Last 20 results · This browser only";
  } catch {
    noStorage();
  }
  showHistory();
}

function render() {
  const { value, expression } = calculator.screen();
  const line = byId("expression");
  line.textContent = expression;
  line.scrollLeft = line.scrollWidth;
  output.textContent = value;
  output.style.fontSize = Math.min(52, (output.clientWidth - 2) / (0.61 * value.length)) + "px";
  output.style.letterSpacing = value.length > 9 ? "normal" : "";
}

function play() {
  if (sound.getAttribute("aria-pressed") === "true") {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
}

function input(key) {
  play();
  const result = calculator.press(key);
  render();
  if (result) {
    historyItems = [result, ...historyItems].slice(0, 20);
    saveHistory();
  }
}

for (const [key, button] of keys) button.addEventListener("click", () => input(key));

byId("erase").addEventListener("click", () => {
  historyItems = [];
  saveHistory();
});

sound.addEventListener("click", () => {
  const on = sound.getAttribute("aria-pressed") !== "true";
  sound.setAttribute("aria-pressed", on);
  sound.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  play();
});

const shortcuts = {
  Enter: "=",
  Escape: "clear",
  Backspace: "back",
  Delete: "clear",
  ",": ".",
  x: "*",
  X: "*",
};
// Preserve native Enter activation after Tab navigation. A pointer click can
// also leave a key focused, in which case Enter should finish the calculation.
let navigating = false;
document.addEventListener("pointerdown", () => { navigating = false; });
document.addEventListener("keydown", (event) => {
  if (event.key === "Tab") navigating = true;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Enter" && navigating && event.target.matches("button, a")) return;
  const key = shortcuts[event.key] || event.key;
  const button = keys.get(key);
  if (!button) return;
  navigating = false;
  event.preventDefault();
  input(key);
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 100);
});

window.addEventListener("resize", render);
showHistory();
render();
