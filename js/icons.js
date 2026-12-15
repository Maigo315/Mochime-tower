'use strict';
// Small hand-drawn symbols, shared by buttons and the inventory.
const icon=(()=>{
const shapes={
  apple:'<path d="M23 17Q25 8 19 4" stroke="#8c5722" fill="none" stroke-width="4"/><path d="M24 12Q26 1 40 5Q35 16 24 12" fill="#b0ed68"/><path d="M24 16C-3 4 5 47 20 43Q24 41 28 43C43 47 51 4 24 16Z" fill="#fa594c"/><path d="M13 26Q13 21 17 21" stroke="#fff5bc" fill="none" stroke-width="4"/>',
  foil:'<path d="M4 12L30 5L43 12L38 38L10 43Z" fill="#a2c4e9" stroke="#465686"/><path d="M4 12L24 23L10 43M24 23L43 12M24 23L38 38" fill="#deedf9" stroke="#6885b4"/><path d="M9 13L29 8M25 29L24 35M21 32L28 32" stroke="#fff"/>',
  custard:'<ellipse cx="24" cy="36" rx="22" ry="8" fill="#fff5dd"/><path d="M8 33L13 13H35L40 33C40 41 8 41 8 33Z" fill="currentColor"/><path d="M12 16C9 5 39 5 36 16Q33 17 32 24Q29 28 27 19Q17 21 12 16" fill="#ba5326"/><path d="M16 24L15 30" stroke="#fffdd6" stroke-width="4"/>',
  save:'<g transform="rotate(-6 24 24)"><path d="M8 5h25l9 9v25q0 4-4 4H9q-4 0-4-4V9q0-4 3-4Z" fill="#77bfc3"/><path fill="#fff1c4" d="M14 5h18v13H14Z"/><path stroke-width="4" d="M26 9v5"/><path fill="#fff7da" d="M12 43V26q0-3 3-3h18q3 0 3 3v17Z"/><path stroke="#b48050" d="M18 30h12m-12 6h8"/></g>',
  play:'<path fill="#fff8d2" d="M12 9Q12 3 18 6L41 20Q46 24 41 28L18 42Q12 45 12 39Z"/>',
  back:'<path d="M27 8 10 24 27 40M12 24h27" fill="none" stroke-width="6"/>',
  next:'<path d="m19 9 15 15-15 15" fill="none" stroke-width="6"/>',
  close:'<path d="m11 11 26 26M37 11 11 37" stroke-width="6"/>',
  sound:'<path fill="#ef9048" d="M5 17h9L25 7v34L14 31H5z"/><path d="M31 16q7 8 0 16m6-22q12 14 0 28" fill="none" stroke-width="4"/>',
  mute:'<path fill="#e8ba7c" d="M5 17h9L25 7v34L14 31H5z"/><path d="m32 18 11 12m0-12L32 30" stroke-width="4"/>',
  pause:'<path d="M16 10v28M32 10v28" stroke-width="9"/>',
  help:'<circle cx="24" cy="24" r="20" fill="#85cc61"/><path d="M16 17c0-10 17-9 16 0 0 6-8 5-8 11m0 7v.2" stroke="#fffadb" stroke-width="5" fill="none"/>',
  book:'<g transform="rotate(-9 24 24)"><path fill="#f9e8b5" d="M7 10q0-5 6-5h26v34H11q-4 0-4-5Z"/><path d="M9 32q-1 5 4 5h27v5H12q-6 0-6-7" fill="#fff3c9"/><path d="M6 10q0-5 6-5h28v28H12q-5 0-6 4Z" fill="#e58b4b"/><path d="M13 6v26M33 38v7l-4-2-4 2v-7" fill="#e44d41"/><path fill="#fff4c8" stroke-width="1.5" d="M27 16c3-7 10-5 8-1-1 2-5 3-8 3-3 0-8-1-8-4 0-3 6-4 8 2ZM20 24q1-6 7-6t7 6q0 5-7 5t-7-5Z"/></g>',
  bag:'<rect x="17" y="3" width="14" height="13" rx="5" fill="#ffe7a1"/><rect x="7" y="10" width="34" height="34" rx="10" fill="#c87739"/><path fill="#f8b44b" d="M6 20Q6 9 15 9h18q9 0 9 11 0 7-18 7T6 20Z"/><rect x="20" y="21" width="8" height="10" rx="3" fill="#ffed71"/><path d="M14 35h20"/>',
  leaf:'<path d="M25 42q4-13-3-21" stroke-width="5" stroke="#5c9529" fill="none"/><path fill="#99d647" d="M24 25C2 29-2 5 9 6q12 0 15 13C32 0 47 4 44 14 42 22 35 26 24 25Z"/><path d="M9 12h3m21 2 4-2" fill="none" stroke="#f9ffd0"/>',
  star:'<path fill="#ffce32" d="M21 6q3-6 6 0l5 10 11 2q5 1 0 6l-8 7 2 11q1 4-4 2l-9-5-10 5q-4 2-3-3l2-10-9-8q-4-4 2-5l11-2Z"/><path d="m24 11-4 9-8 1" fill="none" stroke="#fff6a8"/>',
  shield:'<path fill="#60bced" d="M24 4Q14 10 5 10 4 36 24 45 44 36 43 10 34 10 24 4Z"/><path fill="#d5ffff" stroke="none" d="M24 11q-5 4-12 4 1 15 12 22Z"/>',
  heart:'<path fill="#ff756f" d="M24 42 7 26C-6 11 12-2 24 12 36-2 54 11 41 26Z"/><path stroke="#fff8dd" fill="none" d="M10 17q0-4 4-4"/>',
  crown:'<path fill="#ffc938" d="M9 34 4 12l12 8L24 6l9 14 11-8-5 22zM9 35h30v6H9Z"/><path fill="#fa7370" d="m24 19 4 6-4 5-4-5Z"/>',
  toast:'<g transform="rotate(-15 24 24)"><path d="M10 21C-6 0 54-2 41 21v18q0 4-4 4H14q-4 0-4-4Z" fill="#df8235"/><path d="M14 20C0 5 47 4 36 20v18H14Z" fill="#ffdfa0" stroke="#fff0bc" stroke-width="2"/><path d="m21 17 11 2-2 9-11-2Z" fill="#fff571" stroke="#d9953b" stroke-width="2"/></g>',
  fork:'<g transform="rotate(32 24 24)"><path d="M14 5v12q0 5 7 6l-2 16q0 5 5 5t5-5l-2-16q7-1 7-6V5h-5l-1 11h-2V5h-5v11h-2L18 5Z" fill="#c5e3ee"/><rect x="19" y="26" width="10" height="18" rx="5" fill="#e99049"/></g>',
  spoon:'<g transform="rotate(32 24 24)"><path fill="#d9903f" d="M20 21C4 16 17 2 24 3c9 1 19 14 4 18l1 18q0 6-5 6t-5-6Z"/><ellipse fill="#ffc642" cx="24" cy="14" rx="7" ry="5" stroke="none"/><path d="m29 15v10" stroke="#ffb82c" stroke-width="5"/></g>',
  pan:'<path fill="#eda84c" d="M6 19q18-23 36 0v17H6Z"/><ellipse cx="24" cy="33" rx="21" ry="6" fill="#efb354"/><path d="M18 11q0-9 6-9t6 9Z" fill="#ce6b41"/><path d="M10 24q2-6 7-7" stroke="#fff0c5" fill="none"/>',
  pillow:'<path fill="#fff1da" d="M4 9q0-5 8-2 13 4 24 0 10-4 8 4-4 14 0 25 3 8-7 5-12-5-26 0-10 3-7-6 4-12 0-26Z"/><path d="m10 18 3-4m-2 19 3 2m23-18-4-4m4 19-4 3" stroke="#d3976c"/>',
  scarf:'<path fill="#ef6c61" d="m22 12 17 5-6 27-11-2-9-4Z"/><rect x="4" y="6" width="40" height="19" rx="9" fill="#fa7d64"/><path d="m15 8-2 15M26 8l-3 15m13 5-15-2m13 9-15-3" stroke="#ffdaad"/>',
  milk:'<path fill="#fff4d5" d="M16 9h16v7l6 8v14q0 5-5 5H15q-5 0-5-5V24l6-8Z"/><rect x="14" y="4" width="20" height="7" rx="3" fill="#84c5ee"/><path d="M12 26h24v10H12Z" fill="#81cdf0" stroke="none"/><path d="m15 22 4-6" stroke="#fff"/>',
  soda:'<path fill="#76dddf" d="m24 9 10 3-3 9 4 11q1 15-19 10T10 21l10-4Z"/><path fill="#ffca74" d="m23 3 15 5-3 7-15-5Z"/><path d="m13 29 3-3m8 8h.5m-2-12h.5" stroke="white" stroke-width="4"/>',
  jam:'<rect x="8" y="11" width="32" height="32" rx="9" fill="#f26163"/><rect x="6" y="5" width="36" height="10" rx="4" fill="#ffc465"/><circle cx="24" cy="29" r="10" fill="#fff4b4"/><path d="m21 28 3 4 4-6" fill="none" stroke="#ec6243"/>',
  honey:'<path fill="#ffc435" d="M24 3C18 16 7 22 8 31c1 18 31 18 32 0C41 22 30 16 24 3Z"/><path d="M15 30q0-4 5-8" stroke="#fff9ce" fill="none" stroke-width="5"/>',
  pen:'<path fill="#fabc48" d="m4 44 3-12L34 4l10 10-28 27Z"/><path d="m7 32 9 9 13-13M28 10l10 10" fill="none"/>',
  coin:'<circle cx="24" cy="24" r="20" fill="#ffb721"/><circle cx="24" cy="24" r="15" fill="#ffdd64" stroke="#fff5a6"/><path d="m17 17 7 9 7-9m-7 9v7m-6-6h12" stroke="#c17621" fill="none"/>'
};
return (name,cls='')=>`<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 48 48" fill="#79451f" stroke="#71401f" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${shapes[name]||shapes.star}</svg>`
})();
