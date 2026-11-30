// Little animated doodles that sit in the empty space at the bottom of a page.
// They are added by this script (not saved into index.html), and only show
// when the page has enough room, so they never cover any writing.

const D = 'class="ink draw" pathLength="1"';
const delay = s => `style="animation-delay:${s}s"`;

// a few footprints walking up a path to a tree
function footprints() {
  const steps = [[20, 100], [36, 90], [54, 86], [70, 74], [88, 70], [104, 60], [122, 56], [138, 45], [156, 42], [170, 32]];
  const feet = steps.map(([x, y], i) =>
    `<g transform="translate(${x} ${y}) rotate(60)"><ellipse class="step" style="--i:${i}" rx="3.4" ry="6"/></g>`
  ).join("");
  return {
    box: "0 0 200 120", min: 70, max: 130,
    svg: `${feet}
      <path ${D} d="M188 40 V30" ${delay(0.2)}/>
      <path class="ink draw moss" pathLength="1" d="M188 0 L178 14 H184 L174 30 H202 L192 14 H198 Z" ${delay(0.5)}/>`
  };
}

// a sprout in a pot, leaves swaying
function sprout() {
  return {
    box: "0 0 200 120", min: 80, max: 140,
    svg: `<path class="ink draw clay" pathLength="1" d="M76 92 H124 M80 92 L86 116 H114 L120 92"/>
      <path ${D} d="M100 92 C 100 78, 98 66, 100 50" ${delay(0.5)}/>
      <g class="sway">
        <path class="ink leaf" d="M100 70 C 88 66, 80 58, 82 50 C 92 52, 99 60, 100 70 Z"/>
        <path class="ink leaf" d="M100 58 C 110 52, 120 46, 122 38 C 112 36, 102 46, 100 58 Z"/>
      </g>`
  };
}

// an arrow nudging toward the next page
function nextArrow() {
  return {
    box: "0 0 200 100", min: 60, max: 110,
    svg: `<g class="nudge">
        <path ${D} d="M30 70 C 70 30, 120 30, 165 55"/>
        <path ${D} d="M150 40 L166 56 L146 64" ${delay(0.9)}/>
      </g>`
  };
}

// a heartbeat line
function heartbeat() {
  return {
    box: "0 0 200 60", min: 34, max: 70,
    svg: `<path class="ink clay pulse" pathLength="1" d="M5 32 H60 L70 32 L78 12 L88 52 L96 22 L102 32 H140 L146 26 L152 32 H195"/>`
  };
}

// a mug with steam
function coffee() {
  const steam = [85, 97, 109].map((x, i) =>
    `<path class="ink steam" style="animation-delay:${i * 0.6}s" d="M${x} 54 C ${x - 5} 46, ${x + 5} 40, ${x} 30"/>`
  ).join("");
  return {
    box: "0 0 200 125", min: 70, max: 130,
    svg: `<path class="ink draw" pathLength="1" d="M70 60 V105 Q70 115 80 115 H115 Q125 115 125 105 V60 Z" style="fill:var(--sand)"/>
      <path ${D} d="M125 70 C 142 70, 142 98, 125 98" ${delay(0.4)}/>
      <path ${D} d="M56 120 Q97 126 139 120" ${delay(0.6)}/>
      ${steam}`
  };
}

// two speech bubbles, one typing, one with a heart
function bubbles() {
  const dots = [58, 70, 82].map((x, i) =>
    `<circle class="dot" style="animation-delay:${i * 0.18}s" cx="${x}" cy="50" r="3"/>`
  ).join("");
  return {
    box: "0 0 200 120", min: 80, max: 140,
    svg: `<path ${D} d="M40 30 H100 Q110 30 110 40 V60 Q110 70 100 70 H58 L46 80 L48 70 H40 Q30 70 30 60 V40 Q30 30 40 30 Z"/>
      ${dots}
      <path ${D} ${delay(0.5)} d="M128 58 H178 Q188 58 188 68 V88 Q188 98 178 98 H170 L172 108 L160 98 H128 Q118 98 118 88 V68 Q118 58 128 58 Z"/>
      <g transform="translate(153 72)"><path class="beat" d="M0 4 C -6 -4, -14 2, 0 13 C 14 2, 6 -4, 0 4 Z"/></g>`
  };
}

// headphones with notes floating up
function headphones() {
  const note = (x, y, i) =>
    `<g transform="translate(${x} ${y})"><g class="float" style="animation-delay:${i * 0.9}s">
      <ellipse class="note-head" rx="4.5" ry="3.5" transform="rotate(-20)"/><path class="ink" d="M4 -1 V-18 L10 -15"/>
    </g></g>`;
  return {
    box: "0 0 200 110", min: 64, max: 120,
    svg: `<path ${D} d="M70 82 C 70 36, 130 36, 130 82"/>
      <rect class="ink cup" x="62" y="76" width="14" height="26" rx="5"/>
      <rect class="ink cup" x="124" y="76" width="14" height="26" rx="5"/>
      ${note(155, 72, 0)}${note(40, 66, 1)}${note(168, 48, 2)}`
  };
}

