import type { ReactNode } from "react";

export function Github({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 22v-3.7C5 19.6 5 16 3 15.5M15 22v-3.8c0-1.1-.4-1.8-1-2.3 3.3-.4 6.8-1.5 6.8-7.1 0-1.5-.5-2.6-1.4-3.6.2-.5.6-1.8-.2-3.6 0 0-1.2-.4-3.9 1.4a14 14 0 0 0-6.6 0C6 1.2 4.8 1.6 4.8 1.6 4 3.4 4.4 4.7 4.6 5.2a5.2 5.2 0 0 0-1.4 3.6c0 5.6 3.5 6.7 6.8 7.1-.6.5-1 1.2-1 2.4"/>
  </svg>;
}

export function LinkedIn() {
  return <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinejoin="round">
    <circle cx="4.3" cy="4.3" r="2.1"/><path d="M2.4 9h3.8v12H2.4zM10 9h3.7v1.7A4.3 4.3 0 0 1 17.6 8.7c3.2 0 4.1 2.2 4.1 5.4V21h-3.9v-6.1c0-1.5-.3-2.8-1.9-2.8-1.8 0-2.1 1.4-2.1 2.9v6H10z"/>
  </svg>;
}

export function Section({ id, number, title, children }: {
  id: string; number: string; title: string; children: ReactNode;
}) {
  return (
    <section className="section wrap" id={id} aria-labelledby={id + "-heading"}>
      <div className="section-heading flex items-center">
        <span className="serial font-mono">/ {number}</span>
        <h2 id={id + "-heading"}>{title}</h2>
        <div className="rule flex-1" />
        <div className="hatch" />
      </div>
      {children}
    </section>
  );
}

export function Tags({ items }: { items: string[] }) {
  return <ul className="flex flex-wrap gap-2">{items.map(item => <li className="tag" key={item}>{item}</li>)}</ul>;
}
