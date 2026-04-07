import { useEffect, useRef, useState } from "react";
import { playStatusChange, playTempChange } from "../../utils/SoundEngine";
import "./AlertSystem.css";

const TEMP_THRESHOLD = 35.0;
const GAS_CLEAN = 1000;
const GAS_MODERATE = 2000;

function getGasAlert(gas) {
  if (gas < GAS_CLEAN)
    return { level: "CLEAN", color: "#22c55e", leds: [1, 0, 0], label: "Air Clean", icon: "✦", blink: false };
  if (gas < GAS_MODERATE)
    return { level: "MODERATE", color: "#f59e0b", leds: [1, 1, 0], label: "Moderate Pollution", icon: "⚠", blink: false };
  return { level: "DANGEROUS", color: "#ef4444", leds: [1, 1, 1], label: "Gas Alert!", icon: "☠", blink: true };
}

function getTempAlert(tempC) {
  if (tempC > TEMP_THRESHOLD)
    return { triggered: true, color: "#ff6b35", label: "High Temp Alert!", icon: "🔥" };
  return { triggered: false, color: "#22c55e", label: "Temp Normal", icon: "🌡️" };
}

// ── LED ──────────────────────────────────────────────
function LedIndicator({ on, color, blink }) {
  return (
    <div className="led-wrap">
      <div
        className={`led-bulb ${on ? "led-on" : "led-off"} ${on && blink ? "led-blink" : ""}`}
        style={on ? { "--led-color": color, background: color } : {}}
      />
    </div>
  );
}

// ── Buzzer ──────────────────────────────────────────
function BuzzerIndicator({ active }) {
  return (
    <div className={`buzzer-wrap ${active ? "buzzer-active" : ""}`}>
      <div className="buzzer-icon">{active ? "🔊" : "🔇"}</div>
      <div className="buzzer-rings">
        {active && (
          <>
            <span className="b-ring r1" />
            <span className="b-ring r2" />
            <span className="b-ring r3" />
          </>
        )}
      </div>
      <span className="buzzer-label">{active ? "BUZZER ON" : "BUZZER OFF"}</span>
    </div>
  );
}

// ── Toast ──────────────────────────────────────────
function Toast({ alerts, onDismiss }) {
  return (
    <div className="toast-container">
      {alerts.map((a) => (
        <div key={a.id} className={`toast toast-${a.type}`}>
          <span className="toast-icon">{a.icon}</span>
          <div className="toast-body">
            <div className="toast-title">{a.title}</div>
            <div className="toast-msg">{a.msg}</div>
          </div>
          <button className="toast-close" onClick={() => onDismiss(a.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────
function AlertSystem({ tempC = 0, gas = 0, soundMuted = false }) {
  const gasAlert = getGasAlert(gas);
  const tempAlert = getTempAlert(tempC);
  const buzzerOn = tempAlert.triggered || gasAlert.level === "DANGEROUS";

  const [toasts, setToasts] = useState([]);
  const prevGasLevel = useRef(null);
  const prevTempAlert = useRef(false);
  const toastId = useRef(0);

  useEffect(() => {
    const newToasts = [];

    if (gasAlert.level !== prevGasLevel.current) {
      const prev = prevGasLevel.current;
      prevGasLevel.current = gasAlert.level;

      if (gasAlert.level === "DANGEROUS") {
        newToasts.push({ id: toastId.current++, type: "danger", icon: "☠", title: "DANGEROUS GAS LEVEL", msg: `Gas: ${gas} ppm — exceeds threshold` });
      } else if (gasAlert.level === "MODERATE") {
        newToasts.push({ id: toastId.current++, type: "warning", icon: "⚠", title: "MODERATE POLLUTION", msg: `Gas: ${gas} ppm — monitor closely` });
      } else if (prev !== null) {
        newToasts.push({ id: toastId.current++, type: "success", icon: "✦", title: "AIR QUALITY RESTORED", msg: `Gas: ${gas} ppm — back to safe range` });
      }
    }

    if (tempAlert.triggered !== prevTempAlert.current) {
      prevTempAlert.current = tempAlert.triggered;
      if (tempAlert.triggered) {
        newToasts.push({ id: toastId.current++, type: "danger", icon: "🔥", title: "HIGH TEMPERATURE ALERT", msg: `Temp: ${tempC.toFixed(1)}°C — exceeds ${TEMP_THRESHOLD}°C` });
      }
    }

    if (newToasts.length === 0) return;

    setToasts((prev) => [...prev, ...newToasts].slice(-4));

    if (!soundMuted) {
      newToasts.forEach((t) => {
        if (t.icon === "☠") playStatusChange("DANGEROUS");
        else if (t.icon === "⚠") playStatusChange("MODERATE");
        else if (t.icon === "✦") playStatusChange("CLEAN");
        else if (t.icon === "🔥") playTempChange(true);
      });
    }

    newToasts.forEach((t) => {
      setTimeout(() => setToasts((p) => p.filter((x) => x.id !== t.id)), 6000);
    });
  }, [gasAlert.level, tempAlert.triggered, gas, tempC, soundMuted]);

  return (
    <>
      <Toast alerts={toasts} onDismiss={(id) => setToasts((p) => p.filter((x) => x.id !== id))} />

      <section className="alert-system">
        <div className="as-glow-line" style={{ "--accent": gasAlert.color }} />

        <div className="as-header">
          <div className="as-title-wrap">
            <span className="as-title-icon" style={{ color: gasAlert.color }}>◈</span>
            <h2 className="as-title">Alert System</h2>
          </div>
          <div
            className={`as-overall-badge ${gasAlert.level.toLowerCase()}`}
            style={{ "--badge-color": gasAlert.color }}
          >
            <span className={`as-badge-dot ${gasAlert.blink ? "blinking" : ""}`} />
            {gasAlert.label}
          </div>
        </div>

        <div className="as-body">

          {/* LED Panel */}
          <div className="as-panel led-panel">
            <div className="panel-label">AIR QUALITY LEDs</div>
            <div className="led-row">
              <LedIndicator on={gasAlert.leds[0]} color="#22c55e" blink={gasAlert.blink} />
              <LedIndicator on={gasAlert.leds[1]} color="#f59e0b" blink={gasAlert.blink} />
              <LedIndicator on={gasAlert.leds[2]} color="#ef4444" blink={gasAlert.blink} />
            </div>
            <div className="led-status-line" style={{ color: gasAlert.color }}>
              {gasAlert.icon} {gasAlert.level} — {gas} ppm
            </div>
          </div>

          {/* Buzzer Panel */}
          <div className="as-panel buzzer-panel">
            <div className="panel-label">BUZZER</div>
            <BuzzerIndicator active={buzzerOn} />
          </div>

          {/* Temp Panel */}
          <div className="as-panel temp-panel" style={{ "--temp-color": tempAlert.color }}>
            <div className="panel-label">TEMP MONITOR</div>
            <div className={`temp-alert-box ${tempAlert.triggered ? "temp-alert-danger" : "temp-alert-ok"}`}>
              <span className="temp-alert-icon">{tempAlert.icon}</span>
              <div className="temp-alert-val">{tempC.toFixed(2)}°C</div>
              <div className="temp-alert-label">{tempAlert.label}</div>
              <div className="temp-threshold-line">Threshold: {TEMP_THRESHOLD}°C</div>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}

export default AlertSystem;