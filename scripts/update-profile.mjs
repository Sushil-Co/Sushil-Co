import fs from 'node:fs';
import path from 'node:path';

const dataPath = process.argv[2] || '';
let ghData;
if (dataPath && fs.existsSync(dataPath)) {
  ghData = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^\uFEFF/, ''));
} else if (process.env.GITHUB_TOKEN) {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Sushil-In-profile-updater'
    },
    body: JSON.stringify({ query, variables: { login: 'Sushil-In' } })
  });
  ghData = await res.json();
} else {
  throw new Error('Provide sushil-in-gh.json path or GITHUB_TOKEN');
}

const cal = (ghData?.data?.viewer || ghData?.data?.user)?.contributionsCollection?.contributionCalendar;
const totalContribs = cal?.totalContributions ?? 0;
const weeks = (cal?.weeks || []).slice(-34);

function buildHeatmap(isDark) {
  const colors = isDark
    ? ['#21262d', '#0e4429', '#006d32', '#26a641', '#39d353']
    : ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };
  const fillFor = (d) => {
    if (d.contributionLevel && d.contributionLevel in levelMap) {
      return colors[levelMap[d.contributionLevel]];
    }
    const c = d.contributionCount;
    if (!c || c <= 0) return colors[0];
    if (c <= 2) return colors[1];
    if (c <= 5) return colors[2];
    if (c <= 9) return colors[3];
    return colors[4];
  };
  let out = '';
  weeks.forEach((w, wi) => {
    (w.contributionDays || []).slice(0, 7).forEach((d, di) => {
      out += `<rect x="${wi * 14.2}" y="${di * 13}" width="10.5" height="10" rx="2" fill="${fillFor(d)}"/>`;
    });
  });
  return out;
}

function buildMonthLabels(fill) {
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;
  let lastX = -999;
  const parts = [];
  weeks.forEach((w, wi) => {
    const first = (w.contributionDays || [])[0];
    if (!first?.date) return;
    const m = Number(first.date.slice(5, 7)) - 1;
    const x = wi * 14.2;
    if (m !== lastMonth && x - lastX >= 28) {
      parts.push(`<text x="${x.toFixed(1)}" y="0" class="sans" font-size="10.5" fill="${fill}">${names[m]}</text>`);
      lastMonth = m;
      lastX = x;
    }
  });
  return parts.join('');
}

