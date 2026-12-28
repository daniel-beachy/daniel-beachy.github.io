import React from "react";
import ProjectCard from "./ProjectCard";
import nqueens from "../img/nqueens-image.webp";
import sorting from "../img/sorting-image.webp";
import nflTracker from "../img/nfl-tracker-image.webp";
import flossforge from "../img/flossforge-image.webp";
import sundayHq from "../img/sunday-hq-image.webp";
import secretSanta from "../img/secret-santa-coordinator-image.webp";
import deepRoots from "../img/deep-roots-image.webp";
import genomeHub from "../img/genome-hub-image.webp";
import gamePassCompanion from "../img/game-pass-companion-image.webp";
import gospelsExplorer from "../img/gospels-explorer-image.webp";
import cruiseGuide from "../img/cruise-guide-image.webp";
import halfwayHome from "../img/halfway-home-image.webp";
import humanStory from "../img/human-story-image.webp";
import nflHub from "../img/nfl-hub-image.webp";
import financeHub from "../img/finance-hub-image.webp";
import travelHub from "../img/travel-hub-image.webp";

// The big cards at the top, in this order. Change this line to change the favorites; every other
// project goes in the grid below, in the order of the list further down.
export const FAVORITES = ["Deep Roots", "Gospels Explorer", "NFL Hub", "Finance Hub", "Genome Hub"];

// Within the grid the order is deliberate (Daniel's call), not chronological: the two hand-coded
// originals first, then the AI-built projects from most to least favorite. Ask where a new card goes.
// builtWith is shown on the card so it's clear what was hand-coded and what an AI model wrote.
const projects = [
  {
    imgUrl: nqueens,
    title: "N-Queens",
    buttonUrl: "nqueens",
    description: "Pick a board size and watch it place queens that can't attack each other.",
    builtWith: { kind: "hand", label: "Hand-coded · 2024" },
  },
  {
    imgUrl: sorting,
    title: "Sorting Visualizer",
    buttonUrl: "sorting",
    description: "Pick an algorithm and watch the bars sort. More fun than it sounds.",
    builtWith: { kind: "hand", label: "Hand-coded · 2024" },
  },
  {
    imgUrl: deepRoots,
    title: "Deep Roots",
    buttonUrl: "time-tree-v1/",
    description: "Pick any two living things and find out how long ago they were family.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: gospelsExplorer,
    title: "Gospels Explorer",
    buttonUrl: "gospels-explorer-v1/",
    description: "Read the four Gospels side by side in Greek and see how they fit together.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: nflHub,
    title: "NFL Hub",
    buttonUrl: "nfl-hub/",
    description: "Watch every team's Super Bowl odds rise and fall, and follow games live.",
    builtWith: { kind: "ai", label: "Claude Opus 5.6" },
  },
  {
    imgUrl: financeHub,
    title: "Finance Hub",
    buttonUrl: "finance-hub/",
    description: "Poke around a made-up household's money and see when they could retire.",
    builtWith: { kind: "ai", label: "Claude Opus 5.6" },
  },
  {
    imgUrl: genomeHub,
    title: "Genome Hub",
    buttonUrl: "genome-hub/",
    description: "Explore a real human genome, with how sure we are about every finding.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: gamePassCompanion,
    title: "Game Pass Companion",
    buttonUrl: "game-pass-companion-v1/",
    description: "Find a Game Pass game to play together, and what to finish before it leaves.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: sundayHq,
    title: "Sunday HQ",
    buttonUrl: "https://fantasy-dashboard-v1.daniel-beachy.workers.dev/",
    description: "Follow all your fantasy football teams on one screen on Sundays.",
    builtWith: { kind: "ai", label: "GPT-6 Astra" },
  },
  {
    imgUrl: secretSanta,
    title: "Secret Santa Coordinator",
    buttonUrl: "https://secret-santa-coordinator-v1.daniel-beachy.workers.dev/",
    description: "Set up a Secret Santa without anyone accidentally seeing the whole list.",
    builtWith: { kind: "ai", label: "GPT-5.6 Sol" },
  },
  {
    imgUrl: flossforge,
    title: "FlossForge",
    buttonUrl: "flossforge-v2/",
    description: "Describe a friendship bracelet and get instructions for making it.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: cruiseGuide,
    title: "Cruise Guide",
    buttonUrl: "cruise-guide-v1/",
    description: "Look up ports, whales and stars on the Mexican Riviera, even offline.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: halfwayHome,
    title: "Halfway Home",
    buttonUrl: "https://halfway-home-demo.daniel-beachy.workers.dev/",
    description: "Find rentals where two commutes both work, ranked by real monthly cost.",
    builtWith: { kind: "ai", label: "Claude Opus 5.5" },
  },
  {
    imgUrl: humanStory,
    title: "Human Story",
    buttonUrl: "time-tree-v1/#/human",
    description: "Scroll through 300,000 years of people on a map that moves with you.",
    builtWith: { kind: "ai", label: "Claude Opus 5.6" },
  },
  {
    imgUrl: travelHub,
    title: "Travel Hub",
    buttonUrl: "travel-hub/",
    description: "See how a made-up trip gets priced, compared and planned.",
    builtWith: { kind: "ai", label: "Claude Opus 5.6" },
  },
  {
    imgUrl: nflTracker,
    title: "NFL Season Tracker",
    buttonUrl: "nfl-season-tracker-v3/",
    description: "Rewind the season week by week and see who was favored.",
    builtWith: { kind: "ai", label: "GPT-6 Astra" },
  },
];

const favorites = FAVORITES.map((title) => projects.find((p) => p.title === title)).filter(Boolean);
const others = projects.filter((p) => !FAVORITES.includes(p.title));

const Projects = () => (
  <section id="projectsList" className="projects-section">
    <div className="projects-container">
      <header className="projects-heading">
        <h2>Try one of these</h2>
      </header>
      <div className="projects-favorites">
        {favorites.map((project) => (
          <ProjectCard key={project.title} {...project} />
        ))}
      </div>
      <h2 className="projects-subheading">Everything else</h2>
      <div className="projects-grid">
        {others.map((project) => (
          <ProjectCard key={project.title} {...project} />
        ))}
      </div>
    </div>
  </section>
);

export default Projects;
