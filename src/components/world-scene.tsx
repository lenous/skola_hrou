import type { WorldId } from "../types/game";

type WorldSceneProps = {
  world: WorldId;
  compact?: boolean;
};

function ForestScene() {
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="forest-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9cecff" />
          <stop offset="1" stopColor="#fff1b7" />
        </linearGradient>
        <linearGradient id="forest-path" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe7a5" />
          <stop offset="1" stopColor="#e9ad63" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" rx="34" fill="url(#forest-sky)" />
      <circle className="scene-pulse" cx="534" cy="67" r="32" fill="#ffe86b" />
      <g className="scene-cloud">
        <ellipse cx="95" cy="67" rx="50" ry="17" fill="#fff" opacity=".9" />
        <circle cx="72" cy="57" r="20" fill="#fff" />
        <circle cx="103" cy="49" r="26" fill="#fff" />
        <circle cx="132" cy="60" r="18" fill="#fff" />
      </g>
      <path d="M0 171Q86 108 184 153T364 139T640 141V360H0Z" fill="#73c66c" />
      <path d="M0 217Q103 157 213 205T416 187T640 201V360H0Z" fill="#3b9a5b" />
      <path d="M294 360C285 311 332 285 311 244C298 219 270 211 274 186C278 162 319 153 325 126C337 151 372 168 367 195C363 219 334 227 343 252C358 290 430 314 452 360Z" fill="url(#forest-path)" />

      <g className="scene-sway" transform="translate(44 88)">
        <rect x="32" y="102" width="25" height="119" rx="11" fill="#82502f" />
        <circle cx="45" cy="73" r="58" fill="#177b47" />
        <circle cx="12" cy="102" r="45" fill="#249854" />
        <circle cx="81" cy="102" r="48" fill="#32ad5c" />
        <circle cx="47" cy="38" r="42" fill="#21954f" />
      </g>
      <g className="scene-sway scene-delay-1" transform="translate(518 104)">
        <rect x="34" y="96" width="23" height="108" rx="10" fill="#77462d" />
        <circle cx="46" cy="64" r="52" fill="#167546" />
        <circle cx="16" cy="93" r="39" fill="#279b55" />
        <circle cx="79" cy="91" r="43" fill="#3ab560" />
      </g>

      <g className="scene-bob" transform="translate(158 226)">
        <path d="M19 37C7 24 8 7 24 3c14-3 26 7 25 22 11-10 28-8 35 5 8 16-4 34-22 32-6 14-26 20-38 9-9-8-10-22-5-34Z" fill="#ff7b43" />
        <path d="M27 57c14 8 29 8 43-2-4 21-36 25-43 2Z" fill="#fff4df" />
        <circle cx="35" cy="31" r="4" fill="#392d39" />
        <circle cx="60" cy="31" r="4" fill="#392d39" />
        <path d="m44 42 5 4 5-4" fill="none" stroke="#392d39" strokeLinecap="round" strokeWidth="3" />
        <path d="m19 11-9-9 2 22M72 12 84 4l-5 22" fill="#e85d31" stroke="#e85d31" strokeLinejoin="round" strokeWidth="8" />
      </g>

      <g transform="translate(254 159)">
        <path d="M16 0h82v39H16L0 19Z" fill="#8b572f" />
        <text x="52" y="27" textAnchor="middle" fill="#fff7d6" fontSize="20" fontWeight="900">1</text>
        <rect x="52" y="37" width="11" height="60" rx="5" fill="#694126" />
      </g>
      <g transform="translate(359 231) scale(.86)">
        <path d="M0 0h82l16 19-16 20H0Z" fill="#a66b35" />
        <text x="47" y="27" textAnchor="middle" fill="#fff7d6" fontSize="20" fontWeight="900">2</text>
        <rect x="37" y="37" width="11" height="64" rx="5" fill="#694126" />
      </g>
      <g transform="translate(433 296) scale(.72)">
        <path d="M16 0h82v39H16L0 19Z" fill="#bd7d3c" />
        <text x="53" y="27" textAnchor="middle" fill="#fff7d6" fontSize="20" fontWeight="900">3</text>
      </g>

      <g transform="translate(93 304)">
        <path d="M0 20Q15-4 30 20Z" fill="#ff615d" />
        <circle cx="10" cy="12" r="3" fill="#fff" />
        <circle cx="21" cy="10" r="3" fill="#fff" />
        <rect x="12" y="19" width="7" height="18" rx="3" fill="#fff4da" />
      </g>
      <g transform="translate(535 302) scale(.8)">
        <path d="M0 20Q15-4 30 20Z" fill="#ffd14d" />
        <circle cx="10" cy="12" r="3" fill="#fff" />
        <circle cx="21" cy="10" r="3" fill="#fff" />
        <rect x="12" y="19" width="7" height="18" rx="3" fill="#fff4da" />
      </g>
      {[[205, 99], [432, 93], [486, 170], [135, 183]].map(([x, y], index) => (
        <g className={`scene-twinkle scene-delay-${index % 2}`} key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle r="8" fill="#fff36e" opacity=".28" />
          <circle r="3.5" fill="#fffbd1" />
        </g>
      ))}
    </svg>
  );
}

