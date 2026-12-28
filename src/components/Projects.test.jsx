import React from "react";
import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import Projects, { FAVORITES } from "./Projects";
import Welcome from "./Welcome";

const GRID = [
  "N-Queens",
  "Sorting Visualizer",
  "Game Pass Companion",
  "Sunday HQ",
  "Secret Santa Coordinator",
  "FlossForge",
  "Cruise Guide",
  "Halfway Home",
  "Human Story",
  "Travel Hub",
  "NFL Season Tracker",
];

const cardOf = (title) => screen.getByRole("heading", { level: 3, name: title }).closest(".card");

test.each([
  ["N-Queens", "nqueens"],
  ["Sorting Visualizer", "sorting"],
  ["Deep Roots", "time-tree-v1/"],
  ["Gospels Explorer", "gospels-explorer-v1/"],
  ["NFL Hub", "nfl-hub/"],
  ["Finance Hub", "finance-hub/"],
  ["Genome Hub", "genome-hub/"],
  ["Game Pass Companion", "game-pass-companion-v1/"],
  ["Sunday HQ", "https://fantasy-dashboard-v1.daniel-beachy.workers.dev/"],
  ["Secret Santa Coordinator", "https://secret-santa-coordinator-v1.daniel-beachy.workers.dev/"],
  ["FlossForge", "flossforge-v2/"],
  ["Cruise Guide", "cruise-guide-v1/"],
  ["Halfway Home", "https://halfway-home-demo.daniel-beachy.workers.dev/"],
  ["Human Story", "time-tree-v1/#/human"],
  ["Travel Hub", "travel-hub/"],
  ["NFL Season Tracker", "nfl-season-tracker-v3/"],
])("%s opens %s in a new tab", (title, url) => {
  render(<Projects />);
  const link = within(cardOf(title)).getByRole("link", { name: `Open ${title}` });
  expect(link).toHaveAttribute("href", url);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

test("the favorites come first, then everything else in the chosen order", () => {
  const { container } = render(<Projects />);
  const titles = (selector) =>
    Array.from(container.querySelectorAll(`${selector} h3`)).map((h) => h.textContent);
  expect(FAVORITES).toEqual(["Deep Roots", "Gospels Explorer", "NFL Hub", "Finance Hub", "Genome Hub"]);
  expect(titles(".projects-favorites")).toEqual(FAVORITES);
  expect(titles(".projects-grid")).toEqual(GRID);
  expect(screen.getAllByRole("link")).toHaveLength(16);
});

test("every card has a picture, a sentence and says how it was built", () => {
  const { container } = render(<Projects />);
  container.querySelectorAll(".card").forEach((card) => {
    // The small WebP copy (scripts/thumbs.py), only fetched when it scrolls near.
    expect(card.querySelector("img").getAttribute("src")).toMatch(/-image\.webp$/);
    expect(card.querySelector("img")).toHaveAttribute("loading", "lazy");
    expect(card.querySelector("p").textContent).toMatch(/^[A-Z].{30,90}\.$/);
    expect(card.querySelector(".project-built").textContent).toMatch(/^Built/);
  });
  within(cardOf("Deep Roots")).getByText("Claude Opus 5.5");
  within(cardOf("NFL Hub")).getByText("Claude Opus 5.6");
  within(cardOf("N-Queens")).getByText("Hand-coded · 2024");
});

test("the hero keeps the portrait and name, without a resume button", () => {
  render(<Welcome />);
  screen.getByAltText("Daniel Beachy");
  screen.getByText("Hi, I’m Daniel.");
  screen.getByRole("button", { name: /See my projects/ });
  expect(screen.queryByText(/resume/i)).toBeNull();
});
