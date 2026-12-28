export function GuideArt({ step }: { step: 'choose' | 'edit' | 'publish' }) {
  return <svg className={'guide-art art-'+step} viewBox="0 0 240 126" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {step==='choose' && <>
      <g transform="rotate(-10 100 62)"><rect x="43" y="26" width="102" height="72" rx="5" fill="#d4dfc3"/><path d="M44 42h99"/></g>
      <g transform="rotate(4 124 66)"><rect x="76" y="27" width="108" height="76" rx="5" fill="#fff9e8"/><path d="M77 42h105m-95-8h1m6 0h1m6 0h1"/><rect x="88" y="53" width="32" height="35" rx="2" fill="#f4b68f"/><path d="m90 82 10-14 8 8 6-6 5 8m9-19h39m-39 10h28m-28 10h19"/></g>
      <path className="art-cursor" fill="#fcd27e" d="m158 76 5 32 8-9 10 9 5-6-11-8 10-5Z"/>
    </>}
    {step==='edit' && <>
      <g transform="rotate(-4 119 69)"><rect x="41" y="34" width="147" height="66" rx="5" fill="#fff9e8"/><path d="M53 49h31m-31 35h68" stroke="#849580"/><path d="M65 73q5-30 11-9t13-6q-6 27 7 11t12-5q-3 12 8 6t12-7" strokeWidth="3.5"/><path className="art-ink" d="M62 78q29-2 66 0" stroke="#c47549"/></g>
      <g className="art-pencil"><path fill="#e8b66e" d="m139 69 40-45 10 9-40 45-17 8Z"/><path d="m179 24 4-4q4-4 8 0l4 4q3 3 0 6l-6 5" fill="#edb7aa"/><path d="m139 69 10 9m-5-6 39-43m-51 57 6-3-3-3Z"/></g>
    </>}
    {step==='publish' && <>
      <g transform="rotate(-6 85 72)"><path fill="#f1c97f" d="M35 48q0-4 5-4h24l8 8h41q5 0 5 6v36q0 5-6 5H40q-5 0-5-5Z"/><path fill="#ffdc99" d="M36 97l7-32q1-5 7-5h69l-7 36q-1 3-6 3H41Z"/><path d="m72 71 11 0m-11 6h7m-7 6h11"/></g>
      <path className="art-route" d="M84 43q21-29 53-8" strokeDasharray="4 5"/><path d="m131 26 9 10-13 1"/>
      <g transform="rotate(7 166 70)"><circle cx="166" cy="70" r="30" fill="#cadbc9"/><ellipse cx="166" cy="70" rx="13" ry="30"/><path d="M137 70h58m-53-15q24 11 48 0m-48 30q24-11 48 0"/></g>
    </>}
  </svg>
}

