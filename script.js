/* ============================================
   SYS-03 CONTROL PANEL
   Implements the Input -> Process -> Output loop
   for three independent modules: Power, Counter,
   Relays -- all reporting to a shared Event Log.
   ============================================ */

// ---------- DOM REFERENCES (const: never reassigned) ----------
const powerToggle   = document.querySelector('.js-power-toggle');
const powerLabel    = document.querySelector('.js-power-label');

const countDisplay  = document.querySelector('.js-count');
const incrementBtn  = document.querySelector('.js-increment');
const decrementBtn  = document.querySelector('.js-decrement');
const resetBtn      = document.querySelector('.js-reset');

const logEl         = document.querySelector('.js-log');
const clearLogBtn    = document.querySelector('.js-clear-log');

// ---------- STATE (let: expected to mutate) ----------
let count = 0;

// ============================================
// UTILITY: writes a single line to the Event Log
// Uses createElement + appendChild (safe DOM
// construction) and textContent only -- never
// innerHTML -- to avoid XSS injection.
// ============================================
function logEvent(message) {
  const entry = document.createElement('div');
  entry.className = 'log-entry';

  const time = document.createElement('span');
  time.className = 'log-entry__time';
  time.textContent = new Date().toLocaleTimeString('en-GB');

  const text = document.createElement('span');
  text.className = 'log-entry__text';
  text.textContent = message;

  entry.appendChild(time);
  entry.appendChild(text);
  logEl.appendChild(entry);

  // Auto-scroll to the newest entry
  logEl.scrollTop = logEl.scrollHeight;
}

// ============================================
// MODULE 01 -- POWER TOGGLE (day / night mode)
// Input: click  Process: flip boolean + persist
// Output: classList mutation on <body>
// ============================================
function applyNightMode(isNight) {
  document.body.classList.toggle('is-night', isNight);
  powerToggle.classList.toggle('is-active', isNight);
  powerToggle.setAttribute('aria-pressed', String(isNight));
  powerLabel.textContent = isNight ? 'NIGHT MODE' : 'DAY MODE';
}

function initPowerState() {
  const saved = localStorage.getItem('sys03-theme');
  applyNightMode(saved === 'night');
}

powerToggle.addEventListener('click', () => {
  const isNight = !document.body.classList.contains('is-night');
  applyNightMode(isNight);
  localStorage.setItem('sys03-theme', isNight ? 'night' : 'day');
  logEvent(`Power mode set to ${isNight ? 'NIGHT' : 'DAY'}`);
});

// ============================================
// MODULE 02 -- SIGNAL COUNTER
// Input: click  Process: mutate `count`
// Output: textContent update
// ============================================
function renderCount() {
  countDisplay.textContent = count;
}

incrementBtn.addEventListener('click', () => {
  count++;
  renderCount();
  logEvent(`Signal incremented to ${count}`);
});

decrementBtn.addEventListener('click', () => {
  count--;
  renderCount();
  logEvent(`Signal decremented to ${count}`);
});

resetBtn.addEventListener('click', () => {
  count = 0;
  renderCount();
  logEvent('Signal counter reset to 0');
});

// ============================================
// LOG CONTROLS
// ============================================
clearLogBtn.addEventListener('click', () => {
  logEl.textContent = ''; // safely clears all child nodes
});

// ============================================
// INIT
// ============================================
initPowerState();
renderCount();
logEvent('System initialized. Awaiting input\u2026');
