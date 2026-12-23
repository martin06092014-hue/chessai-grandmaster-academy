const trainers = [
  { name: "GitHub Copilot", rating: 1850, role: "Tactical Assistant AI", detail: "Tactics & Combinations", icon: "♘", quote: "Executing optimal move in O(1) time. Let us slice through their defense." },
  { name: "Claude", rating: 1920, role: "Strategic Sage AI", detail: "Positional Chess & Endgame", icon: "♛", quote: "Every square tells a story. Let us build a fortress of immaculate harmony." },
  { name: "ChatGPT", rating: 1900, role: "Adaptive Grandmaster", detail: "Balanced Play & Explanation", icon: "♜", quote: "Chess is a dialogue between two minds. What shall your next sentence be?" },
  { name: "Gemini", rating: 2000, role: "Omniscient Visionary AI", detail: "Brilliant Attacks & Creativity", icon: "♞", quote: "I see a thousand branches ahead. Dare to take the sacrificial leap?" },
  { name: "Verity", rating: 1950, role: "Curious Companion AI", detail: "Traps & Surprises", icon: "♝", quote: "I am so glad you chose me. You will not want another trainer, right?" },
  { name: "Patricio", rating: 400, role: "Principiante", detail: "Primeros pasos", icon: "♟", quote: "Yo muevo esta... y a ver qué pasa." },
  { name: "Levvy", rating: 1200, role: "Intermedio", detail: "Nivel intermedio", icon: "♙", quote: "Desarrolla tus piezas y vigila las capturas." }
];

const icons = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟"
};

const initialBoard = [
  ["br","bn","bb","bq","bk","bb","bn","br"],
  ["bp","bp","bp","bp","bp","bp","bp","bp"],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ["wp","wp","wp","wp","wp","wp","wp","wp"],
  ["wr","wn","wb","wq","wk","wb","wn","wr"]
];

let board = structuredClone(initialBoard);
let turn = "w";
let selected = null;
let selectedTrainer = 1;
let busy = false;

const boardElement = document.querySelector("#board");
const trainerList = document.querySelector("#trainerList");
const turnLabel = document.querySelector("#turnLabel");
const statusText = document.querySelector("#statusText");
const statusPiece = document.querySelector("#statusPiece");
const playerName = document.querySelector("#playerName");
const profileName = document.querySelector("#profileName");

function renderTrainerCards() {
  trainerList.innerHTML = "";
  trainers.forEach((trainer, index) => {
    const button = document.createElement("button");
    button.className = `trainer-card${index === selectedTrainer ? " active" : ""}`;
    button.type = "button";
    button.setAttribute("aria-pressed", index === selectedTrainer ? "true" : "false");
    button.innerHTML = `
      <span class="trainer-avatar">${trainer.icon}</span>
      <span class="trainer-copy">
        <strong>${trainer.name}</strong>
        <span>${trainer.role} · ${trainer.detail}</span>
      </span>
      <span class="rating">${trainer.rating}</span>
    `;
    button.addEventListener("click", () => selectTrainer(index));
    trainerList.appendChild(button);
  });
}

function selectTrainer(index) {
  selectedTrainer = index;
  selected = null;
  renderTrainerCards();
  const trainer = trainers[index];
  document.querySelector("#matchTitle").textContent = `vs ${trainer.name}`;
  statusText.textContent = trainer.quote;
}

function inBounds(row, column) {
  return row >= 0 && row < 8 && column >= 0 && column < 8;
}

function isOwnPiece(piece, color) {
  return piece && piece[0] === color;
}

function enemyPiece(piece, color) {
  return piece && piece[0] !== color;
}

