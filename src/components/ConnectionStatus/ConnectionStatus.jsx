import { useEffect, useState } from "react";
import "./ConnectionStatus.css";

function ConnectionStatus({ connected, lastUpdate }) {
  const [timeAgo, setTimeAgo] = useState("--");

  useEffect(() => {
    if (!lastUpdate) return;

    const interval = setInterval(() => {
      const secs = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);

      if (secs < 60) {
        setTimeAgo(`${secs}s ago`); // ✅ FIX
      } else {
        setTimeAgo(`${Math.floor(secs / 60)}m ago`); // ✅ FIX
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastUpdate]);

  return (
    <div
      className={`conn-bar ${
        connected ? "conn-connected" : "conn-disconnected"
      }`}  // ✅ FIX
    >
      <div className="conn-left">
        <span className="conn-dot" />
        <span className="conn-status-text">
          {connected ? "CONNECTED" : "DISCONNECTED"}
        </span>
        <span className="conn-broker">broker.hivemq.com</span>
      </div>

      <div className="conn-right">
        <span className="conn-label">LAST UPDATE</span>
        <span className="conn-time">
          {lastUpdate ? timeAgo : "--"}
        </span>

        <span className="conn-label">TOPIC</span>
        <span className="conn-topic">esp32/temperature</span>
      </div>
    </div>
  );
}

export default ConnectionStatus;