function IslandScene() {
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="island-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#55d7f4" />
          <stop offset="1" stopColor="#d8f9ff" />
        </linearGradient>
        <linearGradient id="island-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#21b9e7" />
          <stop offset="1" stopColor="#087fc8" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" rx="34" fill="url(#island-sky)" />
      <circle className="scene-pulse" cx="95" cy="76" r="37" fill="#fff15e" />
      <g className="scene-cloud scene-delay-1" transform="translate(386 38)">
        <ellipse cx="71" cy="32" rx="67" ry="22" fill="#fff" opacity=".92" />
        <circle cx="40" cy="24" r="25" fill="#fff" />
        <circle cx="78" cy="17" r="31" fill="#fff" />
        <circle cx="112" cy="28" r="23" fill="#fff" />
      </g>
      <path d="M0 184Q63 170 126 184T252 184T378 184T504 184T640 184V360H0Z" fill="url(#island-sea)" />
      <path className="scene-drift" d="M0 215Q41 202 82 215T164 215T246 215T328 215T410 215T492 215T574 215T656 215" fill="none" stroke="#8ceaff" strokeLinecap="round" strokeWidth="8" opacity=".75" />
      <path d="M117 280c25-70 113-102 208-83 56 11 99 43 112 83Z" fill="#ffe77a" />
      <path d="M145 284c31-38 88-57 148-52 47 4 90 22 116 52Z" fill="#5bc65f" />

      <g className="scene-sway" transform="translate(177 105)">
        <path d="M59 168Q68 92 47 43" fill="none" stroke="#9a6335" strokeLinecap="round" strokeWidth="18" />
        <path d="M47 48Q7 21 5 57 23 65 48 53M48 47Q62 4 86 19 80 40 53 53M49 50Q88 35 98 64 76 72 52 56M46 49Q14 13 27 2 54 11 53 48" fill="#27a957" stroke="#178d46" strokeLinejoin="round" strokeWidth="4" />
        <circle cx="41" cy="55" r="7" fill="#8b522c" />
        <circle cx="55" cy="57" r="7" fill="#8b522c" />
      </g>

      <g className="scene-bob" transform="translate(448 122)">
        <ellipse cx="29" cy="31" rx="25" ry="29" fill="#ff6674" />
        <path d="M15 8 4-6Q25-3 30 13M37 10 51-4Q56 13 42 20" fill="#f14455" />
        <ellipse cx="18" cy="29" rx="7" ry="9" fill="#fff" />
        <ellipse cx="38" cy="29" rx="7" ry="9" fill="#fff" />
        <circle cx="20" cy="31" r="3" fill="#302a40" />
        <circle cx="36" cy="31" r="3" fill="#302a40" />
        <path d="m26 39 13 5-13 7Z" fill="#ffc64d" />
        <path d="M6 50-9 69M48 49l13 18" stroke="#2b91bd" strokeLinecap="round" strokeWidth="9" />
      </g>

      {[
        [482, 245, "2"],
        [420, 274, "4"],
        [355, 298, "6"],
        [287, 314, "8"],
      ].map(([x, y, value], index) => (
        <g className={`scene-float scene-delay-${index % 2}`} key={String(value)} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="8" rx="31" ry="13" fill="#b7f2ff" opacity=".65" />
          <circle r="25" fill="#fff7d1" stroke="#e5a74c" strokeWidth="5" />
          <text y="8" textAnchor="middle" fill="#1769ad" fontSize="25" fontWeight="900">{value}</text>
        </g>
      ))}

      <g transform="translate(99 246)">
        <rect x="0" y="29" width="70" height="45" rx="8" fill="#9a552f" />
        <path d="M-4 31Q35 0 74 31Z" fill="#f5c14c" stroke="#9a552f" strokeWidth="7" />
        <rect x="28" y="29" width="14" height="45" fill="#ffc949" />
        <circle className="scene-twinkle" cx="35" cy="50" r="8" fill="#fff28d" />
      </g>
      <g className="scene-drift" transform="translate(33 296)">
        <path d="M0 22Q25 1 49 22T98 22" fill="none" stroke="#d5f9ff" strokeLinecap="round" strokeWidth="7" />
      </g>
    </svg>
  );
}

