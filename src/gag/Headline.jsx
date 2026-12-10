import React, { useEffect, useState } from "react";
import { useGag } from "./GagContext";

export const ORIGINAL = "I like making things for the web.";
const HONEST = [
  ORIGINAL,
  "I like asking AI to make things for the web.",
  "I mostly click “Allow”.",
  "Claude did most of this, honestly.",
  "I am the human in the loop.",
  "I review the pull requests. Sometimes.",
  "Ship it now, fix it later.",
];

// The hero headline. Outside gag mode it is plain text. In gag mode each word
// is its own span so the physics toy can knock them off the line.
const Headline = () => {
  const gag = useGag();
  const rotating = gag.on("headlines") && !gag.wordsKnocked;
  const split = gag.on("headlines") || gag.on("knockWords");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!rotating) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % HONEST.length), 3400);
    return () => clearInterval(id);
  }, [rotating]);

  useEffect(() => {
    if (!gag.on("headlines")) setIndex(0);
  }, [gag]);

  // Let the physics toy re-measure the words after they change.
  useEffect(() => {
    window.dispatchEvent(new Event("gag:headline"));
  }, [index, split]);

  const text = gag.on("headlines") ? HONEST[index] : ORIGINAL;
  if (!split) return <h1>{text}</h1>;

  return (
    <h1 key={text} className="gag-headline" aria-label={text}>
      {text.split(" ").map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span className="hero-word" aria-hidden="true">
            {word}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
};

export default Headline;