function buildBentoSvg(mode) {
  const isDark = mode === 'dark';
  const p = isDark
    ? {
        cardBg: '#161b22',
        cardBorder: '#262c36',
        text: '#e6edf3',
        muted: '#7d8590',
        sub: '#8b949e',
        pillBg: '#21262d',
        pillBorder: '#30363d',
        pillText: '#c9d1d9',
        line: '#30363d',
        dot: '#e6edf3',
        mapBg: '#12161c',
        mapRoad: '#252b34',
        mapFadeTop: '#161b22',
        accent: '#fb923c',
        scaleBg: 'rgba(63,185,80,0.14)',
        scaleText: '#3fb950',
      }
    : {
        cardBg: '#ffffff',
        cardBorder: '#eaecef',
        text: '#141416',
        muted: '#b4b4ba',
        sub: '#6b7280',
        pillBg: '#f5f5f7',
        pillBorder: '#ebebef',
        pillText: '#52525b',
        line: '#e4e4e7',
        dot: '#141416',
        mapBg: '#fafafa',
        mapRoad: '#e4e4e7',
        mapFadeTop: '#ffffff',
        accent: '#f97316',
        scaleBg: 'rgba(34,197,94,0.12)',
        scaleText: '#16a34a',
      };

  const monthLabels = buildMonthLabels(p.sub);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="624" viewBox="0 0 840 624" fill="none">
  <style>
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif; }
    @keyframes blurReveal {
      0% { opacity: 0; transform: translateY(12px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .h1 { opacity: 0; animation: blurReveal 0.8s cubic-bezier(0.4,0,0,1) 0.08s forwards; }
    .h2 { opacity: 0; animation: blurReveal 0.8s cubic-bezier(0.4,0,0,1) 0.28s forwards; }
    .h3 { opacity: 0; animation: blurReveal 0.8s cubic-bezier(0.4,0,0,1) 0.48s forwards; }
    .avail { opacity: 0; animation: blurReveal 0.7s cubic-bezier(0.4,0,0,1) 0.65s forwards; }

    @keyframes pulseGreen {
      0%, 100% { r: 4; opacity: 0.75; }
      50% { r: 9; opacity: 0; }
    }
    .g-ring { animation: pulseGreen 2.2s ease-in-out infinite; }

    @keyframes dotPulse {
      0%, 100% { opacity: 0.35; }
      25% { opacity: 1; }
      55% { opacity: 0.45; }
    }
    .d1 { animation: dotPulse 4s ease-in-out 0s infinite; }
    .d2 { animation: dotPulse 4s ease-in-out 1s infinite; }
    .d3 { animation: dotPulse 4s ease-in-out 2s infinite; }
    .d4 { animation: dotPulse 4s ease-in-out 3s infinite; }

    @keyframes drawLine {
      0% { stroke-dashoffset: 380; }
      65%, 100% { stroke-dashoffset: 0; }
    }
    .c-line {
      stroke-dasharray: 380;
      stroke-dashoffset: 380;
      animation: drawLine 3.4s ease-in-out infinite;
    }
    @keyframes tipGlow {
      0%, 55% { opacity: 0; }
      72%, 100% { opacity: 1; }
    }
    .c-dot { animation: tipGlow 3.4s ease-in-out infinite; }

    @keyframes radar {
      0% { r: 6; opacity: 0.9; }
      100% { r: 24; opacity: 0; }
    }
    .m-ring { animation: radar 2.2s cubic-bezier(0.2,0.7,0.4,1) infinite; }
  </style>
  <defs>
    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mapFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.mapFadeTop}" stop-opacity="0"/>
      <stop offset="68%" stop-color="${p.mapFadeTop}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${p.mapFadeTop}" stop-opacity="1"/>
    </linearGradient>
    <clipPath id="mapClip">
      <rect x="0.5" y="420.5" width="268" height="203" rx="20"/>
    </clipPath>
  </defs>

  <!-- HERO (Option 1 — clean Alex Carter rhythm, no repeated name) -->
  <text x="4" y="42" class="sans h1" font-size="34" font-weight="600" fill="${p.text}" letter-spacing="-1">Hi, I’m a Developer!</text>
  <text x="4" y="84" class="sans h2" font-size="34" font-weight="600" letter-spacing="-1">
    <tspan fill="${p.muted}" font-weight="500">I build</tspan><tspan fill="${p.text}"> Websites, SaaS</tspan><tspan fill="${p.muted}" font-weight="500"> &amp;</tspan>
  </text>
  <text x="4" y="126" class="sans h3" font-size="34" font-weight="600" fill="${p.accent}" letter-spacing="-1">Growth Systems.</text>

  <g transform="translate(278,115)">
    <g class="avail">
      <circle cx="0" cy="0" r="4.5" fill="#22c55e" class="g-ring"/>
      <circle cx="0" cy="0" r="4.5" fill="#22c55e"/>
      <text x="12" y="4" class="sans" font-size="13" font-weight="500" fill="${p.pillText}">Available</text>
    </g>
  </g>

  <!-- ROW 1 LEFT: What I Build (411 x 226) — Plain heading + clean vertical timeline -->
  <rect x="0.5" y="178.5" width="411" height="226" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="26" y="210" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">What I Build</text>

  <line x1="32" y1="242" x2="32" y2="368" stroke="${p.line}" stroke-width="1"/>
  <circle cx="32" cy="244" r="3.5" fill="${p.dot}" class="d1"/>
  <text x="48" y="247" class="sans" font-size="13" font-weight="500" fill="${p.text}">Premium Websites</text>
  <text x="48" y="263" class="sans" font-size="11" fill="${p.sub}">Custom UI · Edge-fast speed</text>

  <circle cx="32" cy="284" r="3.5" fill="${p.dot}" class="d2"/>
  <text x="48" y="287" class="sans" font-size="13" font-weight="500" fill="${p.text}">SaaS Dashboards</text>
  <text x="48" y="303" class="sans" font-size="11" fill="${p.sub}">Clean admin &amp; web tools</text>

  <circle cx="32" cy="324" r="3.5" fill="${p.dot}" class="d3"/>
  <text x="48" y="327" class="sans" font-size="13" font-weight="500" fill="${p.text}">Landing Pages</text>
  <text x="48" y="343" class="sans" font-size="11" fill="${p.sub}">Focused · Conversion ready</text>

  <circle cx="32" cy="364" r="3.5" fill="${p.dot}" class="d4"/>
  <text x="48" y="367" class="sans" font-size="13" font-weight="500" fill="${p.text}">AI Automations</text>
  <text x="48" y="383" class="sans" font-size="11" fill="${p.sub}">Workflows that save time</text>

  <!-- ROW 1 RIGHT: Growth & Sales (411 x 226) — Plain heading -->
  <rect x="428.5" y="178.5" width="411" height="226" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="454" y="210" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">Growth &amp; Sales</text>

  <text x="454" y="248" class="sans" font-size="16" font-weight="500" fill="${p.text}">SEO, AEO, GEO &amp; Ads</text>
  <text x="454" y="266" class="sans" font-size="11.5" fill="${p.sub}">Traffic that converts into leads &amp; sales</text>

  <rect x="744" y="234" width="72" height="22" rx="11" fill="${p.scaleBg}"/>
  <text x="780" y="249" class="sans" font-size="10.5" font-weight="600" fill="${p.scaleText}" text-anchor="middle">↗ Scaling</text>

  <g transform="translate(454,296)">
    <path d="M0 78 C 60 72, 100 50, 165 54 C 230 58, 280 28, 362 8 L 362 84 L 0 84 Z" fill="url(#areaGrad)"/>
    <path class="c-line" d="M0 78 C 60 72, 100 50, 165 54 C 230 58, 280 28, 362 8" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round"/>
    <circle class="c-dot" cx="360" cy="9" r="4" fill="${p.accent}"/>
  </g>

  <!-- ROW 2 LEFT: Stylized INDIA Map with Radar Pin (269 x 204) — Plain heading -->
  <rect x="0.5" y="420.5" width="268" height="203" rx="20" fill="${p.mapBg}" stroke="${p.cardBorder}"/>
  <g clip-path="url(#mapClip)">
    <path d="M-10 460 C 55 454, 105 500, 170 490 C 225 480, 250 442, 290 454" stroke="${p.mapRoad}" stroke-width="5"/>
    <path d="M-10 530 C 48 538, 90 494, 155 524 C 215 554, 240 514, 290 530" stroke="${p.mapRoad}" stroke-width="3.5"/>
    <path d="M52 409 C 64 474, 92 534, 82 634" stroke="${p.mapRoad}" stroke-width="3"/>
    <path d="M168 409 C 158 474, 190 542, 180 634" stroke="${p.mapRoad}" stroke-width="4"/>
    <path d="M15 564 L 265 539 M 20 489 L 260 464" stroke="${p.mapRoad}" stroke-width="1.4" opacity="0.7"/>
    <rect x="0.5" y="420.5" width="268" height="203" fill="url(#mapFade)"/>
  </g>
  <text x="24" y="452" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">Map</text>
  <circle cx="135" cy="506" r="6" fill="none" stroke="${p.accent}" stroke-width="1.5" class="m-ring"/>
  <circle cx="135" cy="506" r="5" fill="${p.accent}"/>
  <text x="135" y="578" class="sans" font-size="15" font-weight="500" fill="${p.text}" text-anchor="middle" letter-spacing="4.5">INDIA</text>
  <text x="135" y="595" class="sans" font-size="9.5" font-weight="500" fill="${p.sub}" text-anchor="middle" letter-spacing="1.8">REMOTE WORLDWIDE</text>
  <text x="135" y="610" class="sans" font-size="9" fill="${p.muted}" text-anchor="middle" letter-spacing="0.8">28.6139° N, 77.2090° E</text>

  <!-- ROW 2 RIGHT: Currently Open To (555 x 203) — Plain heading, replaces duplicate Contributions -->
  <rect x="284.5" y="420.5" width="555" height="203" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="308" y="452" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">Currently Open To</text>
  <text x="816" y="452" class="sans" font-size="12" font-weight="400" fill="${p.sub}" text-anchor="end">Remote</text>

  <circle cx="314" cy="489" r="3.5" fill="${p.dot}" class="d1"/>
  <text x="330" y="492" class="sans" font-size="13.5" font-weight="500" fill="${p.text}">Custom Websites &amp; SaaS</text>
  <text x="330" y="508" class="sans" font-size="11.5" fill="${p.sub}">High-craft UI, dashboards &amp; scalable web apps</text>
  <line x1="308" y1="521" x2="816" y2="521" stroke="${p.line}" stroke-width="0.8" opacity="0.65"/>

  <circle cx="314" cy="541" r="3.5" fill="${p.dot}" class="d2"/>
  <text x="330" y="544" class="sans" font-size="13.5" font-weight="500" fill="${p.text}">AI Workflow Automations</text>
  <text x="330" y="560" class="sans" font-size="11.5" fill="${p.sub}">Smart systems that save time every day</text>
  <line x1="308" y1="573" x2="816" y2="573" stroke="${p.line}" stroke-width="0.8" opacity="0.65"/>

  <circle cx="314" cy="593" r="3.5" fill="${p.accent}" class="d3"/>
  <text x="330" y="596" class="sans" font-size="13.5" font-weight="500" fill="${p.text}">SEO, AEO, GEO &amp; Performance Ads</text>
  <text x="330" y="612" class="sans" font-size="11.5" fill="${p.sub}">Traffic built to convert into real sales</text>
</svg>`;
}

function buildSocialBadge(label, iconSvg, bg, border, textColor) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="36" viewBox="0 0 128 36" fill="none">
  <rect x="0.5" y="0.5" width="127" height="35" rx="10" fill="${bg}" stroke="${border}"/>
  <g transform="translate(14,10) scale(0.68)">${iconSvg}</g>
  <text x="40" y="22" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="12" font-weight="500" fill="${textColor}">${label}</text>
</svg>`;
}

const outDir = path.join(process.cwd(), 'assets');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'bento-light.svg'), buildBentoSvg('light'));
fs.writeFileSync(path.join(outDir, 'bento-dark.svg'), buildBentoSvg('dark'));

