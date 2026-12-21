// Faces are drawn on a square plane, then projected onto the two isometric axes.
const range = (length: number) => Array.from({length}, (_, i) => i);
const plane = "matrix(1 .485 -1 .485 0 0)";

function Slab({ radius: r, depth, surface, edge }: {
  radius: number; depth: number; surface: string; edge: string;
}) {
  const y = r * .485;
  const face = `M${-r} 0 L0 ${y} ${r} 0 0 ${-y}Z`;
  return <g stroke={edge} strokeWidth=".95" strokeLinejoin="round">
    <path fill="var(--side)" d={`M${-r} 0v${depth}L0 ${y+depth} V${y}Z`} />
    <path fill="var(--deep)" d={`M${r} 0v${depth}L0 ${y+depth} V${y}Z`} />
    <path fill={surface} d={face} />
    <path d={`M${-r} ${depth-3}l${r} ${y} ${r} ${-y}`} fill="none" opacity=".55"/>
  </g>;
}

function Processor() {
  return <g transform="translate(270 81)">
    <Slab radius={118} depth={12} surface="var(--board)" edge="var(--wire)" />
    <g transform={plane} fill="none" stroke="var(--wire)">
      <rect x="-55" y="-55" width="110" height="110" opacity=".7" />
      <rect className="chip-scan" x="-55" y="-55" width="110" height="110" pathLength="100" />
      {range(4).map(side => <g key={side} transform={`rotate(${side*90})`}>
        <circle cx="50" cy="50" r="2" />
        <circle cx="50" cy="50" r=".75" />
        {range(13).map(i => {
          const x = (i-6)*3;
          const length = 35 + ((i*13)%5)*3;
          return <g key={i} opacity={i%4===1 ? 1 : .65} stroke={i%4===1 ? "var(--ink-amber)" : undefined}>
            <path d={`M${x} 22v${5+i%3*2}l${x*.6} ${Math.abs(x*.6)}V${length+Math.abs(x*.6)}`} strokeWidth=".65"/>
            <circle cx={x*1.6} cy={length+Math.abs(x*.6)} r=".95" strokeWidth=".65" />
          </g>;
        })}
        <path d="M22 24l17 17v8m-13-26 17 17h6M30 22l14 14h5" strokeWidth=".7" />
      </g>)}
    </g>
    <g transform="translate(0 -5)">
      <Slab radius={45} depth={6} edge="var(--wire)" surface="var(--deep)" />
      <g transform={plane} stroke="var(--amber)">
        {range(4).map(i=><g key={i} transform={`rotate(${i*90})`}>
          {range(11).map(j=><path key={j} d={`M${(j-5)*3.1} 17v5`} strokeWidth="1.4"/>)}
        </g>)}
      </g>
      <g transform="translate(0 -5)">
        <Slab radius={34} depth={6} edge="var(--amber)" surface="var(--chip)" />
        <g transform={plane}>
          <rect x="-14" y="-14" width="28" height="28" fill="var(--amber)" />
          <path d="M-10 -10H10V10H-10Z" fill="none" stroke="var(--chip)" opacity=".7" />
          <path d="M-7 -7H7V7H-7Z" fill="var(--chip)" opacity=".38" />
        </g>
      </g>
    </g>
    {[-1,1].map(dir=><g key={dir} transform={`scale(${dir} 1) skewY(-25.87)`}>
      {range(21).map(i=><path key={i} stroke={i%6===0 ? "var(--amber)" : "var(--wire)"} d={`M${9+5*i} 60v4`}/>)}
    </g>)}
  </g>;
}

function Memory() {
  return <g transform="translate(270 149)">
    <Slab radius={130} depth={13} edge="var(--ink-amber)" surface="var(--tint)" />
    <g transform={plane} stroke="var(--ink-amber)" fill="none">
      {range(2).map(side=><g key={side} transform={`rotate(${side*90})`}>
        {range(25).map(i => <path key={i} d={`M-60 ${i*5-60}h120`} opacity={i%4===0 ? .65 : .28} strokeWidth=".7" />)}
      </g>)}
      {[60,54,29].map(r=><rect key={r} x={-r} y={-r} width={r*2} height={r*2} strokeWidth=".9" />)}
      {range(4).map(i=><g key={i} transform={`rotate(${90*i})`}>
        {range(6).map(j=><rect key={j} x={-43+j*15} y="36" width="11" height="14" fill="var(--chip)" strokeWidth=".8" />)}
        <rect x="-56" y="-56" width="4" height="4" fill="var(--amber)"/>
      </g>)}
    </g>
    {[-1,1].map(dir=><g key={dir} transform={`scale(${dir} 1) skewY(-25.87)`} fill="var(--amber)">
      {range(39).map(i=><rect key={i} x={5+i*3.15} y="66" width="1.4" height="5" opacity={i%5===0 ? .5 : 1} />)}
    </g>)}
  </g>;
}

