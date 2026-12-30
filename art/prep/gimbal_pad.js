// Draws Gimbal's charging pad (art/ship/pad.webp) from scratch, no painting tool needed: node art/prep/gimbal_pad.js <game folder>
// One unit here is one ship unit (see ROOM_PLAN.ship in src/rooms.js). His foot stands at 30,68; the four windows of the gauge are lit by src/gimbal.js.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const ink = '#1b1410', Z = 5;
const rivets = [...Array(14)].map((_, i) => { const a = i / 14 * 6.283, x = 30 + Math.cos(a) * 23.6, y = 67 + Math.sin(a) * 9.9; return `<ellipse cx="${x}" cy="${y}" rx="1" ry=".75" fill="#f6d98a" stroke="${ink}" stroke-width=".45"/>` }).join('');
const hatch = (x0, x1, y, h, n) => [...Array(n)].map((_, i) => { const x = x0 + (x1 - x0) * i / (n - 1); return `<path d="M${x} ${y + (i % 3) * .5}l-.5 ${h * (.55 + (i * 7 % 5) / 11)}"/>` }).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${60 * Z}" height="${84 * Z}" viewBox="0 0 60 84"><defs>
<linearGradient id="br" x1="0" x2="1"><stop offset="0" stop-color="#7c4d1c"/><stop offset=".3" stop-color="#f0bf5a"/><stop offset=".55" stop-color="#c98c34"/><stop offset="1" stop-color="#6d4116"/></linearGradient>
<linearGradient id="tl" x1="0" x2="1"><stop offset="0" stop-color="#1b6f73"/><stop offset=".35" stop-color="#46a9a6"/><stop offset="1" stop-color="#124a50"/></linearGradient>
<radialGradient id="dk" cx=".42" cy=".35"><stop offset="0" stop-color="#4c5a60"/><stop offset="1" stop-color="#1d2529"/></radialGradient>
<radialGradient id="cr" cx=".4" cy=".3"><stop offset="0" stop-color="#fff1cf"/><stop offset="1" stop-color="#cfae7c"/></radialGradient>
<filter id="wear" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55 .8" numOctaves="3" seed="7" result="n"/><feColorMatrix in="n" values="0 0 0 0 .14  0 0 0 0 .08  0 0 0 0 .04  0 0 0 2.6 -1.35"/><feComposite in2="SourceAlpha" operator="in" result="g"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>
<filter id="wob"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale=".9" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
<ellipse cx="31" cy="73.5" rx="28.5" ry="10" fill="#140a08" opacity=".42"/>
<g filter="url(#wob)"><g filter="url(#wear)" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
<path d="M44 16C56 18 57.5 34 55.5 46S53 60 57 66" fill="none" stroke-width="4"/><path d="M44 16C56 18 57.5 34 55.5 46S53 60 57 66" fill="none" stroke="#a8432a" stroke-width="2.2"/><path d="M45 15.700C55 18 56.8 32 55 45" fill="none" stroke="#e58a5c" stroke-width=".6"/>
<path d="M12 64V25Q12 14 23 14H37Q48 14 48 25V64" fill="none" stroke-width="6.4"/><path d="M12 64V25Q12 14 23 14H37Q48 14 48 25V64" fill="none" stroke="#c98c34" stroke-width="4.2"/><path d="M11.1 63V25Q11.1 13 23 13.100H37Q47 13 47.1 25V63" fill="none" stroke="#ffdf93" stroke-width="1"/><path d="M13.5 63V26M49.5 63V26" fill="none" stroke="#7c4d1c" stroke-width=".9"/>
${[[12, 32], [48, 32], [12, 50], [48, 50]].map(([x, y]) => `<rect x="${x - 4}" y="${y}" width="8" height="3.6" rx="1" fill="url(#tl)" stroke-width="1"/>`).join('')}
<rect x="16" y="4" width="28" height="17" rx="4" fill="url(#tl)" stroke-width="1.5"/><path d="M19 6.300H40" stroke="#9fe3da" stroke-width=".9"/><rect x="19.5" y="8.5" width="21" height="8.6" rx="1.6" fill="#0a1d22" stroke-width="1.1"/>
${[0, 1, 2, 3].map(i => `<rect x="${21 + i * 4.7}" y="10" width="3.7" height="5.6" rx=".7" fill="#1d4348" stroke="none"/>`).join('')}
${[[18, 6.2], [42, 6.2], [18, 19], [42, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#f6d98a" stroke-width=".4"/>`).join('')}
<path d="M27 4V1.500H33V4" fill="#f08a3c" stroke-width="1.2"/>
<path d="M4 67V73A26 11 0 0 0 56 73V67Z" fill="url(#br)" stroke-width="1.5"/><g stroke="#5a3512" stroke-width=".5">${hatch(8, 52, 77, 3.6, 24)}</g>
<path d="M17 80.300l3-3.3 3 4.200M37 81.200l3-4.2 3 3.3" fill="none" stroke="#5a3512" stroke-width=".6"/>
<ellipse cx="30" cy="67" rx="26" ry="11" fill="#d79a3e" stroke-width="1.5"/><ellipse cx="30" cy="67" rx="21.2" ry="8.8" fill="url(#tl)" stroke-width="1.1"/><ellipse cx="30" cy="67" rx="16.5" ry="6.7" fill="url(#cr)" stroke-width="1"/><ellipse cx="30" cy="67" rx="12.4" ry="4.9" fill="url(#dk)" stroke-width="1"/>
<path d="M20 65.500H40M18.2 67.200H41.800M20 69H40" stroke="#0c1113" stroke-width=".8"/><path d="M6 64.500A24.8 10 0 0 1 30 56.8" fill="none" stroke="#ffe7a8" stroke-width=".9"/>${rivets}
</g></g></svg>`;
(async () => { const out = path.join(process.argv[2] || '.', 'art/ship/pad'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 60 * Z, height: 84 * Z } });
  await p.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`); await p.screenshot({ path: out + '.png', omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]+".png").save(sys.argv[1]+".webp",quality=80,method=6)', out]); fs.unlinkSync(out + '.png'); console.log(fs.statSync(out + '.webp').size, 'bytes') })();
