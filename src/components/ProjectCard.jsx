import React from "react";

// The link stretches over the whole card (see .project-link::after), so a tap anywhere opens it.
const ProjectCard = ({ imgUrl, title, buttonUrl, description, builtWith }) => {
  return (
    <article className="card project-card">
      <div className="project-media">
        <img
          src={imgUrl}
          alt={`${title} project preview`}
          width="1200"
          height="750"
          loading="lazy"
          decoding="async"
        />
        {builtWith && (
          <span
            className={`project-built project-built--${builtWith.kind}`}
            title={builtWith.kind === "hand" ? "Written by hand, no AI" : `Built with AI: ${builtWith.label}`}
          >
            <span className="project-built-dot" aria-hidden="true" />
            <span className="visually-hidden">{builtWith.kind === "hand" ? "Built: " : "Built with AI: "}</span>
            {builtWith.label}
          </span>
        )}
      </div>
      <div className="project-content">
        <div className="project-copy">
          <div className="project-title-row">
            <h3>{title}</h3>
            <a
              className="project-link"
              href={buttonUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${title}`}
            >
              Open <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p>{description}</p>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
