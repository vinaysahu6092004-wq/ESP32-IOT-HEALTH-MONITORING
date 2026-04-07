import { useEffect, useRef, useState } from "react";
import {
  startAmbient,
  stopAmbient,
  setAmbientVolume,
  setMasterVolume,
  isAmbientRunning,
  playDangerAlarm,
  playWarningBeep,
  playCleanChime,
  playTempAlert,
  playConnected,
} from "../../utils/SoundEngine";
import "./SoundControl.css";

function SoundControl({ onMuteChange }) {
  const [ambientOn, setAmbientOn] = useState(false);
  const [alertsOn, setAlertsOn] = useState(true);
  const [muted, setMuted] = useState(false);
  const [masterVol, setMasterVol] = useState(0.7);
  const [ambientVol, setAmbientVolState] = useState(0.5);
  const [expanded, setExpanded] = useState(false);
  const [visualActive, setVisualActive] = useState(false);

  const visualTimer = useRef(null);

  const flash = () => {
    setVisualActive(true);
    clearTimeout(visualTimer.current);
    visualTimer.current = setTimeout(() => setVisualActive(false), 600);
  };

  useEffect(() => {
    onMuteChange?.(muted || !alertsOn);
  }, [muted, alertsOn, onMuteChange]);

  useEffect(() => {
    setAmbientOn(isAmbientRunning());
  }, []);

  const toggleAmbient = () => {
    if (ambientOn) {
      stopAmbient();
      setAmbientOn(false);
    } else {
      startAmbient();
      setAmbientOn(true);
      flash();
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMasterVolume(next ? 0 : masterVol);
  };

  const handleMasterVol = (e) => {
    const v = parseFloat(e.target.value);
    setMasterVol(v);
    if (!muted) setMasterVolume(v);
  };

  const handleAmbientVol = (e) => {
    const v = parseFloat(e.target.value);
    setAmbientVolState(v);
    setAmbientVolume(v);
  };

  const tests = [
    { label: "DANGER", fn: playDangerAlarm, color: "#ef4444" },
    { label: "WARN", fn: playWarningBeep, color: "#f59e0b" },
    { label: "CLEAN", fn: playCleanChime, color: "#22c55e" },
    { label: "TEMP", fn: playTempAlert, color: "#ff6b35" },
    { label: "CONNECT", fn: playConnected, color: "#00d4ff" },
  ];

  return (
    <div className={`sound-control ${expanded ? "sc-expanded" : ""}`}>

      <div className="sc-topbar" onClick={() => setExpanded((p) => !p)}>
        <div className="sc-left">
          <span className="sc-icon">{muted ? "🔇" : ambientOn ? "🎵" : "🔈"}</span>
          <span className="sc-title">SOUND ENGINE</span>
          <div className={`sc-viz ${visualActive || ambientOn ? "viz-active" : ""}`}>
            {[...Array(7)].map((_, i) => (
              <span key={i} className="viz-bar" style={{ "--i": i }} />
            ))}
          </div>
        </div>
        <div className="sc-right">
          {ambientOn && <span className="sc-ambient-badge">AMBIENT ON</span>}
          {!alertsOn && <span className="sc-muted-badge">ALERTS MUTED</span>}
          <span className="sc-chevron">{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div className="sc-panel">
          <div className="sc-row">
            <button className={`sc-btn ${muted ? "btn-muted" : "btn-active"}`} onClick={toggleMute}>
              {muted ? "🔇 UNMUTE" : "🔊 MUTE ALL"}
            </button>
            <button className={`sc-btn ${ambientOn ? "btn-ambient-on" : "btn-off"}`} onClick={toggleAmbient}>
              {ambientOn ? "⏹ STOP AMBIENT" : "▶ START AMBIENT"}
            </button>
            <button className={`sc-btn ${alertsOn ? "btn-active" : "btn-muted"}`} onClick={() => setAlertsOn((p) => !p)}>
              {alertsOn ? "🔔 ALERTS ON" : "🔕 ALERTS OFF"}
            </button>
          </div>

          <div className="sc-sliders">
            <div className="slider-row">
              <span className="slider-label">MASTER</span>
              <input
                type="range" min="0" max="1" step="0.05"
                value={masterVol} onChange={handleMasterVol}
                className="sc-slider" style={{ "--val": masterVol }}
              />
              <span className="slider-val">{Math.round(masterVol * 100)}%</span>
            </div>
            <div className="slider-row">
              <span className="slider-label">AMBIENT</span>
              <input
                type="range" min="0" max="1" step="0.05"
                value={ambientVol} onChange={handleAmbientVol}
                className="sc-slider" style={{ "--val": ambientVol }}
                disabled={!ambientOn}
              />
              <span className="slider-val">{Math.round(ambientVol * 100)}%</span>
            </div>
          </div>

          <div className="sc-test-row">
            <span className="sc-test-label">TEST SOUNDS</span>
            <div className="sc-test-btns">
              {tests.map((t) => (
                <button
                  key={t.label}
                  className="sc-test-btn"
                  style={{ "--tc": t.color }}
                  onClick={() => { t.fn(); flash(); }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SoundControl;