import fs from 'node:fs';
import path from 'node:path';

function buildBentoSvg(mode) {
  const isDark = mode === 'dark';
  const p = isDark
    ? {
        cardBg: '#161b22',
        cardBorder: '#262c36',
        divider: '#262c36',
        hairline: '#21262d',
        text: '#e6edf3',
        copy: '#c9d1d9',
        muted: '#7d8590',
        sub: '#8b949e',
        num: '#6e7681',
        underline: '#484f58',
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
        divider: '#e4e4e7',
        hairline: '#eceef2',
        text: '#141416',
        copy: '#52525b',
        muted: '#b4b4ba',
        sub: '#6b7280',
        num: '#a1a1aa',
        underline: '#d4d4d8',
        mapBg: '#fafafa',
        mapRoad: '#e4e4e7',
        mapFadeTop: '#ffffff',
        accent: '#f97316',
        scaleBg: 'rgba(34,197,94,0.12)',
        scaleText: '#16a34a',
      };

  const icons = [
    ['HTML5', '#E34F26', 'M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z'],
    ['CSS3', '#1572B6', 'M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z'],
    ['JS', '#F7DF1E', 'M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z'],
    ['TS', '#3178C6', 'M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z'],
    ['PHP', '#777BB4', 'M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z'],
    ['SQL', '#38BDF8', 'M12 3C7.58 3 4 4.79 4 7s3.58 4 8 4 8-1.79 8-4-3.58-4-8-4zm8 6c0 2.21-3.58 4-8 4s-8-1.79-8-4v3c0 2.21 3.58 4 8 4s8-1.79 8-4V9zm0 5c0 2.21-3.58 4-8 4s-8-1.79-8-4v3c0 2.21 3.58 4 8 4s8-1.79 8-4v-3z'],
    ['WordPress', '#21759B', 'M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0'],
    ['Cloudflare', '#F38020', 'M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5835 13.1714 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0635.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727z'],
    ['Tailwind', '#06B6D4', 'M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z'],
    ['React', '#61DAFB', 'M12 10.11c1.03 0 1.87.84 1.87 1.89 0 1-.84 1.85-1.87 1.85S10.13 13 10.13 12c0-1.05.84-1.89 1.87-1.89M7.37 20c.63.38 2.01-.2 3.6-1.7-.52-.59-1.03-1.23-1.51-1.9a22.7 22.7 0 0 1-2.4-.36c-.51 2.14-.32 3.61.31 3.96m.71-5.74l-.29-.51c-.11.29-.22.58-.29.86.27.06.57.11.88.16l-.3-.51m6.54-.76l.81-1.5-.81-1.5c-.3-.53-.62-1-.91-1.47C13.17 9 12.6 9 12 9s-1.17 0-1.71.03c-.29.47-.61.94-.91 1.47L8.57 12l.81 1.5c.3.53.62 1 .91 1.47.54.03 1.11.03 1.71.03s1.17 0 1.71-.03c.29-.47.61-.94.91-1.47M12 6.78c-.19.22-.39.45-.59.72h1.18c-.2-.27-.4-.5-.59-.72m0 10.44c.19-.22.39-.45.59-.72h-1.18c.2.27.4.5.59.72M16.62 4c-.62-.38-2 .2-3.59 1.7.52.59 1.03 1.23 1.51 1.9.82.08 1.63.2 2.4.36.51-2.14.32-3.61-.32-3.96m-.7 5.74l.29.51c.11-.29.22-.58.29-.86-.27-.06-.57-.11-.88-.16l.3.51m1.45-7.05c1.47.84 1.63 3.05 1.01 5.63 2.54.75 4.37 1.99 4.37 3.68s-1.83 2.93-4.37 3.68c.62 2.58.46 4.79-1.01 5.63-1.46.84-3.45-.12-5.37-1.95-1.92 1.83-3.91 2.79-5.38 1.95-1.46-.84-1.62-3.05-1-5.63-2.54-.75-4.37-1.99-4.37-3.68s1.83-2.93 4.37-3.68c-.62-2.58-.46-4.79 1-5.63 1.47-.84 3.46.12 5.38 1.95 1.92-1.83 3.91-2.79 5.37-1.95M17.08 12c.34.75.64 1.5.89 2.26 2.1-.63 3.28-1.53 3.28-2.26s-1.18-1.63-3.28-2.26c-.25.76-.55 1.51-.89 2.26M6.92 12c-.34-.75-.64-1.5-.89-2.26-2.1.63-3.28 1.53-3.28 2.26s1.18 1.63 3.28 2.26c.25-.76.55-1.51.89-2.26m9 2.26l-.3.51c.31-.05.61-.1.88-.16-.07-.28-.18-.57-.29-.86l-.29.51m-2.89 4.04c1.59 1.5 2.97 2.08 3.59 1.7.64-.35.83-1.82.32-3.96-.77.16-1.58.28-2.4.36-.48.67-.99 1.31-1.51 1.9M8.08 9.74l.3-.51c-.31.05-.61.1-.88.16.07.28.18.57.29.86l.29-.51m2.89-4.04C9.38 4.2 8 3.62 7.37 4c-.63.35-.82 1.82-.31 3.96a22.7 22.7 0 0 1 2.4-.36c.48-.67.99-1.31 1.51-1.9z'],
    ['Node.js', '#339933', 'M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z'],
    ['Git', '#F05032', 'M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187'],
  ];

  const dockSvg = icons
    .map(([label, color, d], idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const x = 350 + col * 86;
      const y = 762 + row * 68;
      return `<g transform="translate(${x},${y})">
    <g transform="translate(-12,0) scale(1.0)"><path fill="${color}" d="${d}"/></g>
    <text x="0" y="40" class="sans" font-size="10.5" font-weight="500" fill="${p.sub}" text-anchor="middle">${label}</text>
  </g>`;
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="894" viewBox="0 0 840 894" fill="none">
  <style>
    .sans { font-family: "SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

    /* Original Clean Staggered Fade-Lift Cycle: #6 → #4 (6.8s loop) */
    @keyframes slide1Cycle {
      0% { opacity: 0; transform: translateY(14px); }
      10%, 42% { opacity: 1; transform: translateY(0); }
      50%, 100% { opacity: 0; transform: translateY(-10px); }
    }
    @keyframes slide2Cycle {
      0%, 50% { opacity: 0; transform: translateY(14px); }
      60%, 92% { opacity: 1; transform: translateY(0); }
      100% { opacity: 0; transform: translateY(-10px); }
    }
    .s1l1 { opacity: 0; animation: slide1Cycle 6.8s cubic-bezier(0.4,0,0,1) 0s infinite; }
    .s1l2 { opacity: 0; animation: slide1Cycle 6.8s cubic-bezier(0.4,0,0,1) 0.14s infinite; }
    .s1l3 { opacity: 0; animation: slide1Cycle 6.8s cubic-bezier(0.4,0,0,1) 0.28s infinite; }
    .s2l1 { opacity: 0; animation: slide2Cycle 6.8s cubic-bezier(0.4,0,0,1) 0s infinite; }
    .s2l2 { opacity: 0; animation: slide2Cycle 6.8s cubic-bezier(0.4,0,0,1) 0.14s infinite; }
    .s2l3 { opacity: 0; animation: slide2Cycle 6.8s cubic-bezier(0.4,0,0,1) 0.28s infinite; }

    @keyframes cardEnter {
      0% { opacity: 0; transform: translateY(12px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .c1 { opacity: 0; animation: cardEnter 0.65s cubic-bezier(0.22,1,0.36,1) 0.14s forwards; }
    .c2 { opacity: 0; animation: cardEnter 0.65s cubic-bezier(0.22,1,0.36,1) 0.24s forwards; }
    .c3 { opacity: 0; animation: cardEnter 0.65s cubic-bezier(0.22,1,0.36,1) 0.34s forwards; }
    .c4 { opacity: 0; animation: cardEnter 0.65s cubic-bezier(0.22,1,0.36,1) 0.44s forwards; }
    .c5 { opacity: 0; animation: cardEnter 0.65s cubic-bezier(0.22,1,0.36,1) 0.54s forwards; }

    /* One-shot typing reveal for Howdy! */
    @keyframes typeClip {
      0% { width: 0; }
      100% { width: 108px; }
    }
    .howdy-clip { width: 0; animation: typeClip 0.85s steps(6, end) 0.35s forwards; }
    @keyframes caretRun {
      0% { transform: translateX(0); opacity: 1; }
      15% { opacity: 1; }
      30% { opacity: 0; }
      45% { opacity: 1; }
      60% { opacity: 0; }
      75% { opacity: 1; }
      95% { transform: translateX(96px); opacity: 1; }
      100% { transform: translateX(96px); opacity: 0; }
    }
    .howdy-caret { opacity: 0; animation: caretRun 1.15s steps(6, end) 0.35s forwards; }

    /* Quiet Apple/Linear focus sweep for What I Build */
    @keyframes rowFocus {
      0%, 100% { opacity: 0.48; }
      14%, 26% { opacity: 1; }
      40% { opacity: 0.48; }
    }
    .r1 { animation: rowFocus 6s ease-in-out 0s infinite; }
    .r2 { animation: rowFocus 6s ease-in-out 1.5s infinite; }
    .r3 { animation: rowFocus 6s ease-in-out 3s infinite; }
    .r4 { animation: rowFocus 6s ease-in-out 4.5s infinite; }

    @keyframes arrowGlide {
      0%, 100% { opacity: 0; }
      14%, 26% { opacity: 1; }
      40% { opacity: 0; }
    }
    .a1 { animation: arrowGlide 6s ease-in-out 0s infinite; }
    .a2 { animation: arrowGlide 6s ease-in-out 1.5s infinite; }
    .a3 { animation: arrowGlide 6s ease-in-out 3s infinite; }
    .a4 { animation: arrowGlide 6s ease-in-out 4.5s infinite; }

    /* Ascending zigzag growth line draw */
    @keyframes drawCurve {
      0% { stroke-dashoffset: 440; }
      65%, 100% { stroke-dashoffset: 0; }
    }
    .c-line {
      stroke-dasharray: 440;
      stroke-dashoffset: 440;
      animation: drawCurve 3.6s ease-in-out infinite;
    }
    @keyframes tipGlow {
      0%, 55% { opacity: 0; }
      72%, 100% { opacity: 1; }
    }
    .c-dot { animation: tipGlow 3.6s ease-in-out infinite; }

    @keyframes radar {
      0% { r: 6; opacity: 0.9; }
      100% { r: 24; opacity: 0; }
    }
    .m-ring { animation: radar 2.2s cubic-bezier(0.2,0.7,0.4,1) infinite; }
  </style>
  <defs>
    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </linearGradient>
    <filter id="lineGlow" x="-10%" y="-20%" width="120%" height="160%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="${p.accent}" flood-opacity="0.45"/>
    </filter>
    <linearGradient id="mapFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.mapFadeTop}" stop-opacity="0"/>
      <stop offset="68%" stop-color="${p.mapFadeTop}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${p.mapFadeTop}" stop-opacity="1"/>
    </linearGradient>
    <clipPath id="mapClip">
      <rect x="0.5" y="688.5" width="268" height="203" rx="20"/>
    </clipPath>
    <clipPath id="howdyClip">
      <rect class="howdy-clip" x="28" y="218" width="108" height="36"/>
    </clipPath>
  </defs>

  <!-- HERO (#6 → #4 with original staggered fade-lift cycle) -->
  <text x="4" y="48" class="sans s1l1" font-size="42" font-weight="600" fill="${p.text}" letter-spacing="-1.4">Glad you’re here.</text>
  <text x="4" y="96" class="sans s1l2" font-size="42" font-weight="600" letter-spacing="-1.4">
    <tspan fill="${p.muted}" font-weight="500">I build</tspan><tspan fill="${p.text}"> web products</tspan><tspan fill="${p.muted}" font-weight="500"> &amp;</tspan>
  </text>
  <text x="4" y="144" class="sans s1l3" font-size="42" font-weight="600" fill="${p.accent}" letter-spacing="-1.4">growth that lasts.</text>

  <text x="4" y="48" class="sans s2l1" font-size="42" font-weight="600" fill="${p.text}" letter-spacing="-1.4">Hey — I’m Sushil.</text>
  <text x="4" y="96" class="sans s2l2" font-size="42" font-weight="600" letter-spacing="-1.4">
    <tspan fill="${p.muted}" font-weight="500">Obsessed with</tspan><tspan fill="${p.text}"> clean UI</tspan>
  </text>
  <text x="4" y="144" class="sans s2l3" font-size="42" font-weight="600" fill="${p.accent}" letter-spacing="-1.4">&amp; compounding growth.</text>

  <!-- Half-width thin divider (keeps exact airy spacing before Bento cards) -->
  <line x1="4" y1="176" x2="374" y2="176" stroke="${p.divider}" stroke-width="1"/>

  <!-- ROW 1 LEFT: Howdy! About Card (540 x 248) -->
  <g class="c1">
    <rect x="0.5" y="204.5" width="540" height="248" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
    <g clip-path="url(#howdyClip)">
      <text x="30" y="246" class="sans" font-size="27" font-weight="500" fill="${p.text}" letter-spacing="-0.6">Howdy!</text>
    </g>
    <rect class="howdy-caret" x="30" y="224" width="2" height="24" fill="${p.accent}"/>

    <text x="30" y="280" class="sans" font-size="13.5" fill="${p.copy}">
      <tspan x="30" dy="0">I’m a developer who builds <tspan text-decoration="underline">websites</tspan>, <tspan text-decoration="underline">SaaS dashboards</tspan>,</tspan>
      <tspan x="30" dy="22"><tspan text-decoration="underline">landing pages</tspan>, and practical AI workflows — keeping UI</tspan>
      <tspan x="30" dy="22">sharp, performance fast, and systems free of unnecessary bloat.</tspan>
    </text>

    <text x="30" y="362" class="sans" font-size="13.5" fill="${p.copy}">
      <tspan x="30" dy="0">Alongside development, I handle <tspan text-decoration="underline">SEO, AEO, GEO</tspan> &amp; ads so</tspan>
      <tspan x="30" dy="22">good products actually reach people and convert into real</tspan>
      <tspan x="30" dy="22">sales. Next up, shipping a few <tspan text-decoration="underline">open-source projects</tspan>.</tspan>
    </text>
  </g>

  <!-- ROW 1 RIGHT: What I Build — Quiet Apple/Linear Editorial List (283 x 248) -->
  <g class="c2">
    <rect x="556.5" y="204.5" width="283" height="248" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
    <text x="580" y="236" class="sans" font-size="12.5" font-weight="500" fill="${p.sub}">What I Build</text>

    <g class="r1">
      <text x="580" y="274" class="mono" font-size="10" fill="${p.num}">01</text>
      <text x="602" y="274" class="sans" font-size="13" font-weight="500" fill="${p.text}">Premium Websites</text>
      <text x="602" y="290" class="sans" font-size="11" fill="${p.sub}">Custom UI · Edge-fast speed</text>
      <text x="814" y="280" class="sans a1" font-size="12" fill="${p.sub}" text-anchor="end">↗</text>
    </g>
    <line x1="580" y1="302" x2="816" y2="302" stroke="${p.hairline}" stroke-width="1"/>

    <g class="r2">
      <text x="580" y="324" class="mono" font-size="10" fill="${p.num}">02</text>
      <text x="602" y="324" class="sans" font-size="13" font-weight="500" fill="${p.text}">SaaS Dashboards</text>
      <text x="602" y="340" class="sans" font-size="11" fill="${p.sub}">Clean admin &amp; web tools</text>
      <text x="814" y="330" class="sans a2" font-size="12" fill="${p.sub}" text-anchor="end">↗</text>
    </g>
    <line x1="580" y1="352" x2="816" y2="352" stroke="${p.hairline}" stroke-width="1"/>

    <g class="r3">
      <text x="580" y="374" class="mono" font-size="10" fill="${p.num}">03</text>
      <text x="602" y="374" class="sans" font-size="13" font-weight="500" fill="${p.text}">Landing Pages</text>
      <text x="602" y="390" class="sans" font-size="11" fill="${p.sub}">Focused · Conversion ready</text>
      <text x="814" y="380" class="sans a3" font-size="12" fill="${p.sub}" text-anchor="end">↗</text>
    </g>
    <line x1="580" y1="402" x2="816" y2="402" stroke="${p.hairline}" stroke-width="1"/>

    <g class="r4">
      <text x="580" y="424" class="mono" font-size="10" fill="${p.num}">04</text>
      <text x="602" y="424" class="sans" font-size="13" font-weight="500" fill="${p.text}">AI Automations</text>
      <text x="602" y="440" class="sans" font-size="11" fill="${p.sub}">Workflows that save time</text>
      <text x="814" y="430" class="sans a4" font-size="12" fill="${p.sub}" text-anchor="end">↗</text>
    </g>
  </g>

  <!-- ROW 2: Full-Width Detailed Growth & Sales (839 x 204) -->
  <g class="c3">
    <rect x="0.5" y="468.5" width="839" height="204" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
    <text x="30" y="500" class="sans" font-size="12.5" font-weight="500" fill="${p.sub}">Growth &amp; Sales</text>

    <text x="30" y="532" class="sans" font-size="18.5" font-weight="500" fill="${p.text}" letter-spacing="-0.3">Traffic that Converts.</text>
    <text x="30" y="551" class="sans" font-size="12" fill="${p.sub}">Search, AI visibility &amp; paid campaigns.</text>
    <line x1="30" y1="567" x2="418" y2="567" stroke="${p.hairline}" stroke-width="1"/>

    <text x="30" y="592" class="mono" font-size="10" fill="${p.num}">01</text>
    <text x="48" y="592" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">SEO</text>
    <text x="48" y="608" class="sans" font-size="11" fill="${p.sub}">Rankings &amp; technical speed</text>

    <text x="234" y="592" class="mono" font-size="10" fill="${p.num}">02</text>
    <text x="252" y="592" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">AEO</text>
    <text x="252" y="608" class="sans" font-size="11" fill="${p.sub}">Answer-engine schema</text>

    <text x="30" y="636" class="mono" font-size="10" fill="${p.num}">03</text>
    <text x="48" y="636" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">GEO</text>
    <text x="48" y="652" class="sans" font-size="11" fill="${p.sub}">AI search citations</text>

    <text x="234" y="636" class="mono" font-size="10" fill="${p.num}">04</text>
    <text x="252" y="636" class="sans" font-size="12.5" font-weight="500" fill="${p.text}">Paid Ads</text>
    <text x="252" y="652" class="sans" font-size="11" fill="${p.sub}">Google, Meta &amp; funnels</text>

    <!-- Right: Full-width zigzag chart (no inner box!) -->
    <text x="466" y="502" class="sans" font-size="11.5" font-weight="500" fill="${p.copy}">Leads &amp; Revenue</text>
    <rect x="740" y="486" width="70" height="22" rx="11" fill="${p.scaleBg}"/>
    <text x="775" y="501" class="sans" font-size="10.5" font-weight="600" fill="${p.scaleText}" text-anchor="middle">↗ Scaling</text>

    <g transform="translate(466,518)">
      <path d="M4 108 L 46 84 L 78 96 L 128 66 L 166 78 L 216 44 L 254 56 L 298 24 L 334 12 L 334 118 L 4 118 Z" fill="url(#areaGrad)"/>
      <path class="c-line" d="M4 108 L 46 84 L 78 96 L 128 66 L 166 78 L 216 44 L 254 56 L 298 24 L 334 12" stroke="${p.accent}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" filter="url(#lineGlow)"/>
      <circle class="c-dot" cx="334" cy="12" r="4.5" fill="${p.accent}" filter="url(#lineGlow)"/>
      <text x="4" y="136" class="mono" font-size="9.5" fill="${p.num}">Q1</text>
      <text x="114" y="136" class="mono" font-size="9.5" fill="${p.num}">Q2</text>
      <text x="224" y="136" class="mono" font-size="9.5" fill="${p.num}">Q3</text>
      <text x="334" y="136" class="mono" font-size="9.5" fill="${p.num}" text-anchor="end">Q4</text>
    </g>
  </g>

  <!-- ROW 3 LEFT: Map (268 x 203) -->
  <g class="c4">
    <rect x="0.5" y="688.5" width="268" height="203" rx="20" fill="${p.mapBg}" stroke="${p.cardBorder}"/>
    <g clip-path="url(#mapClip)">
      <path d="M-10 728 C 55 722, 105 768, 170 758 C 225 748, 250 710, 290 722" stroke="${p.mapRoad}" stroke-width="5"/>
      <path d="M-10 798 C 48 806, 90 762, 155 792 C 215 822, 240 782, 290 798" stroke="${p.mapRoad}" stroke-width="3.5"/>
      <path d="M52 677 C 64 742, 92 802, 82 902" stroke="${p.mapRoad}" stroke-width="3"/>
      <path d="M168 677 C 158 742, 190 810, 180 902" stroke="${p.mapRoad}" stroke-width="4"/>
      <path d="M15 832 L 265 807 M 20 757 L 260 732" stroke="${p.mapRoad}" stroke-width="1.4" opacity="0.7"/>
      <rect x="0.5" y="688.5" width="268" height="203" fill="url(#mapFade)"/>
    </g>
    <text x="24" y="720" class="sans" font-size="12.5" font-weight="500" fill="${p.sub}">Map</text>
    <circle cx="135" cy="774" r="6" fill="none" stroke="${p.accent}" stroke-width="1.5" class="m-ring"/>
    <circle cx="135" cy="774" r="5" fill="${p.accent}"/>
    <text x="135" y="846" class="sans" font-size="15" font-weight="500" fill="${p.text}" text-anchor="middle" letter-spacing="4.5">INDIA</text>
    <text x="135" y="863" class="sans" font-size="9.5" font-weight="500" fill="${p.sub}" text-anchor="middle" letter-spacing="1.8">REMOTE WORLDWIDE</text>
    <text x="135" y="878" class="sans" font-size="9" fill="${p.muted}" text-anchor="middle" letter-spacing="0.8">28.6139° N, 77.2090° E</text>
  </g>

  <!-- ROW 3 RIGHT: Languages & Platforms 6x2 Dock (555 x 203) -->
  <g class="c5">
    <rect x="284.5" y="688.5" width="555" height="203" rx="20" fill="${p.cardBg}" stroke="${p.cardBorder}"/>
    <text x="310" y="720" class="sans" font-size="12.5" font-weight="500" fill="${p.sub}">Languages &amp; Platforms</text>
    ${dockSvg}
  </g>
</svg>`;
}

const outDir = path.join(process.cwd(), 'assets');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'bento-light.svg'), buildBentoSvg('light'));
fs.writeFileSync(path.join(outDir, 'bento-dark.svg'), buildBentoSvg('dark'));
fs.writeFileSync(path.join(outDir, 'bento-light-v16.svg'), buildBentoSvg('light'));
fs.writeFileSync(path.join(outDir, 'bento-dark-v16.svg'), buildBentoSvg('dark'));

console.log('SUSHIL_IN_V16_GENERATED');
