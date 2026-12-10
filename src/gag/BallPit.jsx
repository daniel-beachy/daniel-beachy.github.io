import React, { useEffect, useRef } from "react";
import Matter from "matter-js";
import { useGag } from "./GagContext";

const { Engine, Bodies, Body, Composite, Constraint, Query } = Matter;
const COLORS = ["#e8505b", "#f9d56e", "#14b1ab", "#4b7399", "#f3a953", "#9b6bd3", "#7ed957", "#ff8fab"];
const STEP = 1000 / 60;

// Full-screen ball pit: balls (and a few of my faces) pour in, the project
// cards tumble, and everything can be grabbed and thrown. Esc or the button cleans up.
const BallPit = ({ src }) => {
  const { setBallPitOpen } = useGag();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const img = new Image();
    img.src = src;
    const engine = Engine.create();
    engine.gravity.y = 1.2;
    let W = 0;
    let H = 0;
    let walls = [];

    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      walls.forEach((b) => Composite.remove(engine.world, b));
      const t = 400;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, 0, t, H * 4, { isStatic: true }),
        Bodies.rectangle(W + t / 2, 0, t, H * 4, { isStatic: true }),
      ];
      Composite.add(engine.world, walls);
    };
    size();

    // Fill roughly the bottom 40% of the screen.
    const unit = Math.max(14, Math.min(26, W / 45));
    const count = Math.min(260, Math.round((W * H * 0.4) / (Math.PI * unit * unit * 1.3)));
    const balls = [];
    let spawned = 0;
    const spawn = () => {
      const batch = Math.min(12, count - spawned);
      for (let i = 0; i < batch; i += 1) {
        const face = spawned % 14 === 0;
        const r = face ? unit * 2 : unit * (0.75 + Math.random() * 0.5);
        const b = Bodies.circle(r + Math.random() * (W - r * 2), -r - Math.random() * 200, r, {
          restitution: 0.55, friction: 0.05, frictionAir: 0.004, density: 0.0015,
        });
        b.render.r = r;
        b.render.face = face;
        b.render.color = COLORS[spawned % COLORS.length];
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.2);
        balls.push(b);
        spawned += 1;
      }
      Composite.add(engine.world, balls.slice(-batch));
      if (spawned < count) spawnTimer = setTimeout(spawn, 70);
    };
    let spawnTimer = setTimeout(spawn, 150);

    // Grab and throw.
    let drag = null;
    const down = (e) => {
      const p = { x: e.clientX, y: e.clientY };
      const hit = Query.point(balls, p)[0];
      if (!hit) return;
      drag = Constraint.create({
        pointA: p, bodyB: hit, pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y },
        stiffness: 0.2, damping: 0.05, length: 0,
      });
      Composite.add(engine.world, drag);
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (drag) drag.pointA = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      if (drag) Composite.remove(engine.world, drag);
      drag = null;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    let frame;
    let last = 0;
    let acc = 0;
    const draw = (t) => {
      acc += Math.min(100, t - (last || t));
      last = t;
      while (acc >= STEP) {
        Engine.update(engine, STEP);
        acc -= STEP;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      balls.forEach((b) => {
        const { x, y } = b.position;
        const { r, face, color } = b.render;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(b.angle);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        if (face && img.complete && img.naturalWidth) {
          ctx.clip();
          ctx.drawImage(img, -r, -r, r * 2, r * 2);
        } else {
          ctx.fillStyle = color;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-r * 0.3, -r * 0.35, r * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.fill();
        }
        ctx.restore();
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    // Project cards tumble while the pit is open.
    const cards = Array.from(document.querySelectorAll(".project-card"));
    cards.forEach((card, i) => {
      card.style.setProperty("--tumble-r", `${(Math.random() - 0.5) * 26}deg`);
      card.style.setProperty("--tumble-y", `${20 + Math.random() * 60}px`);
      card.style.setProperty("--tumble-delay", `${i * 60}ms`);
    });
    document.body.classList.add("gag-tumbling");

    const key = (e) => e.key === "Escape" && setBallPitOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", size);

    return () => {
      clearTimeout(spawnTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", size);
      Engine.clear(engine);
      document.body.classList.remove("gag-tumbling");
    };
  }, [src, setBallPitOpen]);

  return (
    <div className="ball-pit" role="dialog" aria-label="Ball pit">
      <canvas ref={canvasRef} />
      <button type="button" className="ball-pit-close" onClick={() => setBallPitOpen(false)}>
        Clean up the ball pit
      </button>
    </div>
  );
};

export default BallPit;
