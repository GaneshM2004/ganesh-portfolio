"use client";

import { ArrowUp, Check, Copy, Mail, Phone, Terminal } from "lucide-react";
import { useState } from "react";
import { email, github, linkedin } from "@/lib/profile";
import { Github, LinkedIn } from "./common";

export function Contact({ phone }: { phone: string }) {
  const [state, setState] = useState<"idle"|"copied"|"manual">("idle");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
      window.setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("manual");
    }
  }

  return (
    <footer id="contact">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2>Get in touch<span className="accent">.</span></h2>
          <button className="copy flex items-center gap-3" onClick={copyEmail} aria-label="Copy email address">
            <Terminal size={20} className="accent" />
            {email}
            {state === "copied" ? <Check size={18}/> : <Copy size={18}/>}
          </button>
        </div>
        <div role="status" className="copy-status">
          {state === "copied" && "Email copied"}
          {state === "manual" && <span>Copy manually: <input readOnly value={email} onFocus={e => e.target.select()}/></span>}
        </div>
        <div className="contact-links flex flex-wrap items-center">
          <a href={"mailto:" + email}><Mail size={17} />Email</a>
          {phone && <a href={"tel:" + phone.replace(/\s/g, "")}><Phone size={16}/>{phone}</a>}
          <a href={linkedin}><LinkedIn />LinkedIn</a>
          <a href={github}><Github size={17}/>GitHub</a>
          <a className="ml-auto" href="#top">Back to top <ArrowUp size={16}/></a>
        </div>
      </div>
    </footer>
  );
}
