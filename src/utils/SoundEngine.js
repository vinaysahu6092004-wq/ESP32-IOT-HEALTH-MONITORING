// ============================================================
// SoundEngine.js — Fixed: shared AudioContext, no memory leaks
// ============================================================

let ambientAudio  = null;
let masterVolume  = 0.7;

// Shared AudioContext — one per page lifetime
let _ctx = null;
function getCtx() {
  if (!_ctx || _ctx.state === "closed") {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (_ctx.state === "suspended") _ctx.resume();
  return _ctx;
}

// ── MASTER VOLUME ──────────────────────────────────────────
export function setMasterVolume(v) {
  masterVolume = Math.max(0, Math.min(1, v));
  if (ambientAudio) ambientAudio.volume = masterVolume;
}

// ── AMBIENT MUSIC ──────────────────────────────────────────
export function startAmbient() {
  if (!ambientAudio) {
    ambientAudio = new Audio("/sounds/ambient.mp3");
    ambientAudio.loop   = true;
    ambientAudio.volume = masterVolume;
  }
  ambientAudio.play().catch(() => {}); // silent fail — user gesture needed
}

export function stopAmbient() {
  if (ambientAudio) {
    ambientAudio.pause();
    ambientAudio.currentTime = 0;
  }
}

export function setAmbientVolume(v) {
  if (ambientAudio) ambientAudio.volume = Math.max(0, Math.min(1, v));
}

export function isAmbientRunning() {
  return !!(ambientAudio && !ambientAudio.paused);
}

// ── TONE GENERATOR ─────────────────────────────────────────
function tone(freq, durationMs, type = "sine", volume = 0.4) {
  try {
    const ctx  = getCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type            = type;
    osc.frequency.value = freq;

    // Ramp up + ramp down to avoid clicks
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * masterVolume, now + 0.01);
    gain.gain.setValueAtTime(volume * masterVolume, now + durationMs / 1000 - 0.02);
    gain.gain.linearRampToValueAtTime(0, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.01);
  } catch (e) {
    console.group(e);
  }
}

// ── ALERT SOUNDS ───────────────────────────────────────────

// 🚨 Dangerous — urgent triple beep
export function playDangerAlarm() {
  tone(1000, 180, "square", 0.5);
  setTimeout(() => tone(800,  180, "square", 0.5), 220);
  setTimeout(() => tone(1200, 250, "square", 0.5), 440);
}

// ⚠️ Warning — double beep
export function playWarningBeep() {
  tone(700, 160, "sine", 0.35);
  setTimeout(() => tone(750, 160, "sine", 0.35), 220);
}

// ✅ Clean — rising chime
export function playCleanChime() {
  tone(500, 150, "sine", 0.3);
  setTimeout(() => tone(700, 150, "sine", 0.3), 180);
  setTimeout(() => tone(900, 200, "sine", 0.25), 360);
}

// 🔥 Temp alert
export function playTempAlert() {
  tone(1100, 200, "sawtooth", 0.4);
  setTimeout(() => tone(1100, 200, "sawtooth", 0.4), 280);
}

// 🟢 Connected
export function playConnected() {
  tone(500, 120, "sine", 0.25);
  setTimeout(() => tone(700, 160, "sine", 0.25), 160);
}

// 🔴 Disconnected
export function playDisconnected() {
  tone(500, 160, "sine", 0.25);
  setTimeout(() => tone(350, 200, "sine", 0.25), 200);
}

// Test aliases kept for SoundControl
export const playDangerAlarm2  = playDangerAlarm;
export const playWarningBeep2  = playWarningBeep;
export const playCleanChime2   = playCleanChime;
export const playTempAlert2    = playTempAlert;

// ── ROUTERS ────────────────────────────────────────────────
export function playStatusChange(status) {
  if (status === "DANGEROUS") playDangerAlarm();
  else if (status === "MODERATE") playWarningBeep();
  else if (status === "CLEAN") playCleanChime();
}

export function playTempChange(triggered) {
  if (triggered) playTempAlert();
}