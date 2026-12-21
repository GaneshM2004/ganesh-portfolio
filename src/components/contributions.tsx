"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import snapshot from "@/lib/calendar-snapshot.json";
import { type Calendar, dayMs } from "@/lib/contributions";
import { github } from "@/lib/profile";
import { Github } from "./common";

const dateFormat = new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short", year:"numeric", timeZone:"UTC"});
const monthFormat = new Intl.DateTimeFormat("en-GB", {month:"short", timeZone:"UTC"});
const arrows: Record<string, number> = {ArrowUp:-1, ArrowDown:1, ArrowLeft:-7, ArrowRight:7};

function makeDays(calendar: Calendar) {
  const start = Date.parse(calendar.from);
  const length = (Date.parse(calendar.to) - start) / dayMs + 1;
  return Array.from({length}, (_, i) => {
    const date = new Date(start + i * dayMs);
    const key = date.toISOString().slice(0,10);
    const {count, level} = calendar.activity[key] ?? {count:0, level:0};
    return {
      key, count, level,
      label: `${count} contribution${count === 1 ? "" : "s"} on ${dateFormat.format(date)}`,
      month: date.getUTCDate() <= 7 && i % 7 === 0 ? monthFormat.format(date) : null,
    };
  });
}

function YearGrid({calendar}: {calendar: Calendar}) {
  const days = useMemo(() => makeDays(calendar), [calendar]);
  const [index, setIndex] = useState(days.length - 1);
  const [hover, setHover] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const weeks = Math.ceil(days.length / 7);

  useEffect(() => {
    const view = scroller.current;
    if (!view) return;
    const resize = new ResizeObserver(() => {
      const selected = view.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!selected) return;
      const delta = selected.getBoundingClientRect().left - view.getBoundingClientRect().left;
      view.scrollBy({left: delta - view.clientWidth / 2, behavior:"instant"});
    });
    resize.observe(view);
    return () => resize.disconnect();
  }, []);

  function move(direction: number) {
    const view = scroller.current;
    if (view) view.scrollBy({left: direction * view.clientWidth * .85});
  }

  return (
    <>
      <div className="heatmap flex">
        <div className="weekdays" aria-hidden><span>Mon</span><span>Wed</span><span>Fri</span></div>
        <div ref={scroller} className="calendar-scroll">
          <div className="year-grid" style={{gridTemplateColumns:`repeat(${weeks},minmax(0,1fr))`}}
            role="group" aria-label="Daily contributions. Use arrow keys to change the date."
            onMouseLeave={() => setHover(null)}>
            {days.map((day, i) => {
              const week = Math.floor(i/7);
              return (
                <button key={day.key} type="button" data-level={day.level} className="day" tabIndex={index === i ? 0 : -1}
                  aria-label={day.label} aria-pressed={index === i}
                  style={{animationDelay: week * 15 + "ms"}}
                  onMouseEnter={() => setHover(i)} onClick={() => setIndex(i)}
                  onFocus={() => {setIndex(i); setHover(null);}}
                  onKeyDown={e => {
                    if (!(e.key in arrows)) return;
                    e.preventDefault();
                    const next = e.currentTarget.parentElement?.children[i + arrows[e.key]];
                    if (next instanceof HTMLButtonElement) next.focus();
                  }}>
                  {day.month && week < weeks - 1 && <span aria-hidden>{day.month}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="calendar-caption flex flex-wrap items-center justify-between gap-4">
        <p aria-live="polite">{days[hover ?? index].label}</p>
        <div className="calendar-nav flex gap-2">
          <button aria-label="Earlier weeks" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
          <button aria-label="Later weeks" onClick={() => move(1)}><ChevronRight size={18} /></button>
        </div>
        <div className="legend flex items-center gap-1.5">Less
          {[0,1,2,3,4].map(level => <i data-level={level} key={level} />)}More
        </div>
      </div>
    </>
  );
}

export function Contributions() {
  const [data, setData] = useState<{calendar: Calendar; saved: boolean}>({calendar:snapshot,saved:true});
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/contributions", {signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(result => { if (result?.calendar) setData(result); })
      .catch(() => { /* The dated snapshot remains visible offline. */ });
    return () => controller.abort();
  }, []);
  const { calendar, saved } = data;
  const total = Object.values(calendar.activity).reduce((sum, day) => sum + day.count, 0);
  return (
    <article className="calendar" aria-label="GitHub contributions">
      <div className="calendar-title flex flex-wrap justify-between gap-5 items-center">
        <div>
          <h3><span className="accent">{total}</span> contributions {saved ? "in one year" : "in the last year"}</h3>
          <p>{saved && "Saved · "}{dateFormat.format(Date.parse(calendar.from))} – {dateFormat.format(Date.parse(calendar.to))}</p>
        </div>
        <a className="inline-flex items-center gap-2" href={github}>
          <Github size={18} />@GaneshM2004 <ArrowUpRight size={16}/>
        </a>
      </div>
      <YearGrid key={calendar.from + calendar.to} calendar={calendar} />
    </article>
  );
}
