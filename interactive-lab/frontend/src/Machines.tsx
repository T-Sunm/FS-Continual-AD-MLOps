const forest = "var(--lab-material-forest)", mint = "var(--lab-material-mint)",
  pink = "var(--lab-material-berry)", ink = "var(--lab-green-900)",
  ivory = "var(--lab-material-ivory)", honey = "var(--lab-material-honey)";

export function Materials() {
  return <defs>
    {Object.entries({
      cream: ["#fffdf5", ivory, "#cfbda4"],
      oak: ["#fff0d3", "var(--lab-material-maple)", "#bd8963"],
      pine: ["#48a97b", forest, ink],
      rose: ["#ffcee1", "var(--lab-material-blush)", pink],
      glass: ["#30594c", ink, "#102d26"],
    }).map(([id,colors]) => <linearGradient key={id} id={id} x2="30%" y2="100%">
      {colors.map((color,i)=><stop key={color} offset={i/2} stopColor={color}/>)}
    </linearGradient>)}
    <filter id="contact" x="-40%" y="-80%" width="190%" height="300%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
  </defs>
}

// The local origin is the centre of the plinth. Top and side faces share a projection.
function Block({w,h,y=0,finish="cream"}:{w:number;h:number;y?:number;finish?:string}) {
  const x=-w/2-9;
  return <g transform={`translate(${x} ${y-h}) skewY(5)`}>
    <path d={`M0 6 Q0 1 5 -2 l15 -10 q3 -2 8 -2 H${w+12} q7 0 7 7 v${h-14} q0 4 -5 8 l-16 11 Z`} fill={`url(#${finish})`}/>
    <path d={`M${w-5} 0 l22 -12 q3 1 2 6 v${h-15} q0 4 -4 7 l-18 12Z`} fill="#301f16" opacity=".17"/>
    <rect width={w} height={h} rx="6" fill={`url(#${finish})`} stroke="#fff" strokeOpacity=".36"/>
    <path d={`M5 1 H${w-6}`} stroke="white" opacity=".55"/>
  </g>
}

function Tray({images}:{images:boolean}) {
  return <>
    <Block w={111} h={58} finish="pine" y={-13}/>
    <g className="moving-part">
      {[0,1,2].map(i=><g key={i} transform={`translate(${-43-i*7} ${-102+i*13}) skewY(5)`}>
        <rect width="99" height="65" rx="5" fill={i===1?"url(#rose)":"url(#cream)"}/>
        {images ? <g>
          <rect x="6" y="5" width="87" height="52" rx="3" fill="#b7d6c8"/>
          {[23,49,75].map(x=><path key={x} transform={`translate(${x} 10)`} fill={ink} d="M-4 0h8v9l5 7v24H-9V16l5-7Z"/>)}
        </g> : <rect x={10+i*25} y="-6" width="26" height="10" rx="4" fill={i===1?pink:honey}/>}
      </g>)}
    </g>
    <g transform="translate(-70 -37) skewY(5)">
      <rect width="112" height="46" rx="5" fill="url(#pine)"/>
      {images ? <rect x="37" y="15" width="38" height="9" rx="4" fill={mint}/> :
        <text x="56" y="28" textAnchor="middle" fontSize="15" fontFamily="monospace" fill="white">outputs/</text>}
    </g>
  </>
}

export function Machine({id}:{id:string}) {
  switch(id){
    case "data": return <Tray images/>;
    case "files": return <Tray images={false}/>;
    case "params": return <>
      <Block w={116} h={26} finish="oak"/>
      <Block w={109} h={66} y={-19}/>
      <g transform="translate(-10 -49) skewY(5)">
        {[-26,26].map((x,i)=><g key={x} transform={`translate(${x} 0)`}>
          <circle r="20" fill={ink} opacity=".16"/>
          <circle cy="-3" r="17" fill={i?"url(#rose)":"url(#pine)"}/>
          <path d={i?"M0 -3l8 -7":"M0 -3l-5 -10"} stroke="white" strokeWidth="3" strokeLinecap="round"/>
          <rect className="lamp" x="-10" y="19" width="20" height="4" rx="2" fill={ink}/>
        </g>)}
      </g>
    </>;
    case "train": return <>
      <Block w={148} h={29} finish="pine"/>
      <Block w={139} h={103} y={-20}/>
      <g transform="translate(-67 -109) skewY(5)">
        <rect width="115" height="62" rx="6" fill="url(#glass)"/>
        <path d="M15 15l9 8-9 8m16 0h13" stroke={mint} strokeWidth="4" fill="none"/>
        {[0,1,2,3,4,5,6,7].map(i=><rect key={i} x={14+i*11} y="45" width="8" height="4" fill={i===7?pink:mint}/>)}
        <circle className="lamp" cx="104" cy="77" r="6" fill={pink}/>
        <path d="M4 76h56" stroke={forest} strokeWidth="5" strokeDasharray="4 3"/>
      </g>
    </>;
    case "metrics": return <>
      <Block w={78} h={17} finish="oak"/>
      <rect x="-17" y="-50" width="27" height="43" fill={forest}/>
      <Block w={122} h={78} y={-32}/>
      <g transform="translate(-62 -100) skewY(5)">
        <rect width="105" height="60" rx="4" fill="url(#glass)"/>
        {[17,28,22,41,33,46].map((h,i)=><rect key={i} className="lamp" x={11+i*15} y={53-h} width="10" height={h} rx="2" fill={i===4?"url(#rose)":mint}/>)}
      </g>
    </>;
    case "tracking": return <>
      {[0,1,2].map(i=><g key={i} className={i===2?"moving-part":undefined}>
        <Block w={118} h={30} y={-i*34} finish={i===1?"pine":"cream"}/>
        <g transform={`translate(-54 ${-14-i*34}) skewY(5)`}>
          <rect width="62" height="6" rx="3" fill={i===1?mint:ink}/>
          <circle cx="88" cy="3" r="5" fill={i===2?pink:honey}/>
        </g>
      </g>)}
    </>;
  }
}
