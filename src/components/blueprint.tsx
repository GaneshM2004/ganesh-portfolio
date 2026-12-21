"use client";

import { useEffect, useRef } from "react";

// Each path and its moving dash share the same geometry. Coordinates run from the outer edge inward.
const left = [
  "M-5 202H28L64 166V144L92 116H268",
  "M-5 218H30L76 172V151L99 128H181",
  "M-5 234H32L64 202V322L36 350V438",
  "M-5 582H18L54 546V409L78 385",
  "M-5 713H23L60 750V803L99 842H244",
  "M-5 729H21L48 756V809L93 854H138",
  "M-5 976H16L64 928V863L36 835V822",
  "M-5 1006H22L78 950V912L103 887H195",
];

const right = [
  "M-5 93H38L85 140H166L190 116H254",
  "M-5 108H36L80 152H126",
  "M-5 335H18L62 291V190L100 152",
  "M-5 352H20L74 298V251",
  "M-5 498H18L44 524V643L68 667V730L138 800H235",
  "M-5 514H16L32 530V649L56 673V736L132 812H184",
  "M-5 870H20L58 832V793L36 771V716",
  "M-5 1002H48L98 952H218",
];

function Circuit({side, paths}: {side:"left" | "right"; paths:string[]}) {
  return (
    <svg className={`edge-circuit edge-${side}`} viewBox="0 0 288 1080" preserveAspectRatio="none" fill="none">
      <g className="tracks">
        {paths.map(path => <path key={path} d={path} />)}
      </g>
      <g className="terminals">
        {paths.map(path => <path key={path} d={path} markerEnd="url(#terminal)" />)}
      </g>
      {[0, 2, 4, 7].map((index, i) => (
        <path key={index} d={paths[index]} pathLength="1000" className="board-signal"
          style={{animationDelay: -(i * 3 + (side === "right" ? 1.5 : 0)) + "s"}} />
      ))}
    </svg>
  );
}

export function Blueprint() {
  const highlight = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const light = highlight.current;
    if (!light) return;
    let frame = 0;
    let x = 0, y = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || document.documentElement.dataset.motion !== "on") return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        light.style.setProperty("--pointer-x", x + "px");
        light.style.setProperty("--pointer-y", y + "px");
        light.classList.add("tracking");
      });
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      light.classList.remove("tracking");
    };
    window.addEventListener("pointermove", move, {passive:true});
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    <div className="blueprint" aria-hidden="true">
      <div className="blueprint-grid" />
      <div className="grid-focus" ref={highlight}><div className="grid-nodes" /></div>
      <svg width="0" height="0">
        <defs>
          <marker id="terminal" markerWidth="10" markerHeight="10" refX="5" refY="5">
            <circle cx="5" cy="5" r="3" fill="var(--bg)" stroke="var(--text)" />
          </marker>
        </defs>
      </svg>
      <Circuit side="left" paths={left} />
      <Circuit side="right" paths={right} />
    </div>
  );
}