function CityScene() {
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="city-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d8ff" />
          <stop offset="1" stopColor="#fff1d5" />
        </linearGradient>
        <linearGradient id="city-road" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#68718a" />
          <stop offset="1" stopColor="#47516d" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" rx="34" fill="url(#city-sky)" />
      <circle className="scene-pulse" cx="550" cy="62" r="30" fill="#ffe165" />
      <g className="scene-cloud" transform="translate(53 45)">
        <ellipse cx="58" cy="26" rx="55" ry="18" fill="#fff" opacity=".9" />
        <circle cx="34" cy="19" r="21" fill="#fff" />
        <circle cx="65" cy="12" r="25" fill="#fff" />
        <circle cx="91" cy="24" r="17" fill="#fff" />
      </g>
      <path d="M0 251Q98 221 185 242T355 236T514 232T640 244V360H0Z" fill="#83ca72" />

      <g transform="translate(41 116)">
        <rect x="0" y="44" width="94" height="119" rx="8" fill="#f58a6f" />
        <path d="m-8 46 55-45 55 45Z" fill="#d85d5d" />
        <rect x="36" y="101" width="25" height="62" rx="4" fill="#834b5a" />
        {[15, 59].map((x) => <rect key={x} x={x} y="65" width="21" height="25" rx="4" fill="#c8f3ff" stroke="#fff" strokeWidth="4" />)}
        <circle cx="48" cy="27" r="13" fill="#fff4bc" />
        <path d="M48 18v10l7 4" fill="none" stroke="#70424a" strokeLinecap="round" strokeWidth="3" />
      </g>
      <g transform="translate(180 88)">
        <rect x="0" y="58" width="146" height="146" rx="7" fill="#ffd96b" />
        <path d="M-9 61 73 8l82 53Z" fill="#6f70c7" />
        <rect x="55" y="132" width="38" height="72" rx="5" fill="#78624d" />
        {[18, 101].map((x) => <rect key={x} x={x} y="87" width="27" height="32" rx="4" fill="#9ee6f4" stroke="#fff" strokeWidth="5" />)}
        <rect x="38" y="54" width="70" height="22" rx="11" fill="#fff7d1" />
        <text x="73" y="70" textAnchor="middle" fill="#4c508d" fontSize="13" fontWeight="900">ŠKOLA</text>
      </g>
      <g transform="translate(374 113)">
        <rect x="0" y="42" width="108" height="133" rx="8" fill="#64b5d2" />
        <path d="M-5 44h118L54 2Z" fill="#3286ad" />
        <rect x="36" y="112" width="36" height="63" rx="5" fill="#455678" />
        {[14, 68].map((x) => <rect key={x} x={x} y="68" width="27" height="28" rx="4" fill="#d5f8ff" stroke="#fff" strokeWidth="4" />)}
        <text x="54" y="33" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="900">?</text>
      </g>
      <g transform="translate(520 137)">
        <rect x="0" y="29" width="85" height="112" rx="8" fill="#b98ee4" />
        <path d="m-5 30 47-29 48 29Z" fill="#7e5ab0" />
        {[13, 51].map((x) => <rect key={x} x={x} y="52" width="22" height="26" rx="4" fill="#e6f9ff" stroke="#fff" strokeWidth="4" />)}
        <rect x="29" y="93" width="28" height="48" rx="4" fill="#65547d" />
      </g>

      <path d="M0 289H640V360H0Z" fill="url(#city-road)" />
      <path d="M0 327H640" stroke="#fff4aa" strokeDasharray="31 25" strokeLinecap="round" strokeWidth="7" />
      <g className="scene-drive" transform="translate(169 283)">
        <rect x="0" y="0" width="125" height="49" rx="13" fill="#ff6b58" />
        <path d="M20 0 42-25h50l23 25Z" fill="#ff8b6e" />
        <path d="M46-19h20V-2H35ZM71-19h18l16 17H71Z" fill="#c9f4ff" />
        <circle cx="29" cy="47" r="14" fill="#30364b" /><circle cx="99" cy="47" r="14" fill="#30364b" />
        <circle cx="29" cy="47" r="6" fill="#b9c4d6" /><circle cx="99" cy="47" r="6" fill="#b9c4d6" />
      </g>

      <g className="scene-bob" transform="translate(335 64)">
        <path d="M17 29Q22 5 44 3t28 26q15 8 10 25-6 18-27 13-15 14-31 2-13-10-7-25-11-7 0-15Z" fill="#9b67d8" />
        <circle cx="34" cy="34" r="11" fill="#fff" /><circle cx="60" cy="34" r="11" fill="#fff" />
        <circle cx="37" cy="36" r="5" fill="#31304a" /><circle cx="57" cy="36" r="5" fill="#31304a" />
        <path d="m42 48 7 8 7-8" fill="#ffd25b" />
        <path d="m21 21-13-9 7 22M71 19l14-9-8 23" fill="#8151bc" stroke="#8151bc" strokeLinejoin="round" strokeWidth="7" />
      </g>
      {[[157, 119], [350, 159], [504, 109]].map(([x, y], index) => (
        <g className={`scene-twinkle scene-delay-${index % 2}`} key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="m0-10 3 7 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#fff16d" />
        </g>
      ))}
    </svg>
  );
}

