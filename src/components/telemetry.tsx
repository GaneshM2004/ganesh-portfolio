"use client";

import { Activity, Pause, Play, X } from "lucide-react";
import { useState } from "react";
import { SystemDrawing, labels } from "./system-drawing";

const metrics = [
  {
    label: "API operations", value: "79", source: "MediCore HMS",
    detail: "MediCore uses JWT authentication across 79 REST API operations. Employee, payroll and vendor management require administrator access.",
  },
  {
    label: "Indexed chunks", value: "232", source: "DPDP Act",
    detail: "The CampusPe retrieval index contains 232 chunks from 39 pages of the DPDP Act 2023 and Rules 2025, with page-level citations.",
  },
  {
    label: "SQL queries", value: "12 → 4", source: "10-visit test",
    detail: "In MediCore’s 10-visit patient profile benchmark, JPA DTO projections reduced SQL queries from 12 to 4 and the JSON payload by 68.8%.",
  },
];

export function Telemetry() {
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? selected;
  function controls(i: number) {
    return {
      "aria-pressed": selected === i,
      onMouseEnter: () => setHover(i),
      onMouseLeave: () => setHover(null),
      onClick: () => setSelected(i === selected ? null : i),
    };
  }

  return (
    <div className={`telemetry relative ${paused ? "paused" : ""}`} onKeyDown={e => { if (e.key === "Escape") setSelected(null); }}>
      <div className="instrument flex items-center">
        <Activity size={18} className="accent" />
        <h2>Project metrics</h2>
        <button className="playback ml-auto flex items-center" onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play system animation" : "Pause system animation"}>
          <i className="status-dot" />{paused ? "Play" : "Pause"}
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <div className="diagram relative">
        <SystemDrawing active={active} />
        {labels.map(({ x, y, title }, i) => <button key={title} className="hotspot"
          aria-label={`Inspect ${title.toLowerCase()}`} {...controls(i)}
          style={{left: x / 540 * 100 + "%", top: y / 320 * 100 + "%"}} />)}
        {selected !== null && <div key={selected} className="detail flex items-center gap-3" role="status">
          <span>{metrics[selected].detail}</span>
          <button aria-label="Close metric details" onClick={() => setSelected(null)}><X size={18}/></button>
        </div>}
      </div>
      <div className="metrics grid grid-cols-3">
        {metrics.map((metric, i) => (
          <button key={metric.label} {...controls(i)} data-active={active === i}
            aria-label={`${metric.source}, ${metric.value.replace("→", "to")} ${metric.label}`}>
            <span className="metric-source">{metric.source}</span>
            <span className="reading" aria-hidden>
              {Array.from(metric.value).map((char, j) => <span key={j} style={{animationDelay: `calc(var(--start) + ${.65 + i * .16 + j * .045}s)`}}>{char}</span>)}
            </span>
            <span className="metric-label">{metric.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
