import React, { Suspense, lazy, useRef } from "react";
import profile from "../img/profile-dark-bg.webp";
import { useGag, useSecretTaps } from "../gag/GagContext";
import Headline from "../gag/Headline";
import FollowEyes from "../gag/FollowEyes";
import RunawayButton from "../gag/RunawayButton";

// The physics toy pulls in Matter.js, so it only loads when gag mode is on.
const HeroPhysics = lazy(() => import("../gag/HeroPhysics"));

const Welcome = () => {
  const gag = useGag();
  const secretTap = useSecretTaps();
  const heroRef = useRef(null);
  const portraitRef = useRef(null);
  const physics = gag.on("throwFace") || gag.on("clones") || gag.on("knockWords");

  return (
    <section id="top" className="hero-section" ref={heroRef}>
      <div className="hero-glow hero-glow-one" aria-hidden="true"></div>
      <div className="hero-glow hero-glow-two" aria-hidden="true"></div>
      <div className="hero-content">
        <div className="portrait-frame" ref={portraitRef}>
          <img src={profile} alt="Daniel Beachy" draggable={gag.on("throwFace") ? "false" : undefined} />
          {gag.on("eyes") && <FollowEyes />}
        </div>
        <p className="hero-kicker" onClick={secretTap}>
          Hi, I’m Daniel.
        </p>
        <Headline />
        <p className="hero-copy">
          This is where I keep a few projects I’ve built for fun.
        </p>
        {gag.on("counter") && gag.throws > 0 && (
          <p className="gag-counter">
            Daniel has been thrown {gag.throws.toLocaleString()} {gag.throws === 1 ? "time" : "times"}.
          </p>
        )}
        <div className="hero-actions">
          <button
            type="button"
            className="hero-button hero-button-primary"
            onClick={() =>
              document
                .getElementById("projectsList")
                .scrollIntoView({ behavior: "smooth" })
            }
          >
            See my projects <span aria-hidden="true">↓</span>
          </button>
          <a
            className="hero-button hero-button-secondary"
            href="https://github.com/daniel-beachy/daniel-beachy.github.io/blob/main/resume.png?raw=true"
            target="_blank"
            rel="noopener noreferrer"
          >
            Resume <span aria-hidden="true">↗</span>
          </a>
          {gag.on("runaway") && <RunawayButton />}
        </div>
      </div>
      {physics && (
        <Suspense fallback={null}>
          <HeroPhysics heroRef={heroRef} portraitRef={portraitRef} src={profile} />
        </Suspense>
      )}
    </section>
  );
};

export default Welcome;
