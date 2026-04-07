import { useEffect, useState } from "react";
import "./Header.css";

function Header() {
  const [clock, setClock] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const date = now.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
      });
      const time = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setClock(`${date} · ${time}`); // ✅ backticks fix
    };

    update(); // run immediately
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="header">
      <div className="header-left">
        <div className="header-icon">
          <span className="icon-chip">⬡</span>
        </div>
        <div className="header-text">
          <h1 className="header-title">Health Monitoring System</h1>
          <p className="header-subtitle">Real-time Environmental Sensing</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-badge">
          <span className="badge-dot" />
          LIVE
        </div>
        <div className="header-time">{clock}</div>
      </div>
    </header>
  );
}

export default Header;