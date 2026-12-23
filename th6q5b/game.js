const solution = [
  [2, 1, 4, 3],
  [1, 3, 2, 4],
  [3, 4, 1, 2],
  [4, 2, 3, 1],
];

const clues = {
  top: { 0: 3 },
  bottom: { 1: 2 },
  left: { 1: 3 },
  right: { 0: 2 },
};

const board = document.getElementById("board");
const status = document.getElementById("status");
const checkButton = document.getElementById("check");
const cells = [];
let solved = false;

function filled() {
  return cells.every((cell) => /^[1-4]$/.test(cell.value));
}

function correct() {
  return cells.every((cell, i) => Number(cell.value) === solution[Math.floor(i / 4)][i % 4]);
}

function win() {
  if (solved) return;
  solved = true;
  cells.forEach((cell) => { cell.readOnly = true; });
  checkButton.hidden = true;
  status.textContent = "Gratulacje!";
  document.getElementById("reward").hidden = false;

  new QRCode(document.getElementById("qrcode"), {
    text: "https://youtube.com/shorts/QeYjFrt1BRg",
    width: 200,
    height: 200,
    correctLevel: QRCode.CorrectLevel.M,
  });
}

function check() {
  if (solved) return;
  if (!filled()) status.textContent = "Wpisz wszystkie liczby.";
  else if (correct()) win();
  else status.textContent = "Źle, spróbuj jeszcze raz.";
}

for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    const input = document.createElement("input");
    input.inputMode = "numeric";
    input.setAttribute("aria-label", `Wiersz ${r + 1}, kolumna ${c + 1}`);
    input.style.gridRow = r + 2;
    input.style.gridColumn = c + 2;
    input.onfocus = () => input.select();
    input.oninput = () => {
      input.value = input.value.replace(/[^1-4]/g, "").slice(-1);
      status.textContent = "";
      if (filled() && correct()) win();
    };
    input.onkeydown = (event) => {
      const moves = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      const move = moves[event.key];
      if (!move) return;
      event.preventDefault();
      const nextRow = r + move[0];
      const nextCol = c + move[1];
      if (nextRow >= 0 && nextRow < 4 && nextCol >= 0 && nextCol < 4) {
        cells[nextRow * 4 + nextCol].focus();
      }
    };
    board.append(input);
    cells.push(input);
  }
}

for (const side in clues) {
  for (const index in clues[side]) {
    const i = Number(index);
    const clue = document.createElement("div");
    clue.className = "clue";
    clue.textContent = clues[side][index];

    const position = {
      top: [1, i + 2],
      bottom: [6, i + 2],
      left: [i + 2, 1],
      right: [i + 2, 6],
    }[side];

    [clue.style.gridRow, clue.style.gridColumn] = position;
    board.append(clue);
  }
}

checkButton.onclick = check;
