import React, { useState } from "react";
import { FEATURES, useGag } from "./GagContext";

const GagPanel = () => {
  const gag = useGag();
  const [open, setOpen] = useState(false);
  if (!gag.enabled) return null;

  return (
    <div className="gag-panel-wrap">
      {open && (
        <div className="gag-panel" role="dialog" aria-label="Gag mode settings">
          <div className="gag-panel-head">
            <strong>Gag mode</strong>
            <button type="button" className="gag-x" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
          </div>
          <ul>
            {FEATURES.map((f) => (
              <li key={f.key}>
                <label>
                  <input
                    type="checkbox"
                    checked={!!gag.settings[f.key]}
                    onChange={(e) => gag.setFeature(f.key, e.target.checked)}
                  />
                  <span className="gag-switch" aria-hidden="true" />
                  <span>
                    <span className="gag-label">{f.label}</span>
                    <span className="gag-hint">{f.hint}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="gag-panel-actions">
            <button
              type="button"
              disabled={!gag.settings.ballPit}
              onClick={() => {
                setOpen(false);
                gag.setBallPitOpen(true);
              }}
            >
              Ball pit now
            </button>
            <button type="button" onClick={() => gag.resetHeroRef.current?.()}>
              Clean up hero
            </button>
            <button type="button" className="gag-off" onClick={gag.toggleEnabled}>
              Turn gag mode off
            </button>
          </div>
          <p className="gag-foot">
            Thrown {gag.throws} {gag.throws === 1 ? "time" : "times"} in this browser. Secret switch:
            type <kbd>gag</kbd>, add <code>?gag</code> to the URL, or tap “Hi, I’m Daniel.” five times.
          </p>
        </div>
      )}
      <button
        type="button"
        className="gag-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label="Gag mode settings"
        aria-expanded={open}
      >
        🤡
      </button>
    </div>
  );
};

export default GagPanel;
