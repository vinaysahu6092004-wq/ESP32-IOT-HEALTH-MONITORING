import { useEffect, useRef, useState, useCallback } from "react";
import mqtt from "mqtt";

import Header from "./components/Header/Header";
import SensorCard from "./components/SensorCard/SensorCard";
import StatusBadge from "./components/StatusBadge/StatusBadge";
import LiveGraph from "./components/LiveGraph/LiveGraph";
import ConnectionStatus from "./components/ConnectionStatus/ConnectionStatus";
import AlertSystem from "./components/AlertSystem/AlertSystem";
import SoundControl from "./components/SoundControl/SoundControl";

import { playConnected, playDisconnected } from "./utils/SoundEngine";

import "./App.css";

function App() {
  const [data, setData] = useState({ tempC: 0, tempF: 0, gas: 0 });
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [soundMuted, setSoundMuted] = useState(false);

  // Keep soundMuted accessible inside MQTT callbacks WITHOUT causing reconnect
  const soundMutedRef = useRef(soundMuted);
  useEffect(() => { soundMutedRef.current = soundMuted; }, [soundMuted]);

  useEffect(() => {
    const client = mqtt.connect("wss://broker.hivemq.com:8884/mqtt", {
      reconnectPeriod: 2000,   // auto-reconnect every 2s
      keepalive: 30,
      connectTimeout: 8000,
    });

    client.on("connect", () => {
      setConnected(true);
      if (!soundMutedRef.current) playConnected();
      client.subscribe("esp32/temperature");
    });

    client.on("close", () => {
      setConnected(false);
      if (!soundMutedRef.current) playDisconnected();
    });

    client.on("error", () => setConnected(false));

    client.on("message", (_topic, message) => {
      try {
        const d = JSON.parse(message.toString());
        // Validate before setting state
        if (typeof d.tempC !== "number") return;

        setData(d);
        setLastUpdate(new Date());

        setHistory((prev) => [
          ...prev.slice(-49), // keep last 50 points
          {
            time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
            temp: +d.tempC.toFixed(2),
            gas: Math.round(d.gas),
          },
        ]);
      } catch (e) {
        console.log(e);
      }
    });

    return () => {
      client.end(true); // force close, no waiting
    };
  }, []); // ← Empty deps: connect ONCE, never reconnect on state change

  const getStatus = useCallback(() => {
    if (data.gas < 1000) return "CLEAN";
    if (data.gas < 2000) return "MODERATE";
    return "DANGEROUS";
  }, [data.gas]);

  const status = getStatus();

  return (
    <div className="app">
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />
      <div className="grid-overlay" />

      <div className="app-inner">
        <Header />

        <ConnectionStatus connected={connected} lastUpdate={lastUpdate} />

        <SoundControl onMuteChange={setSoundMuted} />

        <div className="cards-grid">
          <SensorCard
            title="Temperature"
            value={data.tempC.toFixed(2)}
            unit="°C"
            icon="🌡️"
            accent="#00d4ff"
            min={-10}
            max={60}
            current={data.tempC}
          />
          <SensorCard
            title="Temperature"
            value={data.tempF.toFixed(2)}
            unit="°F"
            icon="🔥"
            accent="#ff6b35"
            min={14}
            max={140}
            current={data.tempF}
          />
          <SensorCard
            title="Gas Level"
            value={Math.round(data.gas)}
            unit="ppm"
            icon="💨"
            accent="#a855f7"
            min={0}
            max={3000}
            current={data.gas}
          />
          <StatusBadge status={status} gasValue={Math.round(data.gas)} />
        </div>

        <AlertSystem tempC={data.tempC} gas={data.gas} soundMuted={soundMuted} />

        <LiveGraph history={history} />
      </div>
    </div>
  );
}

export default App;