// a Rubik's cube that scrambles itself, then solves
function cube() {
  const faces = [
    { o: [60, 40], u: [40 / 3, -20 / 3], v: [40 / 3, 20 / 3], solved: "#e8b04a" },
    { o: [60, 40], u: [40 / 3, 20 / 3], v: [0, 15], solved: "#c9563c" },
    { o: [100, 60], u: [40 / 3, -20 / 3], v: [0, 15], solved: "#4f8a5a" }
  ];
  let stickers = "";
  faces.forEach((f, fi) => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const corner = (a, b) => [f.o[0] + a * f.u[0] + b * f.v[0], f.o[1] + a * f.u[1] + b * f.v[1]];
        const pts = [corner(i + 0.1, j + 0.1), corner(i + 0.9, j + 0.1), corner(i + 0.9, j + 0.9), corner(i + 0.1, j + 0.9)];
        stickers += `<polygon class="sticker" data-face="${fi}" points="${pts.map(p => p.join(",")).join(" ")}" style="fill:${f.solved}"/>`;
      }
    }
  });
  const sparkle = (x, y) => `<path class="ink sparkle" d="M${x} ${y - 7} V${y + 7} M${x - 7} ${y} H${x + 7}"/>`;
  return {
    box: "0 0 200 115", min: 80, max: 140,
    svg: `<g class="wobble">
        <path class="ink" d="M60 40 L100 20 L140 40 L100 60 Z M60 40 V85 L100 105 V60 M140 40 V85 L100 105" style="fill:#2e2923"/>
        ${stickers}
      </g>${sparkle(40, 30)}${sparkle(160, 24)}${sparkle(158, 92)}`,
    init(svg) {
      const colors = ["#e8b04a", "#c9563c", "#4f8a5a", "#3f6e9a", "#f4efe6", "#d98a3d"];
      const solved = faces.map(f => f.solved);
      const all = Array.from(svg.querySelectorAll(".sticker"));
      let tick = 0;
      const id = setInterval(() => {
        tick = (tick + 1) % 16;
        if (tick < 11) {
          svg.classList.remove("solved");
          for (let k = 0; k < 4; k++) {
            all[Math.floor(Math.random() * all.length)].style.fill = colors[Math.floor(Math.random() * colors.length)];
          }
        } else if (tick === 11) {
          all.forEach(s => { s.style.fill = solved[s.dataset.face]; });
          svg.classList.add("solved");
        }
      }, 450);
      return () => clearInterval(id);
    }
  };
}

// a sun rising behind mountains, with birds
function mountains() {
  return {
    box: "0 0 200 120", min: 80, max: 140,
    svg: `<g class="rise"><circle cx="128" cy="30" r="14" class="ink sun"/></g>
      <path class="ink draw" pathLength="1" style="fill:var(--paper)" d="M10 112 L60 52 L80 74 L110 36 L150 86 L165 72 L195 112 Z"/>
      <path ${D} ${delay(0.8)} d="M52 62 L60 52 L68 61 M102 46 L110 36 L118 46"/>
      ${bird(40, 30, 0)}${bird(62, 22, 0.3)}`
  };
}

function bird(x, y, d) {
  return `<g transform="translate(${x} ${y})"><g class="drift" style="animation-delay:${d}s">
    <path class="ink flap" style="animation-delay:${d}s" d="M-8 0 Q -4 -5 0 0 Q 4 -5 8 0"/></g></g>`;
}

// a coin dropping into a jar
function jar() {
  return {
    box: "0 0 200 125", min: 70, max: 130,
    svg: `<g class="drop"><circle cx="100" cy="14" r="9" class="ink coin"/><path class="ink" d="M100 9 V19"/></g>
      <path ${D} d="M70 52 V108 Q70 118 80 118 H120 Q130 118 130 108 V52"/>
      <rect class="ink" x="65" y="40" width="70" height="12" rx="3" style="fill:var(--paper)"/>
      <path class="ink" d="M90 46 H110"/>
      <ellipse class="ink coin" cx="88" cy="110" rx="10" ry="4"/><ellipse class="ink coin" cx="110" cy="111" rx="10" ry="4"/><ellipse class="ink coin" cx="99" cy="104" rx="10" ry="4"/>`
  };
}

// a phone that is asleep
function phone() {
  const z = (x, y, s, i) =>
    `<g transform="translate(${x} ${y})"><text class="zzz" style="font-size:${s}px;animation-delay:${i * 0.7}s">z</text></g>`;
  return {
    box: "0 0 200 120", min: 70, max: 130,
    svg: `<rect ${D} x="78" y="34" width="44" height="78" rx="8"/>
      <path class="ink" d="M94 40 H106"/>
      <path class="ink moon" d="M106 62 A12 12 0 1 1 94 82 A10 10 0 0 0 106 62 Z"/>
      ${z(128, 40, 18, 0)}${z(142, 26, 22, 1)}${z(158, 12, 26, 2)}`
  };
}