function WorkshopScene() {
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="workshop-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#414883" />
          <stop offset="1" stopColor="#242951" />
        </linearGradient>
        <pattern id="workshop-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0v28" fill="none" stroke="#7d86c7" strokeWidth="2" opacity=".23" />
        </pattern>
      </defs>
      <rect width="640" height="360" rx="34" fill="url(#workshop-wall)" />
      <rect width="640" height="360" rx="34" fill="url(#workshop-grid)" />
      <path d="M0 281H640V360H0Z" fill="#313757" />
      <path d="M0 281H640" stroke="#a9b2ee" strokeWidth="5" opacity=".4" />

      <g transform="translate(51 57)">
        <rect width="155" height="119" rx="17" fill="#252a50" stroke="#747ec0" strokeWidth="5" />
        <path d="M20 90 51 62l25 15 37-45 24 22" fill="none" stroke="#6ee6d7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" />
        <circle className="scene-pulse" cx="113" cy="32" r="8" fill="#ffed69" />
        <circle cx="51" cy="62" r="7" fill="#ff7997" />
        <circle cx="76" cy="77" r="7" fill="#ffb253" />
      </g>

      <g className="scene-spin" transform="translate(535 85)">
        <path d="M0-41 13-28 32-31l4 18L51 0 36 13l-4 18-19-3L0 41l-13-13-19 3-4-18L-51 0l15-13 4-18 19 3Z" fill="#ffb451" />
        <circle r="20" fill="#5d477d" />
        <circle r="8" fill="#ffd987" />
      </g>
      <g className="scene-spin-reverse" transform="translate(485 143) scale(.65)">
        <path d="M0-41 13-28 32-31l4 18L51 0 36 13l-4 18-19-3L0 41l-13-13-19 3-4-18L-51 0l15-13 4-18 19 3Z" fill="#72e0d0" />
        <circle r="18" fill="#3b3f70" />
      </g>

      <g className="scene-bob" transform="translate(240 64)">
        <path d="M69 15V0M59 0h20" stroke="#f2d56f" strokeLinecap="round" strokeWidth="7" />
        <circle className="scene-twinkle" cx="69" cy="-5" r="7" fill="#fff176" />
        <rect x="14" y="19" width="110" height="87" rx="27" fill="#8fdce0" stroke="#d8ffff" strokeWidth="6" />
        <rect x="29" y="34" width="80" height="49" rx="18" fill="#354064" />
        <circle cx="51" cy="57" r="10" fill="#75f6d9" />
        <circle cx="87" cy="57" r="10" fill="#75f6d9" />
        <path d="M52 75Q69 88 87 75" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="5" />
        <rect x="29" y="103" width="80" height="87" rx="20" fill="#73bdcf" stroke="#d8ffff" strokeWidth="6" />
        <circle cx="69" cy="132" r="13" fill="#ffcf57" />
        <path d="m69 120 4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1Z" fill="#fff5ab" />
        <path d="M30 123-2 145M108 123l32 22" stroke="#8fdce0" strokeLinecap="round" strokeWidth="14" />
        <circle cx="-6" cy="149" r="13" fill="#ff7f8c" />
        <circle cx="144" cy="149" r="13" fill="#ff7f8c" />
        <path d="M49 188v35M89 188v35" stroke="#8fdce0" strokeLinecap="round" strokeWidth="17" />
        <path d="M34 224h31M74 224h31" stroke="#ffcf57" strokeLinecap="round" strokeWidth="14" />
      </g>

      <g transform="translate(32 223)">
        <rect x="0" y="20" width="170" height="43" rx="14" fill="#666e9e" />
        <circle className="scene-spin" cx="35" cy="42" r="14" fill="#222744" stroke="#aab5eb" strokeWidth="5" />
        <circle className="scene-spin" cx="85" cy="42" r="14" fill="#222744" stroke="#aab5eb" strokeWidth="5" />
        <circle className="scene-spin" cx="135" cy="42" r="14" fill="#222744" stroke="#aab5eb" strokeWidth="5" />
        <path className="scene-float" d="m71 1 18-16 19 16-7 23H78Z" fill="#ff7ea1" />
        <text x="90" y="10" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900">?</text>
      </g>

      <g transform="translate(459 221)">
        <rect width="147" height="76" rx="15" fill="#5b638f" stroke="#858fc4" strokeWidth="4" />
        <circle className="scene-pulse" cx="27" cy="26" r="11" fill="#74ebd6" />
        <circle className="scene-pulse scene-delay-1" cx="60" cy="26" r="11" fill="#ffcf57" />
        <circle cx="93" cy="26" r="11" fill="#ff7b91" />
        <path d="M18 56h110" stroke="#34395f" strokeLinecap="round" strokeWidth="10" />
        <path d="M45 50v12M78 50v12M111 50v12" stroke="#c2c9f0" strokeLinecap="round" strokeWidth="5" />
      </g>

      <g className="scene-float" transform="translate(208 251)">
        <path d="M0 16h17V0h20v16h17v20H37v17H17V36H0Z" fill="#ffcc58" />
      </g>
      <g className="scene-float scene-delay-1" transform="translate(402 36) rotate(16)">
        <path d="M0 16h17V0h20v16h17v20H37v17H17V36H0Z" fill="#ff7fa1" />
      </g>
      {[[229, 34], [447, 181], [126, 201]].map(([x, y], index) => (
        <g className={`scene-twinkle scene-delay-${index % 2}`} key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="m0-9 3 6 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#8ff7e5" />
        </g>
      ))}
    </svg>
  );
}

export function WorldScene({ world, compact = false }: WorldSceneProps) {
  const scenes: Record<WorldId, React.ReactNode> = {
    forest: <ForestScene />,
    island: <IslandScene />,
    city: <CityScene />,
    workshop: <WorkshopScene />,
  };

  return (
    <div className={`world-scene world-scene--${world}${compact ? " world-scene--compact" : ""}`}>
      {scenes[world]}
    </div>
  );
}
