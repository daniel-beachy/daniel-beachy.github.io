import React, { useCallback, useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { useGag } from "./GagContext";
import FollowEyes from "./FollowEyes";

const { Engine, Bodies, Body, Composite, Constraint, Events } = Matter;

const STEP = 1000 / 60;
const MAX_CLONES = 40;

const OW = [
  ["oof", "hey", "ow", "rude"],
  ["OW", "my face!", "was that necessary", "I have a family", "my hair!"],
  ["WHY", "I'm telling Claude", "this is a professional website", "please", "I felt that one"],
];
const LATE_OW = [
  "I'm going to need a lawyer",
  "is this what the portfolio is for",
  "you've done this before",
  "I just wanted to show my projects",
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The physics toy for the hero: throw the portrait around, knock words off the
// headline, and spawn face clones. Everything lives in the hero section's own
// coordinates (pixels from its top-left corner).
const HeroPhysics = ({ heroRef, portraitRef, src }) => {
  const gag = useGag();
  const { on, addThrow, setWordsKnocked, resetHeroRef } = gag;
  const [faces, setFaces] = useState([]);
  const world = useRef(null);
  const faceEls = useRef(new Map());
  const bubbleRef = useRef(null);
  const throwsRef = useRef(gag.throws);
  throwsRef.current = gag.throws;
  const opts = useRef({});
  opts.current = {
    throwFace: on("throwFace"),
    reactions: on("reactions"),
    knockWords: on("knockWords"),
    clones: on("clones"),
    eyes: on("eyes"),
  };

  const rel = (clientX, clientY) => {
    const r = heroRef.current.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  };

  // Static bodies for the headline words and hero buttons, measured from the DOM.
  const syncStatics = useCallback(() => {
    const w = world.current;
    const hero = heroRef.current;
    if (!w || !hero) return;
    const keep = w.words.filter((word) => word.knocked);
    w.words.filter((word) => !word.knocked).forEach((word) => Composite.remove(w.engine.world, word.body));
    w.colliders.forEach((b) => Composite.remove(w.engine.world, b));
    const h = hero.getBoundingClientRect();
    const measure = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2, w: r.width, h: r.height };
    };
    w.words = keep;
    if (opts.current.knockWords) {
      hero.querySelectorAll(".hero-word").forEach((el) => {
        if (keep.some((k) => k.el === el)) return;
        el.style.transform = "";
        const m = measure(el);
        if (!m.w) return;
        const body = Bodies.rectangle(m.x, m.y, m.w, m.h * 0.78, {
          label: "word", restitution: 0.3, friction: 0.4, density: 0.0015, chamfer: { radius: 4 },
        });
        Body.setStatic(body, true);
        Composite.add(w.engine.world, body);
        w.words.push({ body, el, homeX: m.x, homeY: m.y, knocked: false });
      });
    }
    w.colliders = [];
    hero.querySelectorAll(".hero-actions .hero-button:not(.runaway-button)").forEach((el) => {
      const m = measure(el);
      const body = Bodies.rectangle(m.x, m.y, m.w, m.h, { isStatic: true, label: "button", chamfer: { radius: 10 } });
      Composite.add(w.engine.world, body);
      w.colliders.push(body);
    });
  }, [heroRef]);

  const buildWalls = useCallback(() => {
    const w = world.current;
    const hero = heroRef.current;
    if (!w || !hero) return;
    w.walls.forEach((b) => Composite.remove(w.engine.world, b));
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    const top = document.querySelector(".site-nav")?.offsetHeight || 0;
    const t = 400;
    w.walls = [
      Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, { isStatic: true, label: "wall" }),
      Bodies.rectangle(W / 2, top - t / 2, W + t * 2, t, { isStatic: true, label: "wall" }),
      Bodies.rectangle(-t / 2, H / 2, t, H * 3, { isStatic: true, label: "wall" }),
      Bodies.rectangle(W + t / 2, H / 2, t, H * 3, { isStatic: true, label: "wall" }),
    ];
    Composite.add(w.engine.world, w.walls);
    w.bounds = { W, H, top };
    w.faces.forEach((f) => {
      const { x, y } = f.body.position;
      const cx = Math.min(Math.max(x, f.r), W - f.r);
      const cy = Math.min(Math.max(y, top + f.r), H - f.r);
      if (cx !== x || cy !== y) Body.setPosition(f.body, { x: cx, y: cy });
    });
  }, [heroRef]);

  const onCollide = useCallback((event) => {
    const w = world.current;
    const now = performance.now();
    event.pairs.forEach((pair) => {
      [[pair.bodyA, pair.bodyB], [pair.bodyB, pair.bodyA]].forEach(([a, b]) => {
        if (a.label !== "face") return;
        const face = w.faces.get(a.id);
        if (!face) return;
        const impact = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);

        if (b.label === "word" && b.isStatic && opts.current.knockWords && impact > 3) {
          const word = w.words.find((x) => x.body === b);
          if (word) {
            Body.setStatic(b, false);
            Body.setVelocity(b, { x: a.velocity.x * 0.5, y: Math.min(-2, a.velocity.y * 0.5) });
            Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3);
            word.knocked = true;
            setWordsKnocked(true);
          }
        }

        if (!opts.current.reactions || impact < 5) return;
        const n = pair.collision.normal;
        face.squish = Math.min(0.28, impact / 45);
        face.squishAngle = Math.atan2(n.y, n.x);
        if (impact > 8 && now - w.lastBubble > 650) {
          w.lastBubble = now;
          const tier = impact > 22 ? 2 : impact > 14 ? 1 : 0;
          let text = pick(OW[tier]);
          if (throwsRef.current > 15 && Math.random() < 0.3) text = pick(LATE_OW);
          if (throwsRef.current > 5 && Math.random() < 0.12) text = `that's ${throwsRef.current} throws`;
          w.bubble = { faceId: a.id, until: now + 1100 };
          if (bubbleRef.current) bubbleRef.current.textContent = text;
        }
      });
    });
  }, [setWordsKnocked]);

  const loop = useCallback((t) => {
    const w = world.current;
    if (!w) return;
    w.acc += Math.min(100, t - (w.last || t));
    w.last = t;
    while (w.acc >= STEP) {
      Engine.update(w.engine, STEP);
      w.acc -= STEP;
    }
    w.faces.forEach((f, id) => {
      const el = faceEls.current.get(id);
      if (!el) return;
      const { x, y } = f.body.position;
      const a = f.body.angle;
      f.squish *= 0.82;
      const s = f.squish > 0.005 ? f.squish : 0;
      const sq = s ? ` rotate(${f.squishAngle}rad) scale(${1 - s}, ${1 + s}) rotate(${-f.squishAngle}rad)` : "";
      el.style.transform = `translate(${x - f.r}px, ${y - f.r}px)${sq} rotate(${a}rad)`;
      el.dataset.angle = a;
      if (Math.abs(f.body.angularVelocity) > 0.28) el.dataset.dizzyUntil = t + 1600;
    });
    w.words.forEach((word) => {
      if (!word.knocked) return;
      const { x, y } = word.body.position;
      word.el.style.transform = `translate(${x - word.homeX}px, ${y - word.homeY}px) rotate(${word.body.angle}rad)`;
    });
    const bubble = bubbleRef.current;
    if (bubble) {
      const f = w.bubble && w.faces.get(w.bubble.faceId);
      if (f && t < w.bubble.until) {
        // Sit above the face, or below it when the nav bar would cover it.
        const below = f.body.position.y - f.r - 56 < w.bounds.top;
        const y = below ? f.body.position.y + f.r + 10 : f.body.position.y - f.r - 8;
        bubble.style.opacity = 1;
        bubble.classList.toggle("below", below);
        bubble.style.transform = `translate(${f.body.position.x}px, ${y}px) translate(-50%, ${below ? "0" : "-100%"})`;
      } else {
        bubble.style.opacity = 0;
      }
    }
    w.frame = requestAnimationFrame(loop);
  }, []);

  const ensureWorld = useCallback(() => {
    if (world.current) return world.current;
    const engine = Engine.create();
    engine.gravity.y = 1.1;
    world.current = {
      engine, walls: [], words: [], colliders: [], faces: new Map(),
      acc: 0, last: 0, lastBubble: 0, bubble: null, frame: 0, nextId: 1, mainId: null, lastDragEnd: 0,
    };
    buildWalls();
    syncStatics();
    Events.on(engine, "collisionStart", onCollide);
    world.current.frame = requestAnimationFrame(loop);
    return world.current;
  }, [buildWalls, syncStatics, onCollide, loop]);

  const addFace = useCallback((x, y, r, main) => {
    const w = ensureWorld();
    const body = Bodies.circle(x, y, r, {
      label: "face", restitution: 0.72, friction: 0.03, frictionAir: 0.006, density: 0.002,
    });
    Composite.add(w.engine.world, body);
    w.faces.set(body.id, { body, r, main, squish: 0, squishAngle: 0 });
    if (main) w.mainId = body.id;
    setFaces((list) => {
      let next = [...list, { id: body.id, r, main, x, y }];
      const clones = next.filter((f) => !f.main);
      if (clones.length > MAX_CLONES) {
        const drop = clones[0].id;
        Composite.remove(w.engine.world, w.faces.get(drop).body);
        w.faces.delete(drop);
        next = next.filter((f) => f.id !== drop);
      }
      return next;
    });
    return body;
  }, [ensureWorld]);

  const startDrag = useCallback((body, clientX, clientY) => {
    const w = world.current;
    const p = rel(clientX, clientY);
    const c = Constraint.create({
      pointA: p,
      bodyB: body,
      pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
      stiffness: 0.16,
      damping: 0.06,
      length: 0,
    });
    Composite.add(w.engine.world, c);
    const move = (e) => {
      c.pointA = rel(e.clientX, e.clientY);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (world.current) Composite.remove(world.current.engine.world, c);
      if (world.current) world.current.lastDragEnd = performance.now();
      if (body.speed > 9) addThrow();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addThrow]);

  const reset = useCallback(() => {
    const w = world.current;
    if (w) {
      cancelAnimationFrame(w.frame);
      Events.off(w.engine, "collisionStart", onCollide);
      Composite.clear(w.engine.world, false);
      Engine.clear(w.engine);
      w.words.forEach((word) => {
        word.el.style.transform = "";
      });
    }
    world.current = null;
    setFaces([]);
    setWordsKnocked(false);
    portraitRef.current?.classList.remove("gag-empty");
    if (bubbleRef.current) bubbleRef.current.style.opacity = 0;
  }, [onCollide, portraitRef, setWordsKnocked]);

  useEffect(() => {
    resetHeroRef.current = reset;
    return () => {
      if (resetHeroRef.current === reset) resetHeroRef.current = null;
    };
  }, [reset, resetHeroRef]);

  // Start over whenever a physics toggle changes, and when the component goes away.
  const physicsKey = `${opts.current.throwFace}${opts.current.knockWords}${opts.current.clones}`;
  useEffect(() => reset, [physicsKey, reset]);

  // Grab the portrait: it pops out of its frame and becomes a ball.
  useEffect(() => {
    const frame = portraitRef.current;
    if (!frame || !opts.current.throwFace) return undefined;
    frame.classList.add("gag-grabbable");
    const down = (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      const w = ensureWorld();
      const existing = w.mainId && w.faces.get(w.mainId);
      if (existing) return;
      const h = heroRef.current.getBoundingClientRect();
      const r = frame.getBoundingClientRect();
      const body = addFace(r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, r.width / 2, true);
      frame.classList.add("gag-empty");
      startDrag(body, e.clientX, e.clientY);
    };
    frame.addEventListener("pointerdown", down);
    return () => {
      frame.removeEventListener("pointerdown", down);
      frame.classList.remove("gag-grabbable");
    };
  }, [physicsKey, portraitRef, heroRef, ensureWorld, addFace, startDrag]);

  // Click empty space in the hero to spawn a clone.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !opts.current.clones) return undefined;
    const click = (e) => {
      if (e.target.closest("a, button, .gag-face, .portrait-frame, .gag-panel-wrap")) return;
      const w = world.current;
      if (w && performance.now() - w.lastDragEnd < 300) return;
      const p = rel(e.clientX, e.clientY);
      const base = Math.min(Math.max(hero.clientWidth * 0.045, 26), 58);
      const body = addFace(p.x, p.y, base * (0.75 + Math.random() * 0.55), false);
      Body.setVelocity(body, { x: (Math.random() - 0.5) * 6, y: -2 - Math.random() * 3 });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.2);
    };
    hero.addEventListener("click", click);
    return () => hero.removeEventListener("click", click);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [physicsKey, heroRef, addFace]);

  // Words change (honest headlines) or the window resizes: re-measure.
  useEffect(() => {
    const resync = () => {
      if (!world.current) return;
      requestAnimationFrame(() => {
        buildWalls();
        syncStatics();
      });
    };
    window.addEventListener("gag:headline", resync);
    window.addEventListener("resize", resync);
    return () => {
      window.removeEventListener("gag:headline", resync);
      window.removeEventListener("resize", resync);
    };
  }, [buildWalls, syncStatics]);

  return (
    <div className="gag-layer" aria-hidden="true">
      {faces.map((f) => (
        <div
          key={f.id}
          className={`gag-face${f.main ? " gag-face-main" : ""}`}
          style={{ width: f.r * 2, height: f.r * 2, transform: `translate(${f.x - f.r}px, ${f.y - f.r}px)` }}
          ref={(el) => {
            if (el) faceEls.current.set(f.id, el);
            else faceEls.current.delete(f.id);
          }}
          onPointerDown={(e) => {
            const body = world.current?.faces.get(f.id)?.body;
            if (!body || e.button > 0) return;
            e.preventDefault();
            startDrag(body, e.clientX, e.clientY);
          }}
        >
          <img src={src} alt="" draggable="false" />
          {opts.current.eyes && <FollowEyes />}
        </div>
      ))}
      <div className="gag-bubble" ref={bubbleRef} />
    </div>
  );
};

export default HeroPhysics;
