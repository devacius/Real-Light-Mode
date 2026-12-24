import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import RealLightOverlay from "./RealLightMode";
import "./style.css";

function Playground() {
  const [size, setSize] = useState(160);
  const [opacity, setOpacity] = useState(55);
  const [enabled, setEnabled] = useState(true);
  const [night, setNight] = useState(false);
  return (
    <main>
      <header>
        <h1>Real Light Mode</h1>
        <button aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>
          Lenses {enabled ? "on" : "off"}
        </button>
      </header>
      <section
        className={night ? "night" : ""}
        aria-label="Lens preview"
        aria-describedby="help"
        tabIndex={0}
      >
        <div className="sun" />
        <div className="mountains" />
        <div className="water" />
        <div className="coast" />
        <RealLightOverlay
          contained
          size={size}
          opacity={opacity / 100}
          enabled={enabled}
        />
        <button className="scene" onClick={() => setNight(!night)}>
          Switch to {night ? "sunset" : "twilight"}
        </button>
      </section>
      <p id="help">
        Move or tap on the scene. With the scene focused, use the arrow keys to
        move and Home to center.
      </p>
      <form>
        <label>
          Lens width <output>{size} px</output>
          <input
            type="range"
            min="60"
            max="260"
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
        </label>
        <label>
          Glare <output>{opacity}%</output>
          <input
            type="range"
            min="0"
            max="85"
            value={opacity}
            onChange={(e) => setOpacity(+e.target.value)}
          />
        </label>
      </form>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Playground />);
