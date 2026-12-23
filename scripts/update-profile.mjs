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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="884" viewBox="0 0 840 884" fill="none">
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

  <!-- HERO (No Book a call button, exact clean Alex Carter rhythm) -->
  <text x="4" y="42" class="sans h1" font-size="34" font-weight="600" fill="${p.text}" letter-spacing="-1">Hi, I’m Sushil Kumar!</text>
  <text x="4" y="84" class="sans h2" font-size="34" font-weight="600" letter-spacing="-1">
    <tspan fill="${p.muted}" font-weight="500">I’m a</tspan><tspan fill="${p.text}"> Developer &amp; Growth</tspan>
  </text>
  <text x="4" y="126" class="sans h3" font-size="34" font-weight="600" fill="${p.accent}" letter-spacing="-1">Strategist.</text>

  <g transform="translate(198,115)">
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

  <!-- ROW 2 RIGHT: Real Live Contributions Calendar (555 x 204) — Plain heading -->
  <rect x="284.5" y="420.5" width="555" height="203" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="308" y="452" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">Contributions</text>
  <text x="816" y="452" class="sans" font-size="12" font-weight="400" fill="${p.sub}" text-anchor="end">2026</text>

  <text x="308" y="486" class="sans" font-size="16" font-weight="500" fill="${p.text}">${totalContribs.toLocaleString('en-US')} ${totalContribs === 1 ? 'contribution' : 'contributions'} in the last year</text>
  <g transform="translate(308,508)">${monthLabels}</g>
  <g transform="translate(308,518)">${buildHeatmap(isDark)}</g>

  <!-- ROW 3: Languages & Tools (840 x 242) — Option 2: 2-Column Grouped + Growth, SEO & Ads Strip -->
  <rect x="0.5" y="640.5" width="839" height="242" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
  <text x="26" y="672" class="sans" font-size="13.5" font-weight="500" fill="${p.sub}">Languages &amp; Tools</text>
  <line x1="398" y1="686" x2="398" y2="790" stroke="${p.line}" stroke-width="1"/>

  <!-- Left Column: Languages -->
  <text x="26" y="698" class="sans" font-size="10.5" font-weight="600" fill="${p.muted}" letter-spacing="1.2">LANGUAGES</text>

  <g transform="translate(26,714)">
    <g transform="scale(0.75)"><path fill="#E34F26" d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">HTML5</text>
  </g>
  <g transform="translate(116,714)">
    <g transform="scale(0.75)"><path fill="#1572B6" d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">CSS3</text>
  </g>
  <g transform="translate(200,714)">
    <g transform="scale(0.75)"><path fill="#F7DF1E" d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">JavaScript</text>
  </g>
  <g transform="translate(308,714)">
    <g transform="scale(0.75)"><path fill="#3178C6" d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">TS</text>
  </g>

  <g transform="translate(26,754)">
    <g transform="scale(0.75)"><path fill="#777BB4" d="M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">PHP</text>
  </g>
  <g transform="translate(116,754)">
    <g transform="scale(0.75)"><path fill="#38BDF8" d="M12 3C7.58 3 4 4.79 4 7s3.58 4 8 4 8-1.79 8-4-3.58-4-8-4zm8 6c0 2.21-3.58 4-8 4s-8-1.79-8-4v3c0 2.21 3.58 4 8 4s8-1.79 8-4V9zm0 5c0 2.21-3.58 4-8 4s-8-1.79-8-4v3c0 2.21 3.58 4 8 4s8-1.79 8-4v-3z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">SQL</text>
  </g>
  <g transform="translate(200,754)">
    <g transform="scale(0.75)"><path fill="#3776AB" d="M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.402 3.35-3.402h5.766s3.24.052 3.24-3.131V3.13S18.28 0 11.914 0zM8.708 1.81c.578 0 1.046.47 1.046 1.052 0 .581-.468 1.051-1.046 1.051a1.05 1.05 0 0 1-1.047-1.051c0-.582.469-1.052 1.047-1.052z"/><path fill="#FFD43B" d="M12.086 24c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826h8.121S24 18.211 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.402-3.35 3.402H9.451s-3.24-.052-3.24 3.131v5.399S5.72 24 12.086 24zm3.206-1.81a1.05 1.05 0 0 1-1.046-1.052c0-.581.468-1.051 1.046-1.051.578 0 1.047.47 1.047 1.051 0 .582-.469 1.052-1.047 1.052z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Python</text>
  </g>
  <g transform="translate(308,754)">
    <g transform="scale(0.75)"><path fill="#22c55e" d="M5.5 3A2.5 2.5 0 0 0 3 5.5v4c0 .8-.4 1.5-1.1 1.9l-.4.2.4.2c.7.4 1.1 1.1 1.1 1.9v4A2.5 2.5 0 0 0 5.5 21H7v-2H5.5a.5.5 0 0 1-.5-.5v-4a3 3 0 0 0-.9-2.2 3 3 0 0 0 .9-2.2v-4a.5.5 0 0 1 .5-.5H7V3H5.5zm13 0H17v2h1.5a.5.5 0 0 1 .5.5v4a3 3 0 0 0 .9 2.2 3 3 0 0 0-.9 2.2v4a.5.5 0 0 1-.5.5H17v2h1.5a2.5 2.5 0 0 0 2.5-2.5v-4c0-.8.4-1.5 1.1-1.9l.4-.2-.4-.2A2.2 2.2 0 0 1 21 9.5v-4A2.5 2.5 0 0 0 18.5 3z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">APIs</text>
  </g>

  <!-- Right Column: Platforms & Tools -->
  <text x="424" y="698" class="sans" font-size="10.5" font-weight="600" fill="${p.muted}" letter-spacing="1.2">PLATFORMS &amp; TOOLS</text>

  <g transform="translate(424,714)">
    <g transform="scale(0.75)"><path fill="#21759B" d="M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">WordPress</text>
  </g>
  <g transform="translate(534,714)">
    <g transform="scale(0.75)"><path fill="#F38020" d="M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5835 13.1714 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0635.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Cloudflare</text>
  </g>
  <g transform="translate(646,714)">
    <g transform="scale(0.75)"><path fill="#06B6D4" d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Tailwind</text>
  </g>
  <g transform="translate(744,714)">
    <g transform="scale(0.75)"><path fill="#61DAFB" d="M12 10.11c1.03 0 1.87.84 1.87 1.89 0 1-.84 1.85-1.87 1.85S10.13 13 10.13 12c0-1.05.84-1.89 1.87-1.89M7.37 20c.63.38 2.01-.2 3.6-1.7-.52-.59-1.03-1.23-1.51-1.9a22.7 22.7 0 0 1-2.4-.36c-.51 2.14-.32 3.61.31 3.96m.71-5.74l-.29-.51c-.11.29-.22.58-.29.86.27.06.57.11.88.16l-.3-.51m6.54-.76l.81-1.5-.81-1.5c-.3-.53-.62-1-.91-1.47C13.17 9 12.6 9 12 9s-1.17 0-1.71.03c-.29.47-.61.94-.91 1.47L8.57 12l.81 1.5c.3.53.62 1 .91 1.47.54.03 1.11.03 1.71.03s1.17 0 1.71-.03c.29-.47.61-.94.91-1.47M12 6.78c-.19.22-.39.45-.59.72h1.18c-.2-.27-.4-.5-.59-.72m0 10.44c.19-.22.39-.45.59-.72h-1.18c.2.27.4.5.59.72M16.62 4c-.62-.38-2 .2-3.59 1.7.52.59 1.03 1.23 1.51 1.9.82.08 1.63.2 2.4.36.51-2.14.32-3.61-.32-3.96m-.7 5.74l.29.51c.11-.29.22-.58.29-.86-.27-.06-.57-.11-.88-.16l.3.51m1.45-7.05c1.47.84 1.63 3.05 1.01 5.63 2.54.75 4.37 1.99 4.37 3.68s-1.83 2.93-4.37 3.68c.62 2.58.46 4.79-1.01 5.63-1.46.84-3.45-.12-5.37-1.95-1.92 1.83-3.91 2.79-5.38 1.95-1.46-.84-1.62-3.05-1-5.63-2.54-.75-4.37-1.99-4.37-3.68s1.83-2.93 4.37-3.68c-.62-2.58-.46-4.79 1-5.63 1.47-.84 3.46.12 5.38 1.95 1.92-1.83 3.91-2.79 5.37-1.95M17.08 12c.34.75.64 1.5.89 2.26 2.1-.63 3.28-1.53 3.28-2.26s-1.18-1.63-3.28-2.26c-.25.76-.55 1.51-.89 2.26M6.92 12c-.34-.75-.64-1.5-.89-2.26-2.1.63-3.28 1.53-3.28 2.26s1.18 1.63 3.28 2.26c.25-.76.55-1.51.89-2.26m9 2.26l-.3.51c.31-.05.61-.1.88-.16-.07-.28-.18-.57-.29-.86l-.29.51m-2.89 4.04c1.59 1.5 2.97 2.08 3.59 1.7.64-.35.83-1.82.32-3.96-.77.16-1.58.28-2.4.36-.48.67-.99 1.31-1.51 1.9M8.08 9.74l.3-.51c-.31.05-.61.1-.88.16.07.28.18.57.29.86l.29-.51m2.89-4.04C9.38 4.2 8 3.62 7.37 4c-.63.35-.82 1.82-.31 3.96a22.7 22.7 0 0 1 2.4-.36c.48-.67.99-1.31 1.51-1.9z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">React</text>
  </g>

  <g transform="translate(424,754)">
    <g transform="scale(0.75)"><path fill="#339933" d="M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Node.js</text>
  </g>
  <g transform="translate(534,754)">
    <g transform="scale(0.75)"><path fill="#F05032" d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Git</text>
  </g>
  <g transform="translate(612,754)">
    <g transform="scale(0.75)"><path fill="${isDark ? '#e6edf3' : '#18181b'}" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .3.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">GitHub</text>
  </g>
  <g transform="translate(698,754)">
    <g transform="scale(0.75)"><path fill="#F24E1E" d="M8.5 2h3.5v7H8.5a3.5 3.5 0 0 1 0-7z"/><path fill="#FF7262" d="M12 2h3.5a3.5 3.5 0 0 1 0 7H12V2z"/><path fill="#A259FF" d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/><path fill="#0ACF83" d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 0 1-7 0z"/><circle fill="#1ABCFE" cx="15.5" cy="12.5" r="3.5"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Figma</text>
  </g>
  <g transform="translate(768,754)">
    <g transform="scale(0.75)"><path fill="#CB3837" d="M0 0v24h24V0H0zm19.2 19.2H12V7.2h3.6v8.4h3.6V4.8H4.8v14.4H12"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">npm</text>
  </g>

  <!-- Subtle Horizontal Divider + Growth, SEO & Ads Strip -->
  <line x1="26" y1="794" x2="814" y2="794" stroke="${p.line}" stroke-width="1"/>
  <text x="26" y="818" class="sans" font-size="10.5" font-weight="600" fill="${p.muted}" letter-spacing="1.2">GROWTH, SEO, AEO, GEO &amp; ADS</text>

  <g transform="translate(26,834)">
    <g transform="scale(0.75)"><rect x="16" y="3" width="5" height="18" rx="2.5" fill="#F9AB00"/><rect x="9.5" y="9.5" width="5" height="11.5" rx="2.5" fill="#E37400"/><circle cx="5.5" cy="18.5" r="2.5" fill="#E37400"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Analytics</text>
  </g>
  <g transform="translate(132,834)">
    <g transform="scale(0.75)"><path fill="#4285F4" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H8v-4h3v4zm4 0h-3V8h3v8zm4 0h-3v-6h3v6z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Search Console</text>
  </g>
  <g transform="translate(278,834)">
    <g transform="scale(0.75)"><path fill="#FBBC04" d="M3.2 19.6 10.6 6.8l3.5 2-7.4 12.8z"/><path fill="#4285F4" d="M14.1 8.8 10.6 6.8 12.6 3.3c1-.6 2.3-.2 2.9.8l5.3 9.2c.6 1 .2 2.3-.8 2.9-1 .6-2.3.2-2.9-.8z"/><circle cx="5.5" cy="19.5" r="3" fill="#34A853"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Google Ads</text>
  </g>
  <g transform="translate(402,834)">
    <g transform="scale(0.75)"><path fill="#0081FB" d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Meta Ads</text>
  </g>
  <g transform="translate(514,834)">
    <g transform="scale(0.75)"><path fill="#FF642D" d="M21.02 13.79c-.42.21-.84.42-1.28.59 1.13-2.62.49-5.8-1.67-7.79-2.16-1.98-5.41-2.44-8.04-1.13 2.06-.37 4.18.23 5.71 1.62 1.53 1.4 2.31 3.43 2.1 5.49-.81.07-1.63.04-2.43-.09.16-1.63-.43-3.26-1.6-4.4-1.17-1.13-2.82-1.67-4.44-1.46.17-.08.35-.15.53-.22-3.09-1.07-6.51.14-8.18 2.91 1.72-.89 3.74-1.04 5.58-.41-1.95.67-3.48 2.23-4.13 4.19 1.47-.83 3.22-1.03 4.84-.54-1.52.89-2.58 2.4-2.9 4.13 2.03-1.35 4.65-1.54 6.85-.51 1.98.92 4.24.94 6.24.06 1.25-.55 2.31-1.45 3.06-2.59.22-.34.4-.7.55-1.07-.26.1-.53.19-.79.29z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Semrush</text>
  </g>
  <g transform="translate(620,834)">
    <g transform="scale(0.75)"><path fill="#246FDB" d="m14.084 21.124 7.04-7.04a2.927 2.927 0 0 0 0-4.14l-7.04-7.04a2.927 2.927 0 0 0-4.14 0l-7.04 7.04a2.927 2.927 0 0 0 0 4.14l7.04 7.04a2.927 2.927 0 0 0 4.14 0z"/><circle cx="12.014" cy="12.014" r="2.2" fill="#fff"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Tag Manager</text>
  </g>
  <g transform="translate(744,834)">
    <g transform="scale(0.75)"><path fill="#22c55e" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V15a1 1 0 0 0-2 0v1.93A7 7 0 0 1 5.07 11H7a1 1 0 0 0 0-2H5.07A7 7 0 0 1 11 5.07V7a1 1 0 0 0 2 0V5.07A7 7 0 0 1 18.93 11H17a1 1 0 0 0 0 2h1.93A7 7 0 0 1 13 16.93z"/></g>
    <text x="24" y="13.5" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Schema</text>
  </g>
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
