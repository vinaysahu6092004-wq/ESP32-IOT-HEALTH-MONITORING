import "./StatusBadge.css";

const STATUS_CONFIG = {
  CLEAN: {
    color: "#22c55e",
    icon: "✦",
    desc: "Air quality is optimal",
    bgGlow: "rgba(34, 197, 94, 0.08)",
  },
  MODERATE: {
    color: "#f59e0b",
    icon: "⚠",
    desc: "Minor pollutants detected",
    bgGlow: "rgba(245, 158, 11, 0.08)",
  },
  DANGEROUS: {
    color: "#ef4444",
    icon: "☠",
    desc: "High gas concentration!",
    bgGlow: "rgba(239, 68, 68, 0.1)",
  },
};

function StatusBadge({ status, gasValue }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.CLEAN;

  return (
    <div
      className={`status-badge status-${status.toLowerCase()}`} 
      style={{
        "--status-color": config.color,
        "--status-glow": config.bgGlow,
      }}
    >
      <div className="status-glow-line" />
      <div className="status-corner tl" />
      <div className="status-corner tr" />

      <div className="status-icon-wrap">
        <span className="status-icon">{config.icon}</span>
        <div className="status-ring" />
        <div className="status-ring ring-2" />
      </div>

      <div className="status-label">AIR QUALITY</div>
      <div className="status-value">{status}</div>
      <div className="status-desc">{config.desc}</div>

      <div className="status-gas-raw">
        <span className="gas-label">RAW SENSOR</span>
        <span className="gas-value">{gasValue} ppm</span>
      </div>
    </div>
  );
}

export default StatusBadge;