function Storage() {
  return <g transform="translate(270 215)">
    <Slab radius={140} depth={19} surface="var(--board)" edge="var(--wire)" />
    <g transform={plane} stroke="var(--wire)" strokeWidth=".7" fill="none">
      {[66,62,47].map(r=><rect key={r} x={-r} y={-r} width={r*2} height={r*2} />)}
      {range(4).map(i=><g key={i} transform={`rotate(${90*i})`}>
        {range(19).map(j=><path key={j} d={`M${-45+j*5} 50v8`} />)}
        <circle cx="55" cy="55" r="3"/>
      </g>)}
      {range(9).map(i=><rect key={i} x={-42+(i%3)*30} y={-42+Math.floor(i/3)*30} width="24" height="24" fill="var(--side)" />)}
    </g>
    {[-1,1].map(dir=><g key={dir} transform={`scale(${dir} 1) skewY(-25.87)`}>
      {range(3).map(i=><g key={i} transform={`translate(${i*43+7} 71)`}>
        <rect width="37" height="10" stroke="var(--wire)" fill="var(--deep)" strokeWidth=".75"/>
        <rect x="3" y="3" width="4" height="2.5" fill="var(--amber)"/>
        {range(8).map(j=><path key={j} d={`M${13+j*2.8} 2v6`} stroke="var(--wire)" strokeWidth="1" />)}
      </g>)}
    </g>)}
  </g>;
}

function Traces() {
  return <g fill="none" strokeWidth=".9" stroke="var(--trace)">
    {[-1,1].map(dir=><g key={dir} transform={`translate(270 0) scale(${dir} 1)`}>
      {range(8).map(i=><path key={i} d={`M0 ${123+i*11}l${288} -140M0 ${135+i*11}l288 140`} opacity=".48" strokeDasharray={i%3===0 ? "3 4" : undefined}/>)}
      {range(4).map(i=><path key={i} d={`M82 ${186+i*7}l73 35h40l92 45`} />)}
      <path d="M0 6v299M118 40v218M65 35v238M140 127v134" strokeDasharray="3 5" />
      <path d="M76 184l92 44h42l28 14M75 118l83-41h35l29-14M107 153l57 28h58l50 24" />
      <g stroke="var(--ink-amber)" strokeWidth="1.35" strokeDasharray="6 155" className="signals">
        <path d="M76 184l92 44h42l28 14M75 118l83-41h35l29-14M107 153l57 28h58l50 24" />
      </g>
      <circle cx="238" cy="242" r="2" /><circle cx="222" cy="63" r="2"/>
      {[[-124,90],[-70,125],[-136,165],[54,176],[108,108]].map(([x,y])=>
        <path key={x} d={`M${x} ${y}v52`} stroke="var(--ink-amber)" strokeDasharray="3 4" />)}
    </g>)}
  </g>;
}

export const labels = [
  {x: 361, y: 63, line: "l34 -22h27", title:"API LAYER", tx:430, ty:45},
  {x: 155, y: 155, line: "l-29 -21H103", title:"RAG ENGINE", tx: 94, ty:138},
  {x: 388, y: 227, line: "l26 -23h16", title:"DATA", tx:438, ty:208},
];

export function SystemDrawing({ active }: { active: number | null }) {
  return (
    <svg viewBox="0 0 540 320" className="system" fill="none" aria-hidden="true">
      <Traces />
      {[<Storage key="data" />, <Memory key="rag" />, <Processor key="api" />].map((layer,i) =>
        <g className="assembly" key={i}>
          <g className={active === null ? "layer" : active === 2-i ? "layer selected" : "layer dim"} data-layer={layer.key}>
            {layer}
          </g>
        </g>)}
      {labels.map(({x,y,line,title,tx,ty}, i) => (
        <g className="callout" key={title} opacity={active === null || active === i ? 1 : .5}>
          <path d={`M${x} ${y}${line}`} stroke="var(--wire)" />
          <circle className="node-pulse" cx={x} cy={y} r="6" stroke="var(--ink-amber)" style={{animationDelay: (i * 2) + "s"}} />
          <circle cx={x} cy={y} r="6" fill="var(--deep)" stroke="var(--amber)" />
          <circle cx={x} cy={y} r="2.6" fill="var(--amber)" />
          <text x={tx} y={ty} textAnchor={i===1 ? "end" : "start"} fill={active === i ? "var(--ink-amber)" : "var(--caption)"}>{title}</text>
        </g>
      ))}
    </svg>
  );
}
