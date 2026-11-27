import s from './PracticeLab.module.css';

const pins=Array.from({length:10},(_,i)=>i);
const routes=[
  'M0 32H31L47 48H70 M0 41H27L43 57H70 M0 50H22L38 66H70 M0 59H16L32 75H70',
  'M104 18V31L92 43V59 M115 18V34L104 45V59 M126 18V39L117 48V59 M138 18V42L129 52V59',
  'M105 40H139L153 26H179 M105 52H144L155 41H179 M105 64H150L160 54H179 M105 76H149L162 89H179',
];

function Board({level}) {
  return <g data-circuit-board>
    <g transform={'matrix(.94 .28 -.82 .37 176 '+(12+level*88)+')'}>
      <path className={s.edge} d="M0 0H183V135H0ZM0 135v9h183v-9M183 0v9"/>
      <path className={s.pcb} d="M5 0H178L183 5V130L178 135H5L0 130V5Z"/>
      {[[10,10],[173,10],[173,125],[10,125]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="3.3" fill="none" stroke="currentColor"/>)}
      <path d={routes[level]} className={s.trace}/>
      {level===0?<g><rect className={s.component} x="68" y="32" width="86" height="65" rx="4"/>
        {pins.map(i=><path key={i} className={s.pin} d={'M'+(74+i*8)+' 25v7m0 65v7'}/>)}
        <path className={s.engraving} d="m84 52 12 10-12 10m20 0h20"/></g>
      :level===1?<g>{[37,66,95].map(x=><g key={x}><rect className={s.component} x={x} y="55" width="23" height="53" rx="2"/>
        <path className={s.pin} d={'M'+(x+4)+' 49v6m6-6v6m6-6v6m-12 53v6m6-6v6m6-6v6'}/></g>)}</g>
      :<g><rect className={s.component} x="40" y="33" width="66" height="61" rx="4"/>
        {pins.map(i=><path key={i} className={s.pin} d={'M'+(45+i*6)+' 26v7m0 61v7'}/>)}
        <path className={s.engraving} d="M57 53h31M57 63h24M57 73h17"/></g>}
      <path className={s.trace} d="M16 111h26l12 11h99M157 106h9l6-6"/>
    </g>
  </g>;
}

export default function QueryCircuit() {
  return <svg className={s.circuit} viewBox="46 0 332 313" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path className={s.backplane} d="M110 75v176m178-185v176"/>
    {[2,1,0].map(level=><Board key={level} level={level}/>)}
    <path className={s.bus} d="M106 79v49l25 13v48l-25 15v48l26 12"/>
    <path data-circuit-track className={s.signal} pathLength="1" d="M106 79v49l25 13v48l-25 15v48l26 12"/>
    <circle data-circuit-pulse className={s.pulse} cx="106" cy="79" r="3.5"/>
  </svg>;
}