// a sunset over a rooftop line, with birds
function sunset() {
  const rays = [-60, -30, 0, 30, 60].map(a =>
    `<path class="ink ray" transform="rotate(${a} 100 88)" d="M100 46 V36"/>`
  ).join("");
  return {
    box: "0 0 200 100", min: 56, max: 110,
    svg: `<path class="ink sun" d="M70 88 A30 30 0 0 1 130 88 Z"/>
      ${rays}
      <path ${D} d="M10 88 H190"/>
      ${bird(150, 40, 0)}${bird(168, 30, 0.4)}`
  };
}

// a pencil writing a squiggle
function pencil() {
  const p = "M20 80 C 40 50, 60 110, 80 80 S 120 50, 140 80 S 170 100, 185 70";
  return {
    box: "0 0 200 115", min: 70, max: 130,
    svg: `<path class="ink" pathLength="1" d="${p}" stroke-dasharray="1" stroke-dashoffset="1">
        <animate attributeName="stroke-dashoffset" values="1;0;0;1" keyTimes="0;0.6;0.9;1" dur="4s" repeatCount="indefinite"/>
      </path>
      <g>
        <animateMotion path="${p}" keyPoints="0;1;1;0" keyTimes="0;0.6;0.9;1" calcMode="linear" dur="4s" repeatCount="indefinite"/>
        <g transform="rotate(-40)">
          <path class="ink" d="M0 0 L7 -4 H34 V4 H7 Z" style="fill:var(--sand)"/>
          <path class="ink" d="M34 -4 H41 V4 H34" style="fill:var(--clay)"/>
          <path d="M0 0 L3 -1.7 V1.7 Z" style="fill:var(--ink)"/>
        </g>
      </g>`
  };
}

// a laptop typing, with a heart popping up
function laptop() {
  const lines = [[70, 42, 40], [70, 52, 28], [70, 62, 46]].map(([x, y, w], i) =>
    `<path class="ink typing" pathLength="1" style="animation-delay:${i * 0.8}s" d="M${x} ${y} H${x + w}"/>`
  ).join("");
  return {
    box: "0 0 200 115", min: 70, max: 140,
    svg: `<rect ${D} x="60" y="30" width="80" height="52" rx="4"/>
      <path ${D} ${delay(0.4)} d="M45 88 H155 L148 98 H52 Z"/>
      ${lines}
      <rect class="cursor" x="118" y="58" width="2.5" height="8"/>
      <g transform="translate(150 26)"><path class="pop" d="M0 4 C -6 -4, -14 2, 0 13 C 14 2, 6 -4, 0 4 Z"/></g>`
  };
}

// which doodle goes on which page: [left page, right page]
const DOODLES = {
  start: [sprout, nextArrow],
  physical: [heartbeat, heartbeat],
  professional: [coffee, null],
  relational: [bubbles, null],
  emotional: [headphones, null],
  psychological: [cube, null],
  spiritual: [mountains, null],
  margins: [jar, phone],
  thread: [footprints, sunset],
  journal: [pencil, null],
  letter: [sprout, null],
  making: [laptop, null]
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let cleanups = [];

function freeSpaceAtBottom(page) {
  const top = page.getBoundingClientRect().top;
  let bottom = 0;
  Array.from(page.children).forEach(child => {
    if (child.classList.contains("doodle") || child.offsetParent === null) return;
    bottom = Math.max(bottom, child.getBoundingClientRect().bottom - top);
  });
  return page.clientHeight - bottom;
}

function placeDoodles() {
  cleanups.forEach(fn => fn());
  cleanups = [];
  document.querySelectorAll(".doodle").forEach(d => d.remove());

  const spread = document.querySelector(".spread.active");
  if (!spread || window.innerWidth <= 760) return;
  const makers = DOODLES[spread.id];
  if (!makers) return;

  spread.querySelectorAll(".page").forEach((page, side) => {
    const make = makers[side];
    if (!make) return;
    const doodle = make();
    const free = freeSpaceAtBottom(page) - 28; // keep a gap above and below
    const height = Math.min(doodle.max, free);
    if (height < doodle.min) return;

    const box = document.createElement("div");
    box.className = "doodle";
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = `<svg viewBox="${doodle.box}" style="height:${height}px">${doodle.svg}</svg>`;
    page.appendChild(box);
    const svg = box.querySelector("svg");
    if (reduceMotion) {
      svg.querySelectorAll("animate, animateMotion").forEach(a => a.remove());
    } else if (doodle.init) {
      cleanups.push(doodle.init(svg));
    }
  });
}

// redraw on every page turn, so the doodles draw themselves in again
const turnWatcher = new MutationObserver(() => requestAnimationFrame(placeDoodles));
document.querySelectorAll(".spread").forEach(s => turnWatcher.observe(s, { attributeFilter: ["class"] }));

let resizeTimer = null;
function placeSoon() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(placeDoodles, 250);
}
window.addEventListener("resize", placeSoon);
document.addEventListener("input", placeSoon);
if (document.fonts) document.fonts.ready.then(placeDoodles);
placeDoodles();
