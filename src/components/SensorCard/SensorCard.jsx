import { useRef } from "react";
import "./SensorCard.css";

function SensorCard({ title, value, unit, icon, accent, min = 0, max = 100, current = 0 }) {
  const cardRef = useRef(null);

  const numericValue = parseFloat(value) || 0;
  const percentage = Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100));

  // 3D tilt
  const rafTilt = useRef(null);
  const handleMouseMove = (e) => {
    if (rafTilt.current) return;
    rafTilt.current = requestAnimationFrame(() => {
      rafTilt.current = null;
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rX = ((y - cy) / cy) * -8;
      const rY = ((x - cx) / cx) * 8;
      card.style.transform = `perspective(800px) rotateX(${rX}deg) rotateY(${rY}deg) translateZ(6px)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafTilt.current) cancelAnimationFrame(rafTilt.current);
    rafTilt.current = null;
    const card = cardRef.current;
    if (card) card.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
  };

  // Show exact value
  const displayValue = Number.isInteger(numericValue)
    ? numericValue.toFixed(0)
    : numericValue.toFixed(2);

  return (
    <div
      className="sensor-card"
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ "--accent": accent }}
    >
      <div className="card-glow-line" />
      <div className="card-corner tl" />
      <div className="card-corner tr" />

      <div className="card-header">
        <span className="card-icon">{icon}</span>
        <span className="card-label">{title}</span>
      </div>

      <div className="card-value-wrap">
        <span className="card-value">{displayValue}</span>
        <span className="card-unit">{unit}</span>
      </div>

      <div className="card-progress-track">
        <div className="card-progress-fill" style={{ width: percentage + "%" }} />
      </div>

      <div className="card-progress-label">
        <span>MIN</span>
        <span>{percentage.toFixed(0)}%</span>
        <span>MAX</span>
      </div>

      <div className="card-shimmer" />
    </div>
  );
}

export default SensorCard;