const socials = [
  ['github', 'GitHub', (d) => `<path fill="${d ? '#f0f6fc' : '#18181b'}" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .3.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>`],
  ['email', 'Email', () => `<rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="#ea4335" stroke-width="2"/><path d="m22 7-10 6L2 7" fill="none" stroke="#ea4335" stroke-width="2"/>`],
  ['linkedin', 'LinkedIn', () => `<path fill="#0a66c2" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.8v1.6h.05c.53-.98 1.83-2.01 3.77-2.01 4.03 0 4.78 2.65 4.78 6.1v5.81h-4v-5.15c0-1.23-.02-2.81-1.71-2.81-1.72 0-1.98 1.34-1.98 2.72v5.24h-4V9.75Z"/>`],
  ['x', 'X / Twitter', (d) => `<path fill="${d ? '#f0f6fc' : '#18181b'}" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>`],
  ['whatsapp', 'WhatsApp', () => `<path fill="#25d366" d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.21-1.63a11.93 11.93 0 0 0 5.85 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.42ZM12.07 21.8h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.69.97.98-3.6-.24-.37a9.9 9.9 0 0 1-1.52-5.23c0-5.48 4.46-9.94 9.94-9.94 2.65 0 5.15 1.04 7.02 2.91a9.87 9.87 0 0 1 2.91 7.03c0 5.48-4.46 9.93-9.98 9.93Z"/>`],
  ['telegram', 'Telegram', () => `<path fill="#26a5e4" d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0Zm5.56 8.15-1.88 8.86c-.14.63-.51.78-1.03.49l-2.85-2.1-1.38 1.32c-.15.15-.28.28-.57.28l.2-2.9 5.29-4.78c.23-.2-.05-.32-.36-.12l-6.54 4.12-2.82-.88c-.61-.19-.62-.61.13-.9l11.02-4.25c.51-.19.96.12.79.88Z"/>`],
];

for (const [slug, label, fn] of socials) {
  fs.writeFileSync(path.join(outDir, `social-${slug}-light.svg`), buildSocialBadge(label, fn(false), '#f8f8fa', '#e5e7eb', '#18181b'));
  fs.writeFileSync(path.join(outDir, `social-${slug}-dark.svg`), buildSocialBadge(label, fn(true), '#161b22', '#262c36', '#e6edf3'));
}

console.log('SUSHIL_IN_PROFILE_GENERATED', { totalContribs, weeks: weeks.length });
