import React, { useEffect, useRef, useState } from "react";

const TAUNTS = ["Hire me", "Nope", "Too slow", "Almost", "Not like that", "Try again", "So close", "Hire me?"];

// A "Hire me" button that dodges the cursor (or your finger) until it gives up.
const RunawayButton = () => {
  const ref = useRef(null);
  const homeTimer = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dodges, setDodges] = useState(0);
  const tired = dodges >= 9;

  const dodge = () => {
    const el = ref.current;
    const hero = el?.closest(".hero-section");
    if (!el || !hero || tired) return;
    const h = hero.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    // Where the button sits with no offset, then pick a new spot inside the hero.
    const homeX = b.left - offset.x;
    const homeY = b.top - offset.y;
    const pad = 16;
    const navGap = 72;
    let x;
    let y;
    let tries = 0;
    do {
      x = h.left + pad + Math.random() * Math.max(1, h.width - b.width - pad * 2);
      y = Math.max(h.top, 0) + navGap + Math.random() * Math.max(1, Math.min(h.bottom, window.innerHeight) - Math.max(h.top, 0) - navGap - b.height - pad);
      tries += 1;
    } while (tries < 8 && Math.hypot(x - b.left, y - b.top) < 160);
    setOffset({ x: x - homeX, y: y - homeY });
    setDodges((d) => d + 1);
    // Sneak back home after a while so it doesn't sit on top of other buttons.
    clearTimeout(homeTimer.current);
    homeTimer.current = setTimeout(() => setOffset({ x: 0, y: 0 }), 2600);
  };

  useEffect(() => () => clearTimeout(homeTimer.current), []);

  return (
    <a
      ref={ref}
      className={`hero-button hero-button-secondary runaway-button${tired ? " tired" : ""}`}
      href="https://www.linkedin.com/in/daniel-beachy/"
      target="_blank"
      rel="noopener noreferrer"
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      onPointerEnter={(e) => e.pointerType !== "touch" && dodge()}
      onPointerDown={(e) => {
        if (tired) return;
        e.preventDefault();
        dodge();
      }}
      onClick={(e) => {
        if (!tired) e.preventDefault();
      }}
    >
      {tired ? "Ugh, fine. Hire me →" : TAUNTS[dodges % TAUNTS.length]}
    </a>
  );
};

export default RunawayButton;
