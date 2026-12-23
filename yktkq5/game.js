const N = 4, S = 100, P = 20;
const COLORS = ["#2563eb", "#dc2626"];

const board = document.getElementById("board");
const status = document.getElementById("status");
const reward = document.getElementById("reward");

const E = [], B = [], id = {};
for (let y = 0; y <= N; y++) {
  for (let x = 0; x <= N; x++) {
    if (x < N) { id[`h${x},${y}`] = E.length; E.push([x, y, x + 1, y]); }
    if (y < N) { id[`v${x},${y}`] = E.length; E.push([x, y, x, y + 1]); }
  }
}
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    B.push({
      x, y,
      e: [id[`h${x},${y}`], id[`h${x},${y + 1}`], id[`v${x},${y}`], id[`v${x + 1},${y}`]],
    });
  }
}

const near = E.map(() => []);
B.forEach((box, b) => box.e.forEach((e) => near[e].push(b)));

let edges, boxes, turn, game = 0, last = -1;

const sides = (b, ed) => B[b].e.filter((e) => ed[e] !== null).length;
const free = (ed) => ed.map((v, i) => v === null ? i : -1).filter((i) => i >= 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Ile kwadratów może zgarnąć przeciwnik po narysowaniu kreski i.
function cost(i) {
  const ed = edges.slice();
  ed[i] = 0;
  let n = 0, found = true;
  while (found) {
    found = false;
    for (let b = 0; b < B.length; b++) {
      if (sides(b, ed) === 3) {
        const j = B[b].e.find((e) => ed[e] === null);
        ed[j] = 0;
        n += near[j].filter((t) => sides(t, ed) === 4).length;
        found = true;
      }
    }
  }
  return n;
}

function botMove() {
  const f = free(edges);
  const win = f.filter((i) => near[i].some((b) => sides(b, edges) === 3));
  if (win.length) return pick(win);

  const safe = f.filter((i) => near[i].every((b) => sides(b, edges) < 2));
  if (safe.length) return pick(safe);

  const costs = f.map(cost);
  const min = Math.min(...costs);
  return pick(f.filter((_, k) => costs[k] === min));
}

function scheduleBot() {
  const current = game;
  setTimeout(() => {
    if (current !== game || turn !== 1 || free(edges).length === 0) return;
    play(botMove());
  }, 400);
}

function play(i) {
  if (edges[i] !== null) return;

  edges[i] = turn;
  last = i;

  let scored = false;
  for (const b of near[i]) {
    if (sides(b, edges) === 4) {
      boxes[b] = turn;
      scored = true;
    }
  }

  if (!scored) turn = 1 - turn;
  draw();

  if (free(edges).length === 0) return;
  if (turn === 1) scheduleBot();
}

function draw() {
  const pos = (v) => P + v * S;
  let html = "";

  B.forEach((box, b) => {
    if (boxes[b] !== null) {
      html += `<rect x="${pos(box.x)}" y="${pos(box.y)}" width="${S}" height="${S}" fill="${COLORS[boxes[b]]}" opacity=".3"/>`;
    }
  });

  E.forEach(([x1, y1, x2, y2], i) => {
    const at = `x1="${pos(x1)}" y1="${pos(y1)}" x2="${pos(x2)}" y2="${pos(y2)}"`;
    const v = edges[i];
    const style = v === null ? "" : ` style="stroke:${COLORS[v]};stroke-width:${i === last ? 12 : 8}"`;
    html += `<g data-i="${i}"><line class="edge${v === null ? " free" : ""}" ${at}${style}/><line class="hit" ${at}/></g>`;
  });

  for (let y = 0; y <= N; y++) {
    for (let x = 0; x <= N; x++) {
      html += `<circle cx="${pos(x)}" cy="${pos(y)}" r="8" fill="#222"/>`;
    }
  }

  board.innerHTML = html;

  const me = boxes.filter((v) => v === 0).length;
  const bot = boxes.filter((v) => v === 1).length;
  const finished = free(edges).length === 0;
  let message;

  if (finished) {
    if (me > bot) message = "Wygrałeś!";
    else if (me < bot) message = "Robot wygrał";
    else message = "Remis";
  } else {
    message = turn === 0 ? "Twój ruch" : "Robot myśli…";
  }

  reward.hidden = !(finished && me > bot);
  status.textContent = `Ty ${me} : ${bot} Robot. ${message}`;
}

function reset() {
  game++;
  edges = Array(E.length).fill(null);
  boxes = Array(B.length).fill(null);
  turn = 0;
  last = -1;
  reward.hidden = true;
  draw();
}

board.addEventListener("click", (event) => {
  const g = event.target.closest("g[data-i]");
  if (g && turn === 0) play(Number(g.dataset.i));
});

document.getElementById("new").addEventListener("click", reset);
reset();
