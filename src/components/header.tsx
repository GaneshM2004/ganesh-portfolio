"use client";

import { Download, Mail, Menu, Moon, Play, Sun, X } from "lucide-react";
import { motion, useScroll } from "motion/react";
import { useState } from "react";
import { email, github, linkedin } from "@/lib/profile";
import { Github, LinkedIn } from "./common";

const navigation = [
  ["Experience", "#experience"], ["Case studies", "#projects"], ["GitHub lab", "#archive"],
  ["Skills & credentials", "#skills"], ["Contact", "#contact"]
];

function switchTheme() {
  const html = document.documentElement;
  const theme = html.dataset.theme === "paper" ? "blueprint" : "paper";
  // Apply the palette in one paint so text never fades through its background.
  html.dataset.switchingTheme = "";
  html.dataset.theme = theme;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    delete html.dataset.switchingTheme;
  }));
  try { localStorage.setItem("theme", theme); } catch { /* Storage can be disabled. */ }
}

function toggleMotion() {
  const root = document.documentElement;
  const next = root.dataset.motion === "on" ? "off" : "on";
  delete root.dataset.followSystem;
  if (next === "on") root.dataset.intro = "play";
  else delete root.dataset.intro;
  root.dataset.motion = next;
  try { localStorage.setItem("portfolio-motion", next); } catch { /* In-memory preference still works. */ }
}

function SocialLinks() {
  return <div className="social flex items-center">
    <a href={github} aria-label="GitHub" title="GitHub"><Github /></a>
    <a href={linkedin} aria-label="LinkedIn" title="LinkedIn"><LinkedIn /></a>
    <a href={`mailto:${email}`} aria-label="Email" title="Email"><Mail size={21} /></a>
  </div>;
}

export function Header({ hasResume }: { hasResume: boolean }) {
  const { scrollYProgress } = useScroll();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <div className="bar wrap flex items-center">
        <a className="wordmark flex items-center" href="#top" onClick={() => setOpen(false)}>
          <svg aria-hidden="true" width="32" height="36" viewBox="0 0 36 40">
            <path fill="var(--amber)" d="M18 0 34 9.2l-6.5 3.8L18 7.4 7.3 13.6v12.8L18 32.5l10.8-6.2v-4.7L18 27.7v-7.5l17.4-10v20L18 40 .6 30V10z"/>
          </svg>
          Ganesh Mulgund
        </a>
        <div className="availability flex items-center"><i className="status-dot" />Available for SDE Roles <span>•</span> Gadag, Karnataka</div>
        <div className="ml-auto flex items-center controls">
          <SocialLinks />
          <button type="button" className="motion-switch" onClick={toggleMotion}>
            <span className="motion-enabled" title="Turn off animations">
              <span className="equalizer" aria-hidden><i/><i/><i/></span>
              <span className="motion-label">Motion on</span><span className="sr-only"> — turn off animations</span>
            </span>
            <span className="motion-disabled" title="Play animations">
              <Play size={15} /><span className="motion-label">Play motion</span>
            </span>
          </button>
          <button onClick={switchTheme} className="theme icon-btn" type="button">
            <Sun className="sun" size={21} /><span className="sr-only sun">Switch to Paper Schematic</span>
            <Moon className="moon" size={20} /><span className="sr-only moon">Switch to Blueprint Dark</span>
            <span className="theme-hint" aria-hidden><span className="sun">Paper Schematic</span><span className="moon">Blueprint Dark</span></span>
          </button>
          {hasResume && <a href="/Ganesh_Resume.pdf" download="Ganesh_Resume_2027.pdf" className="btn resume" aria-label="Download resume"><span>Resume</span> <Download size={16} /></a>}
          <button className="menu-toggle icon-btn" onClick={() => setOpen(!open)} aria-label="Navigation menu" aria-expanded={open} aria-controls="mobile-nav">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" hidden={!open} onClick={() => setOpen(false)}>
        {navigation.map(([title, link]) => <a key={link} href={link}>{title}</a>)}
        <SocialLinks />
      </nav>
      <motion.div className="progress absolute bottom-0 left-0 w-full origin-left" style={{scaleX: scrollYProgress}} />
    </header>
  );
}
