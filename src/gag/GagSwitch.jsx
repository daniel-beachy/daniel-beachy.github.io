import React from "react";
import { useGag } from "./GagContext";

// A quiet button at the very bottom of the page: the way in on phones,
// where typing "gag" isn't an option.
const GagSwitch = () => {
  const { enabled, toggleEnabled } = useGag();
  return (
    <footer className="gag-footer">
      <button
        type="button"
        className="gag-switch-button"
        onClick={() => {
          toggleEnabled();
          if (!enabled) window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        {enabled ? "make it stop" : "do not press"}
      </button>
    </footer>
  );
};

export default GagSwitch;
