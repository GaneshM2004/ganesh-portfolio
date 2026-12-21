"use client";

import { useEffect } from "react";

export function Entrance() {
  useEffect(() => {
    const html = document.documentElement;
    function skip() {
      delete html.dataset.intro;
    }
    const system = window.matchMedia("(prefers-reduced-motion: reduce)");
    function followSystem() {
      if (!html.hasAttribute("data-follow-system")) return;
      skip();
      html.dataset.motion = system.matches ? "off" : "on";
    }
    system.addEventListener("change", followSystem);
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("wheel", skip, {passive:true});
    window.addEventListener("touchmove", skip, {passive:true});

    // Apply reveal styles only after an observer is running. Content stays visible without JS.
    const elements = document.querySelectorAll(
      ".section-heading, .timeline, .project, .calendar, .archive-bar, .archive-list, .matrix, .qualifications, footer"
    );
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        // Re-arm sections below the viewport so scrolling down again replays them.
        if (isIntersecting) target.classList.add("revealed");
        else if (target.getBoundingClientRect().top >= window.innerHeight * .95) {
          target.classList.remove("revealed");
        }
      }
    }, {rootMargin:"0px 0px -5% 0px"});
    elements.forEach(element => {
      element.classList.add("reveal");
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      system.removeEventListener("change", followSystem);
    };
  }, []);

  return (
    <div className="opening" aria-hidden="true">
      <div className="opening-mark">
        <svg viewBox="-12 -10 60 60" width="138" height="138" fill="none">
          <path stroke="var(--trace)" strokeWidth=".45" d="M-11 0h58M-11 40h58M0 -9v58M36 -9v58M18 -10v60M-10 20h56" strokeDasharray="2 2"/>
          <path stroke="var(--amber)" strokeWidth="1" pathLength="1" className="mark-outline"
            d="M18 0 34 9.2l-6.5 3.8L18 7.4 7.3 13.6v12.8L18 32.5l10.8-6.2v-4.7L18 27.7v-7.5l17.4-10v20L18 40 .6 30V10z" />
        </svg>
        <span>Ganesh Mulgund</span>
      </div>
    </div>
  );
}
