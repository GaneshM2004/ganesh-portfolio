"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion, MotionConfig, useMotionValue, useSpring } from "motion/react";
import { Telemetry } from "./telemetry";

function Instrument() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 145, damping: 21 });
  const rotateY = useSpring(y, { stiffness: 145, damping: 21 });
  return (
    <div className="instrument-frame" onPointerMove={event => {
      if (event.pointerType !== "mouse" || document.documentElement.dataset.motion !== "on") return;
      const bounds = event.currentTarget.getBoundingClientRect();
      x.set((.5 - (event.clientY - bounds.top) / bounds.height) * 8);
      y.set(((event.clientX - bounds.left) / bounds.width - .5) * 10);
    }} onPointerLeave={() => {x.set(0); y.set(0);}}>
      <motion.div style={{ rotateX, rotateY }}>
        <Telemetry />
      </motion.div>
    </div>
  );
}

export function Hero() {
  return (
    <MotionConfig transition={{type:"spring",stiffness:260,damping:17}}>
      <section className="hero" aria-label="Introduction">
        <div className="wrap hero-layout grid items-center">
          <div className="intro">
            <div className="mobile-status"><i className="status-dot" />Available for SDE Roles • Gadag, Karnataka</div>
            <p className="eyebrow flex items-center">Ganesh Vijaykumar Mulgund</p>
            <h1>
              {["Backend &", "GenAI Systems", "Engineer"].map((line, i) => (
                <span className="line" key={line}>
                  <span className="block">{line}{i === 2 ? <span className="accent">.</span> : " "}</span>
                </span>
              ))}
            </h1>
            <p className="summary">I build REST APIs with Core Java and Spring Boot, and connect LLMs to real-world data through RAG workflows.</p>
            <div className="actions flex items-center">
              <motion.a className="btn primary" href="#projects" whileHover={{y:-5}} whileTap={{scale:0.95}}>View projects <ArrowDown size={18} /></motion.a>
              <motion.a className="btn" href="#contact" whileHover={{y:-5}} whileTap={{scale:0.95}}>Get in touch <ArrowUpRight size={18} /></motion.a>
            </div>
          </div>
          <Instrument />
          <a className="scroll-cue micro" href="#experience"><span />Scroll to explore</a>
        </div>
      </section>
    </MotionConfig>
  );
}
