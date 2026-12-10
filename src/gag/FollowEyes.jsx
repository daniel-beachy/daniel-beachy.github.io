import React, { useEffect, useRef } from "react";
import irisL from "../img/gag/eye-l-iris.png";
import irisR from "../img/gag/eye-r-iris.png";
import maskL from "../img/gag/eye-l-mask.png";
import maskR from "../img/gag/eye-r-mask.png";

// My real eyes, cut out of the portrait so the irises can move. Every number
// is in pixels of the original 3497×3497 photo (made by an offline script):
// box is the eye-opening crop, iris is the iris centre and the cut-out's
// half-size, and range is how far the iris may move each way.
const PHOTO = 3497;
const EYES = [
  { side: "l", box: [1200, 1695, 1500, 1775], iris: [1362, 1737, 52], range: [-62, 52, -5, 4], src: irisL, mask: maskL },
  { side: "r", box: [1755, 1670, 2015, 1750], iris: [1912, 1705, 54], range: [-72, 26, -5, 4], src: irisR, mask: maskR },
];

// One shared animation loop moves every iris on the page.
const eyes = new Set();
let pointer = { x: -9999, y: -9999 };
let frame = null;

const tick = (t) => {
  eyes.forEach((eye) => {
    const iris = eye.firstChild;
    const cfg = EYES.find((e) => e.side === eye.dataset.side);
    if (!iris || !cfg) return;
    const rect = eye.getBoundingClientRect();
    const holder = eye.closest("[data-angle]");
    const angle = holder ? parseFloat(holder.dataset.angle) || 0 : 0;
    const dizzyUntil = holder ? parseFloat(holder.dataset.dizzyUntil) || 0 : 0;
    // Photo pixels → screen pixels for this copy of the face.
    const scale = eye.offsetWidth / (cfg.box[2] - cfg.box[0]);
    const [minX, maxX, minY, maxY] = cfg.range;
    let ux;
    let uy;
    if (dizzyUntil > performance.now()) {
      const a = t / 110 + (cfg.side === "r" ? Math.PI / 2 : 0);
      ux = Math.cos(a);
      uy = Math.sin(a);
    } else {
      const ex = pointer.x - (rect.left + rect.width / 2);
      const ey = pointer.y - (rect.top + rect.height / 2);
      const dist = Math.hypot(ex, ey) || 1;
      const reach = Math.min(1, dist / 260);
      // Undo the face's own rotation so the eyes look at the cursor on screen.
      const a = Math.atan2(ey, ex) - angle;
      ux = Math.cos(a) * reach;
      uy = Math.sin(a) * reach;
    }
    const dx = (ux < 0 ? -minX * ux : maxX * ux) * scale;
    const dy = (uy < 0 ? -minY * uy : maxY * uy) * 2.2 * scale;
    iris.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  frame = eyes.size ? requestAnimationFrame(tick) : null;
};

const onMove = (e) => {
  pointer = { x: e.clientX, y: e.clientY };
};

const register = (el) => {
  if (!eyes.size) window.addEventListener("pointermove", onMove, { passive: true });
  eyes.add(el);
  if (!frame) frame = requestAnimationFrame(tick);
};
const unregister = (el) => {
  eyes.delete(el);
  if (!eyes.size) {
    window.removeEventListener("pointermove", onMove);
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }
};

const pct = (n, of) => `${(n / of) * 100}%`;

const Eye = ({ cfg }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    register(el);
    return () => unregister(el);
  }, []);
  const [x0, y0, x1, y1] = cfg.box;
  const [cx, cy, R] = cfg.iris;
  const w = x1 - x0;
  const h = y1 - y0;
  const mask = `url(${cfg.mask})`;
  return (
    <span
      ref={ref}
      className="real-eye"
      data-side={cfg.side}
      style={{
        left: pct(x0, PHOTO),
        top: pct(y0, PHOTO),
        width: pct(w, PHOTO),
        height: pct(h, PHOTO),
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    >
      <img
        className="real-iris"
        src={cfg.src}
        alt=""
        draggable="false"
        style={{ left: pct(cx - R - x0, w), top: pct(cy - R - y0, h), width: pct(R * 2, w), height: pct(R * 2, h) }}
      />
    </span>
  );
};

const FollowEyes = () => (
  <span className="follow-eyes" aria-hidden="true">
    {EYES.map((cfg) => (
      <Eye key={cfg.side} cfg={cfg} />
    ))}
  </span>
);

export default FollowEyes;