function slidingMoves(row, column, piece, directions) {
  const moves = [];
  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = column + dc;
    while (inBounds(r, c)) {
      if (!board[r][c]) {
        moves.push([r, c]);
      } else {
        if (enemyPiece(board[r][c], piece[0])) moves.push([r, c]);
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return moves;
}

function legalMoves(row, column) {
  const piece = board[row][column];
  if (!piece) return [];
  const color = piece[0];
  const type = piece[1];

  if (type === "r") return slidingMoves(row, column, piece, [[1,0],[-1,0],[0,1],[0,-1]]);
  if (type === "b") return slidingMoves(row, column, piece, [[1,1],[1,-1],[-1,1],[-1,-1]]);
  if (type === "q") return slidingMoves(row, column, piece, [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);
  if (type === "k") return [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
    .map(([dr,dc]) => [row+dr,column+dc])
    .filter(([r,c]) => inBounds(r,c) && !isOwnPiece(board[r][c], color));
  if (type === "n") return [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]]
    .map(([dr,dc]) => [row+dr,column+dc])
    .filter(([r,c]) => inBounds(r,c) && !isOwnPiece(board[r][c], color));
  if (type === "p") {
    const moves = [];
    const direction = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    const r1 = row + direction;
    if (inBounds(r1, column) && !board[r1][column]) {
      moves.push([r1, column]);
      const r2 = row + direction * 2;
      if (row === startRow && !board[r2][column]) moves.push([r2, column]);
    }
    for (const dc of [-1,1]) {
      const r = row + direction;
      const c = column + dc;
      if (inBounds(r,c) && enemyPiece(board[r][c], color)) moves.push([r,c]);
    }
    return moves;
  }
  return [];
}

function renderBoard() {
  boardElement.innerHTML = "";
  const moves = selected ? legalMoves(selected.row, selected.column) : [];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const square = document.createElement("button");
      const piece = board[row][column];
      square.type = "button";
      square.className = `square ${(row + column) % 2 ? "dark" : "light"}`;
      square.setAttribute("role", "gridcell");
      square.setAttribute("aria-label", `${piece ? icons[piece] + " " : ""}${String.fromCharCode(97 + column)}${8 - row}`);
      if (selected && selected.row === row && selected.column === column) square.classList.add("selected");
      if (moves.some(([r,c]) => r === row && c === column)) square.classList.add(piece ? "capture" : "legal");
      square.textContent = piece ? icons[piece] : "";
      square.addEventListener("click", () => handleSquare(row, column));
      boardElement.appendChild(square);
    }
  }
  turnLabel.textContent = turn === "w" ? "White to move" : "Black to move";
  statusPiece.textContent = turn === "w" ? "♙" : "♟";
  if (!busy && statusText.textContent === "Calculating...") statusText.textContent = "Choose a piece";
}

function handleSquare(row, column) {
  if (busy || turn !== "w") return;
  const piece = board[row][column];

  if (selected) {
    const moves = legalMoves(selected.row, selected.column);
    if (moves.some(([r,c]) => r === row && c === column)) {
      board[row][column] = board[selected.row][selected.column];
      board[selected.row][selected.column] = null;
      if (board[row][column][1] === "p" && (row === 0 || row === 7)) board[row][column] = board[row][column][0] + "q";
      selected = null;
      turn = "b";
      busy = true;
      statusText.textContent = "Calculating...";
      renderBoard();
      window.setTimeout(makeAiMove, 520);
      return;
    }
  }

  if (isOwnPiece(piece, turn)) {
    selected = { row, column };
    const moves = legalMoves(row, column);
    statusText.textContent = moves.length ? "Choose a destination" : "No available moves";
  } else {
    selected = null;
    statusText.textContent = "Choose a piece";
  }
  renderBoard();
}

function makeAiMove() {
  const candidates = [];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const piece = board[row][column];
      if (isOwnPiece(piece, "b")) {
        for (const [toRow, toColumn] of legalMoves(row, column)) {
          candidates.push({ from: [row,column], to: [toRow,toColumn] });
        }
      }
    }
  }

  if (!candidates.length) {
    turn = "w";
    statusText.textContent = "No moves available";
    busy = false;
    renderBoard();
    return;
  }

  const captures = candidates.filter(({to}) => board[to[0]][to[1]]);
  const pool = captures.length ? captures : candidates;
  const move = pool[Math.floor(Math.random() * pool.length)];
  const [fromRow, fromColumn] = move.from;
  const [toRow, toColumn] = move.to;
  board[toRow][toColumn] = board[fromRow][fromColumn];
  board[fromRow][fromColumn] = null;
  if (board[toRow][toColumn][1] === "p" && toRow === 7) board[toRow][toColumn] = "bq";

  turn = "w";
  busy = false;
  statusText.textContent = trainers[selectedTrainer].quote;
  renderBoard();
}

playerName.addEventListener("input", () => {
  const name = playerName.value.trim() || "Grandmaster Novice";
  profileName.textContent = name;
  localStorage.setItem("chessai-player-name", name);
});

document.querySelector("#resetButton").addEventListener("click", () => {
  board = structuredClone(initialBoard);
  turn = "w";
  selected = null;
  busy = false;
  statusText.textContent = "Choose a piece";
  renderBoard();
});

const savedName = localStorage.getItem("chessai-player-name");
if (savedName) {
  playerName.value = savedName;
  profileName.textContent = savedName;
}

renderTrainerCards();
selectTrainer(1);
renderBoard();
