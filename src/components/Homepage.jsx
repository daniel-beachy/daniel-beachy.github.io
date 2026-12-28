import React, { Suspense, lazy } from "react";
import Header from "./Header";
import Welcome from "./Welcome";
import Projects from "./Projects";
import profile from "../img/profile-dark-bg-1140.webp";
import { GagProvider, useGag } from "../gag/GagContext";
import GagPanel from "../gag/GagPanel";
import GagSwitch from "../gag/GagSwitch";
import "../gag/gag.scss";

const BallPit = lazy(() => import("../gag/BallPit"));

const GagExtras = () => {
  const gag = useGag();
  return (
    <>
      <GagPanel />
      {gag.on("ballPit") && gag.ballPitOpen && (
        <Suspense fallback={null}>
          <BallPit src={profile} />
        </Suspense>
      )}
    </>
  );
};

const Homepage = () => {
  return (
    <GagProvider>
      <div className="site-shell">
        <Header />
        <main>
          <Welcome />
          <Projects />
        </main>
        <GagSwitch />
        <GagExtras />
      </div>
    </GagProvider>
  );
};

export default Homepage;
