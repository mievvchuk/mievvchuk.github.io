// Малює набір іконок RE:BOOT у public/icons та favicon. Усі форми власні.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { logoPaths } from '../../src/utils/logo.ts';

const lin = (id, from, to, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
const rad = (id, from, to, cx = 0.35, cy = 0.3) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".85"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>`;
const shadow = '<ellipse cx="25" cy="44" rx="17" ry="2.6" fill="#000" opacity=".22"/>';
const page = (id, body, x = 9) => ({
  defs: lin(id, '#ffffff', '#cfdcf0', 1, 1),
  body: `${shadow}<path d="M${x} 4h20l9 9v31H${x}z" fill="url(#${id})" stroke="#5f7396" stroke-linejoin="round"/><path d="M${x + 20} 4v9h9z" fill="#a9bddb" stroke="#5f7396" stroke-linejoin="round"/>${body}`,
});
const logo = (size, x, y) =>
  `<g transform="translate(${x} ${y}) scale(${size / 100})" fill="none" stroke-width="17">${logoPaths.map((p) => `<path d="${p.d}" stroke="${p.color}"/>`).join('')}<path d="M50 0v46" stroke="#f4f7f8" stroke-width="22"/><path d="M50 0v46" stroke="#4a5a72" stroke-width="13"/></g>`;

const icons = {
  logo: { defs: '', body: logo(46, 1, 1) },
  user: {
    defs: rad('skin', '#ffe3c2', '#d99a62') + lin('shirt', '#7cc4ff', '#1c5fb8') + lin('hair', '#7a4a22', '#3b210d') + lin('frame', '#f7fbff', '#a9c0e4'),
    body: `<rect x="4" y="3" width="40" height="42" rx="3" fill="url(#frame)" stroke="#4a6a9f"/><rect x="7" y="6" width="34" height="36" fill="#dcebfa"/><path d="M9 42c0-10 6-14 15-14s15 4 15 14z" fill="url(#shirt)" stroke="#164a92"/><path d="M20 27h8v5l-4 4-4-4z" fill="#d99a62"/><ellipse cx="24" cy="19.500" rx="8" ry="9.500" fill="url(#skin)" stroke="#9b6233" stroke-width=".7"/><path d="M15.500 18c-1-8 4-11 9-11s9 3 8 11c-2-1-3-4-4-5-3 2-9 2-10 1-1 1-2 3-3 4z" fill="url(#hair)"/>`,
  },
  folder: {
    defs: lin('back', '#f5cf5a', '#c98e14') + lin('front', '#fff3b4', '#f0bd3c'),
    body: `${shadow}<path d="M4 12c0-2 1-3 3-3h11l4 5h19c2 0 3 1 3 3v22H4z" fill="url(#back)" stroke="#8d6408"/><path d="M12 6h22v14H12z" fill="#fff" stroke="#8aa0c4" transform="rotate(-4 23 13)"/><path d="M16 11h13M16 14h11" stroke="#9fb4d6" transform="rotate(-4 23 13)"/><path d="M1.500 20h42l-3 20c-.3 1.500-1 2-2 2H6.500c-1 0-1.800-.6-2-2z" fill="url(#front)" stroke="#a8770c" stroke-linejoin="round"/><path d="M3 21.500h39" stroke="#fffbe0" stroke-width="1.200"/>`,
  },
  chip: {
    defs: lin('board', '#8fd07a', '#2d7a35', 1, 1) + lin('chip', '#6a727e', '#23282f', 1, 1),
    body: `${shadow}<path d="${[13, 19, 25, 31, 36].map((p) => `M${p} 4v40M4 ${p - 1}h40`).join('')}" stroke="#d9b23f" stroke-width="2"/><rect x="8" y="8" width="32" height="32" rx="2" fill="url(#board)" stroke="#1d5525"/><rect x="14" y="14" width="20" height="20" rx="1.500" fill="url(#chip)" stroke="#111"/><path d="M15.500 32.500v-17h17" stroke="#97a1ad" fill="none"/><path d="M19 21l-3 3 3 3M29 21l3 3-3 3M25.500 19l-3 10" stroke="#e8f0f4" stroke-width="1.700" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  book: {
    defs: lin('cover', '#e0604a', '#8f1f14', 1, 1) + lin('pages', '#ffffff', '#d5dbe6') + lin('cap', '#4b5b78', '#1c2740'),
    body: `${shadow}<path d="M5 34l19 8 20-9v5l-20 9-19-8z" fill="url(#pages)" stroke="#7a859a"/><path d="M5 32l20-9 19 9-20 9z" fill="url(#cover)" stroke="#6b140c"/><path d="M12 17v10c5 5 19 5 24 0V17l-12 5z" fill="url(#cap)" stroke="#0f1728"/><path d="M2 14L24 4l22 10-22 10z" fill="url(#cap)" stroke="#0f1728" stroke-linejoin="round"/><path d="M6 14l18-8.500L42 14" stroke="#8fa3c8" fill="none"/><path d="M40 16v11" stroke="#f3c23c" stroke-width="2"/><path d="M38 27h4l1 7h-6z" fill="#f3c23c" stroke="#a37a10"/>`,
  },
  mail: {
    defs: lin('env', '#ffffff', '#b9cdec') + lin('flap', '#f7fbff', '#93b1de'),
    body: `${shadow}<path d="M3 12h42v28H3z" fill="url(#env)" stroke="#3f629d" stroke-linejoin="round"/><path d="M3 40l16-15M45 40L29 25" stroke="#7f9cca"/><path d="M3 12l21 18 21-18z" fill="url(#flap)" stroke="#3f629d" stroke-linejoin="round"/><path d="M33 5l9 0-1.500 8.500-2.600-2.400-7 6.600-3-3 7-6.600z" fill="#58b031" stroke="#2c6a12" stroke-linejoin="round"/>`,
  },
  document: page('doc', '<rect x="13" y="10" width="11" height="13" fill="#8fb4e6" stroke="#4a6a9f"/><circle cx="18.500" cy="14.500" r="2.400" fill="#ffe3c2"/><path d="M14 22.500c0-4 2-5 4.500-5s4.500 1 4.500 5z" fill="#1c5fb8"/><path d="M27 18h7M27 22h7M13 28h21M13 32h21M13 36h15" stroke="#5f7396" stroke-width="1.500"/>'),
  notepad: {
    defs: lin('note', '#ffffff', '#cfe0f5', 1, 1) + lin('pen', '#ffd95a', '#d48a12', 1, 0),
    body: `${shadow}<rect x="8" y="7" width="29" height="36" rx="1.500" fill="url(#note)" stroke="#3f629d"/><path d="M8 7h29v5H8z" fill="#3f86d8" stroke="#24559b"/>${[11, 15.5, 20, 24.5, 29, 33.5].map((x) => `<path d="M${x} 4v6" stroke="#6b7688" stroke-width="1.800"/>`).join('')}<path d="M12 18h20M12 22.500h20M12 27h14M12 31.500h17" stroke="#8ba6cf" stroke-width="1.300"/><path d="M42 16l3 3-15 17-5 2 1.500-5z" fill="url(#pen)" stroke="#7a4d06" stroke-linejoin="round"/><path d="M25 38l1.500-5 3.500 3z" fill="#f6d9b0" stroke="#7a4d06"/>`,
  },
  text: page('txt', '<path d="M13 17h20M13 21.500h20M13 26h20M13 30.500h20M13 35h12" stroke="#6d83a8" stroke-width="1.600"/>'),
  terminal: {
    defs: lin('cmd', '#3b434e', '#050607') + lin('bar', '#3f97f7', '#0a4fd0'),
    body: `${shadow}<rect x="3" y="7" width="42" height="34" rx="2" fill="url(#cmd)" stroke="#8c9bb0" stroke-width="1.500"/><path d="M3.800 9c0-1 .4-1.300 1.200-1.300h38c.8 0 1.200.3 1.200 1.300v4.500H3.800z" fill="url(#bar)"/><path d="M9 20l6 5-6 5" stroke="#f0f4f6" stroke-width="2.600" fill="none"/><path d="M18 31h10" stroke="#f0f4f6" stroke-width="2.600"/>`,
  },
  display: {
    defs: lin('case', '#f7f4e8', '#b9b193', 1, 1) + lin('sky', '#4f93ea', '#bfe0ff'),
    body: `${shadow}<path d="M17 35h14l3 7H14z" fill="#cfc7a8" stroke="#776f52"/><rect x="4" y="5" width="40" height="31" rx="3" fill="url(#case)" stroke="#776f52"/><rect x="8" y="9" width="32" height="22" fill="url(#sky)" stroke="#4a4636"/><path d="M8.500 25c8-6 15-5 21-1 4 2 8 2 10 0v6.500h-31z" fill="#5fae3a"/><ellipse cx="17" cy="14" rx="5" ry="1.800" fill="#fff" opacity=".9"/><circle cx="38" cy="33.500" r="1.200" fill="#5cd64a"/>`,
  },
  computer: {
    defs: lin('case', '#f7f4e8', '#b9b193', 1, 1) + lin('sky', '#2f6fe0', '#9cc8ff'),
    body: `${shadow}<rect x="29" y="5" width="15" height="37" rx="2" fill="url(#case)" stroke="#776f52"/><path d="M32 10h9M32 14h9" stroke="#776f52" stroke-width="1.500"/><circle cx="36.500" cy="33" r="2" fill="#5fc14a" stroke="#3b6b2e" stroke-width=".7"/><path d="M12 34h12l3 7H9z" fill="#cfc7a8" stroke="#776f52"/><rect x="3" y="9" width="30" height="25" rx="3" fill="url(#case)" stroke="#776f52"/><rect x="6.500" y="12.500" width="23" height="17" fill="url(#sky)" stroke="#4a4636"/><path d="M7 13h22l-22 13z" fill="#fff" opacity=".28"/>`,
  },
  drive: {
    defs: lin('dr', '#f4f5f7', '#9ea6b2') + lin('drf', '#d9dde3', '#8b94a1'),
    body: `${shadow}<path d="M9 18h30l5 11H4z" fill="url(#dr)" stroke="#5c6470"/><path d="M4 29h40v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="url(#drf)" stroke="#5c6470"/><path d="M8 34.500h17" stroke="#5c6470" stroke-width="2"/><circle cx="38" cy="34.500" r="2" fill="#58d04a" stroke="#2c6b24" stroke-width=".7"/><path d="M12 20h24l2 5H10z" fill="#fff" opacity=".5"/>`,
  },
  desktop: {
    defs: lin('dk', '#7fb4ff', '#1f5fd0'),
    body: `${shadow}<rect x="4" y="9" width="40" height="28" rx="3" fill="url(#dk)" stroke="#12367d"/><rect x="4" y="30" width="40" height="7" fill="#2a57c0" stroke="#12367d"/><rect x="4" y="30" width="11" height="7" fill="#3f9a3f" stroke="#12367d"/><path d="M34 13l-9 9 3 .5-2 5 3-1 2-4.500 2.500 2z" fill="#fff" stroke="#12367d" stroke-width=".8"/>`,
  },
  bin: {
    defs: lin('bin', '#eef6fc', '#8fb0cc', 1, 0) + lin('arrow', '#8fe06b', '#2f8f22'),
    body: `${shadow}<path d="M9 13h30l-4 30c-6 2.500-16 2.500-22 0z" fill="url(#bin)" fill-opacity=".9" stroke="#55738f"/><path d="M15 17l2.500 25M24 18v26M33 17l-2.500 25" stroke="#7f9db6" opacity=".7"/><ellipse cx="24" cy="13" rx="15.500" ry="4.200" fill="#d8e8f3" stroke="#55738f"/><ellipse cx="24" cy="13.500" rx="12.500" ry="2.800" fill="#5d7a94"/><path d="M16 12l5-7 6 3 5-2 2 7z" fill="#fff" stroke="#8aa0b8" stroke-linejoin="round"/><path d="M19 32a6 6 0 0 1 9-5l1.500-2 1.500 6.500-6.500-.5 1.700-2a3.600 3.600 0 0 0-4.200 3zM30 33a6 6 0 0 1-9 4" fill="url(#arrow)" stroke="#1f6a16" stroke-width=".6"/>`,
  },
  mine: {
    defs: rad('mine', '#9aa3ae', '#0d0f12'),
    body: `<rect x="3" y="3" width="42" height="42" fill="#c0c0c0"/><path d="M3 45V3h42" fill="none" stroke="#fff" stroke-width="3"/><path d="M45 3v42H3" fill="none" stroke="#7b7b7b" stroke-width="3"/><path d="M24 9v30M9 24h30M13.500 13.500l21 21M34.500 13.500l-21 21" stroke="#111" stroke-width="2.600" stroke-linecap="round"/><circle cx="24" cy="24" r="10.500" fill="url(#mine)"/>`,
  },
  github: {
    defs: rad('gh', '#5c6672', '#0e1116'),
    body: `${shadow}<circle cx="24" cy="24" r="20" fill="url(#gh)" stroke="#000" stroke-width=".8"/><path d="M20 39v-4c-4 1-6-1-7-3.500-.5-1-1.300-1.700-2-2 1.500-.6 3 .4 3.800 1.700 1.200 1.900 3 2 5.200 1.200.2-1.200.7-2 1.300-2.500-4.800-.6-8-2.600-8-8 0-1.900.6-3.500 1.800-4.800-.3-1.400-.2-3 .3-4.300 1.800 0 3.400.9 4.700 1.900 2.500-.6 5.300-.6 7.800 0 1.300-1 2.900-1.900 4.700-1.900.5 1.300.6 2.900.3 4.300 1.200 1.300 1.800 2.900 1.800 4.800 0 5.400-3.200 7.400-8 8 .9.8 1.500 2 1.500 3.800V39" fill="#f5f7f9"/><path d="M8 17a18 18 0 0 1 32 0c-9-5-23-5-32 0z" fill="#fff" opacity=".16"/>`,
  },
  linkedin: {
    defs: lin('li', '#4aa6e6', '#0a558f'),
    body: `${shadow}<rect x="4" y="4" width="40" height="40" rx="4" fill="url(#li)" stroke="#073e69"/><path d="M11 19h6v18h-6zM21 19h6v2.500c1-1.800 3-3 5.500-3 5 0 6.500 3 6.500 8V37h-6v-9c0-2.700-.7-4.200-2.700-4.200S27 25.400 27 28v9h-6z" fill="#fff"/><circle cx="14" cy="13" r="3.400" fill="#fff"/>`,
  },
  telegram: {
    defs: lin('tg', '#64c4f2', '#1b79b6'),
    body: `${shadow}<circle cx="24" cy="24" r="20" fill="url(#tg)" stroke="#115a8a"/><path d="M10 23.500l26-10.500-4.500 23-8-6-4.500 4-.5-7.500z" fill="#fff"/><path d="M18.500 26.500L32 17 21.500 28.500 19 34z" fill="#b9d9ec"/>`,
  },
  globe: {
    defs: rad('globe', '#b9e6ff', '#1a62b5'),
    body: `${shadow}<circle cx="24" cy="24" r="19.500" fill="url(#globe)" stroke="#0f3f7d"/><path d="M12 14c4-3 8-2 11 0-1 3-4 3-5 6s2 4 0 7-6 0-8-4-1-7 2-9zM28 9c5 1 9 5 11 9-3 2-5 0-7 2s2 5 5 5c1 5-4 11-8 12-2-3 0-6-2-9s-4-5-2-8 5-3 5-6-2-3-2-5z" fill="#63b545" stroke="#2f7a1d" stroke-width=".6"/>`,
  },
  power: {
    defs: rad('pw', '#ff9a7a', '#c22a10'),
    body: `<rect x="3" y="3" width="42" height="42" rx="7" fill="url(#pw)" stroke="#fff" stroke-width="2"/><path d="M16 16a12 12 0 1 0 16 0M24 11v13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },
  about: {
    defs: rad('info', '#9fd0ff', '#1753b8'),
    body: `${shadow}<circle cx="24" cy="23" r="19" fill="url(#info)" stroke="#0e3a86"/><path d="M24 20v14" stroke="#fff" stroke-width="5"/><circle cx="24" cy="13.500" r="3" fill="#fff"/>`,
  },
  resume: undefined,
};
delete icons.resume;

// Технології: однакова об'ємна плитка, впізнаваний знак.
const tile = (from, to, mark) => ({
  defs: lin('t', from, to) + lin('g', '#ffffff', '#ffffff'),
  body: `${shadow}<rect x="4" y="3" width="40" height="40" rx="3" fill="url(#t)" stroke="#000" stroke-opacity=".45"/><path d="M5.500 41V4.500h37" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500"/>${mark}<path d="M5 4h38v14c-12 5-26 5-38 0z" fill="#fff" opacity=".14"/>`,
});
const word = (text, size, fill = '#fff', y = 37) => `<text x="40" y="${y}" text-anchor="end" font-family="Arial,sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${text}</text>`;
Object.assign(icons, {
  react: tile('#3a4557', '#141a24', '<g fill="none" stroke="#6fdcfb" stroke-width="2"><ellipse cx="24" cy="23" rx="15" ry="5.800"/><ellipse cx="24" cy="23" rx="15" ry="5.800" transform="rotate(60 24 23)"/><ellipse cx="24" cy="23" rx="15" ry="5.800" transform="rotate(120 24 23)"/></g><circle cx="24" cy="23" r="2.800" fill="#6fdcfb"/>'),
  typescript: tile('#5b9be6', '#1f5aa8', word('TS', 21)),
  javascript: tile('#fbe667', '#dbb312', word('JS', 21, '#2b2714')),
  node: tile('#4d5a4c', '#1f2a1f', '<path d="M24 8l13 7.500v15L24 38l-13-7.500v-15z" fill="#6cc24a" stroke="#2f6b1b"/><path d="M24 8v30l-13-7.500v-15z" fill="#4c9a30"/><path d="M20 30V18l8 11V17" fill="none" stroke="#fff" stroke-width="3"/>'),
  html: tile('#f2f2ee', '#c3c5c4', '<path d="M10 7h28l-2.600 29L24 40l-11.400-4z" fill="#e4552b" stroke="#8f2d10"/><path d="M24 9.500h11.300l-2.200 24.700L24 37z" fill="#f47b4a"/><path d="M32 14H16.500l.8 8.500h13l-.8 8-5.500 1.800-5.500-1.800-.3-3.500" fill="none" stroke="#fff" stroke-width="3"/>'),
  css: tile('#f2f2ee', '#c3c5c4', '<path d="M10 7h28l-2.600 29L24 40l-11.400-4z" fill="#2a63c4" stroke="#143a7c"/><path d="M24 9.500h11.300l-2.200 24.700L24 37z" fill="#4b8cea"/><path d="M16 14h16l-1.700 16.500L24 32.500l-6-2-.3-3.500M17 22h14" fill="none" stroke="#fff" stroke-width="3"/>'),
  git: tile('#f5f3ee', '#c9c6bd', '<rect x="12" y="11" width="24" height="24" rx="3" transform="rotate(45 24 23)" fill="#e8502f" stroke="#8f2a13"/><path d="M19 13l5 5v13M24 20l6 5" stroke="#fff" stroke-width="2.400" fill="none"/><g fill="#fff"><circle cx="24" cy="18" r="2.700"/><circle cx="24" cy="31" r="2.700"/><circle cx="30.500" cy="25" r="2.700"/></g>'),
  vscode: tile('#f3f6f9', '#bccbd8', '<path d="M33 8l6 3v24l-6 3-15-14-6 4.500-3-1.500v-8l3-1.500L18 22z" fill="#1f86d0" stroke="#0d4c7c" stroke-linejoin="round"/><path d="M33 16v14l-9-7z" fill="#e9f2f8"/><path d="M33 8l6 3v24l-6 3z" fill="#4db0ef"/>'),
  vite: tile('#f4f4f8', '#c4c6d4', '<path d="M8 11l16 28L40 11l-16 3z" fill="#5b7cf0" stroke="#2f3f94" stroke-linejoin="round"/><path d="M27 8l-9 2-1 12 4-1-1 7 3-1-1 7 8-14-4 1 2-7z" fill="#ffd23f" stroke="#a77a08" stroke-width=".8"/>'),
  database: tile('#eef3f8', '#b7c6d6', '<path d="M11 13v20c0 3 6 5 13 5s13-2 13-5V13z" fill="#4a86c2" stroke="#204a78"/><path d="M11 20c0 3 6 5 13 5s13-2 13-5M11 27c0 3 6 5 13 5s13-2 13-5" fill="none" stroke="#dbe9f6" stroke-width="1.600"/><ellipse cx="24" cy="13" rx="13" ry="5" fill="#a5cbee" stroke="#204a78"/>'),
  go: tile('#5fd0ea', '#1683a5', word('Go', 22)),
  tailwind: tile('#22455c', '#0d2230', '<path d="M12 22c1.500-6 5-9 10-9 7.500 0 8 6 12 7 2.600.6 5-.5 7-3-1.500 6-5 9-10 9-7.500 0-8-6-12-7-2.600-.6-5 .5-7 3zM5 33c1.500-6 5-9 10-9 7.500 0 8 6 12 7 2.600.6 5-.5 7-3-1.500 6-5 9-10 9-7.500 0-8-6-12-7-2.600-.6-5 .5-7 3z" transform="translate(1.500 -1.500)" fill="#4ccdf0"/>'),
  electron: tile('#3d4a63', '#151b29', '<g fill="none" stroke="#a6e6f2" stroke-width="1.700"><ellipse cx="24" cy="23" rx="15.500" ry="6"/><ellipse cx="24" cy="23" rx="15.500" ry="6" transform="rotate(60 24 23)"/><ellipse cx="24" cy="23" rx="15.500" ry="6" transform="rotate(120 24 23)"/></g><g fill="#a6e6f2"><circle cx="24" cy="23" r="2.400"/><circle cx="8.600" cy="23" r="2.200"/><circle cx="31.700" cy="9.700" r="2.200"/><circle cx="31.700" cy="36.300" r="2.200"/></g>'),
  python: tile('#f4f4ee', '#c6c7bd', '<path d="M24 7c-7 0-7 3-7 5v4h8v1.500H13c-4 0-5 3-5 6.500s1 7 5 7h3v-5c0-3 2-5 5-5h7c2.500 0 4-1.500 4-4v-5c0-3-2-5-8-5z" fill="#3a74a8" stroke="#1c4568" stroke-width=".8"/><path d="M24 40c7 0 7-3 7-5v-4h-8v-1.500h12c4 0 5-3 5-6.500s-1-7-5-7h-3v5c0 3-2 5-5 5h-7c-2.500 0-4 1.500-4 4v5c0 3 2 5 8 5z" fill="#f5ca3c" stroke="#95730c" stroke-width=".8"/><circle cx="21" cy="11.500" r="1.500" fill="#fff"/><circle cx="27" cy="35.500" r="1.500" fill="#fff"/>'),
  csharp: tile('#a577cf', '#5a2c86', word('C#', 21)),
});

await mkdir('public/icons', { recursive: true });
const wrap = ({ defs, body }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>${defs}</defs>${body}</svg>`;
await Promise.all(Object.entries(icons).map(([name, icon]) => writeFile(`public/icons/${name}.svg`, wrap(icon))));

const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#10161f"/>${logo(48, 8, 8)}</svg>`;
await writeFile('public/favicon.svg', badge);
await sharp(Buffer.from(badge), { density: 300 }).resize(180).png().toFile('public/apple-touch-icon.png');

// Контрольний аркуш для перегляду: node build-icons.mjs --sheet файл.png
const sheet = process.argv.indexOf('--sheet');
if (sheet > 0) {
  const names = Object.keys(icons);
  const tiles = await Promise.all(names.map(async (name, i) => ({ input: await sharp(Buffer.from(wrap(icons[name])), { density: 144 }).resize(72).png().toBuffer(), left: 8 + (i % 9) * 82, top: 8 + Math.floor(i / 9) * 82 })));
  await sharp({ create: { width: 746, height: 340, channels: 3, background: '#4f86cf' } }).composite(tiles).png().toFile(process.argv[sheet + 1]);
}
