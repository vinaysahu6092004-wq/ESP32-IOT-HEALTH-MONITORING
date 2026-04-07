import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./LiveGraph.css";

/* Custom tooltip */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="graph-tooltip">
      <div className="tooltip-time">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="tooltip-row" style={{ color: p.color }}>
          <span className="tooltip-dot" style={{ background: p.color }} />
          <span className="tooltip-key">
            {p.dataKey === "temp" ? "TEMP" : "GAS"}
          </span>
          <span className="tooltip-val">{p.value}</span>
          <span className="tooltip-unit">
            {p.dataKey === "temp" ? "°C" : "ppm"}
          </span>
        </div>
      ))}
    </div>
  );
}

function LiveGraph({ history }) {
  return (
    <section className="live-graph">
      
      {/* HEADER */}
      <div className="graph-header">
        <div className="graph-title-wrap">
          <span className="graph-title-icon">◈</span>
          <h2 className="graph-title">Live Sensor Feed</h2>
        </div>

        <div className="graph-meta">
          <span className="graph-points">{history.length} data points</span>
        </div>
      </div>

      {/* BODY */}
      <div className="graph-body">
        {history.length === 0 ? (
          <div className="graph-empty">
            <span className="empty-icon">◌</span>
            <span>Awaiting sensor data...</span>
          </div>
        ) : (
          <>
            {/* 🔥 TEMPERATURE GRAPH */}
            <div className="graph-block">
              <h4 className="graph-label temp">Temperature (°C)</h4>

              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

                  <XAxis dataKey="time" hide />

                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fill: "#00d4ff", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="#00d4ff"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 🔥 GAS GRAPH */}
            <div className="graph-block">
              <h4 className="graph-label gas">Gas (ppm)</h4>

              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#6b7280", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fill: "#a855f7", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Line
                    type="monotone"
                    dataKey="gas"
                    stroke="#a855f7"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default LiveGraph;