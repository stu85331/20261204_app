const modes = {
  focus: { label: "專注", duration: 25 * 60 * 1000 },
  break: { label: "休息", duration: 5 * 60 * 1000 },
  longBreak: { label: "長休息", duration: 10 * 60 * 1000 },
};
const card = document.querySelector(".card");
const dial = document.querySelector(".dial");
const clock = document.querySelector("#clock");
const toggle = document.querySelector("#toggle");
const reset = document.querySelector("#reset");
const status = document.querySelector("#status");
const count = document.querySelector("#count");
const modeButtons = document.querySelectorAll("[data-mode]");
const durationForm = document.querySelector("#duration-form");
const durationInput = document.querySelector("#duration");

let mode = "focus";
let remaining = modes[mode].duration;
let deadline = null;
let interval = null;
let completed = 0;

function render() {
  const seconds = Math.ceil(remaining / 1000);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secondsText = String(seconds % 60).padStart(2, "0");
  clock.textContent = minutesText + ":" + secondsText;
  const progress = 1 - remaining / modes[mode].duration;
  const night = progress >= 0.5;
  const skyProgress = progress * 2 - (night ? 1 : 0);
  const altitude = Math.sin(Math.PI * skyProgress);
  card.classList.toggle("is-night", night);
  dial.style.setProperty("--orbit-x", (16 + 68 * skyProgress) + "%");
  dial.style.setProperty("--orbit-y", (57 - 44 * altitude) + "%");
  dial.style.setProperty("--daylight", altitude * 100 + "%");
  dial.style.setProperty("--progress", progress * 100 + "%");
  toggle.textContent = deadline !== null ? "暫停" : remaining < modes[mode].duration ? "繼續" : "開始";
}

function stop() {
  clearInterval(interval);
  interval = null;
  deadline = null;
}

function selectMode(nextMode, message = "準備" + modes[nextMode].label) {
  stop();
  mode = nextMode;
  remaining = modes[mode].duration;
  card.dataset.mode = mode;
  durationForm.hidden = mode === "longBreak";
  durationInput.labels[0].textContent = "自訂" + modes[mode].label + "時間（分鐘）";
  durationInput.value = modes[mode].duration / 60000;
  for (const button of modeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  status.textContent = message;
  render();
}

function tick() {
  if (deadline === null) return;
  remaining = Math.max(0, deadline - Date.now());
  if (remaining > 0) {
    render();
    return;
  }

  if (mode === "focus") {
    completed += 1;
    count.textContent = completed;
    selectMode("break", "專注完成，可以開始休息。");
  } else {
    selectMode("focus", modes[mode].label + "結束，可以開始專注。");
  }
}

toggle.addEventListener("click", () => {
  if (deadline !== null) {
    tick();
    if (deadline === null) return;
    stop();
    status.textContent = "已暫停";
    render();
    return;
  }

  deadline = Date.now() + remaining;
  interval = setInterval(tick, 200);
  status.textContent = modes[mode].label + "中";
  render();
});

durationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (mode === "longBreak" || !durationInput.validity.valid) return;
  modes[mode].duration = durationInput.valueAsNumber * 60000;
  selectMode(mode, "已套用" + modes[mode].label + "時間");
});

reset.addEventListener("click", () => selectMode(mode));
for (const button of modeButtons) {
  button.addEventListener("click", () => {
    if (button.dataset.mode !== mode) selectMode(button.dataset.mode);
  });
}
document.addEventListener("visibilitychange", tick);
selectMode(mode);
