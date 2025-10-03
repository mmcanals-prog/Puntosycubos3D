const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const size = 5; // 5x5 puntos → 4x4 cuadrados
const spacing = canvas.width / (size + 1);
const dots = [];
const lines = {};
const squares = {};
let currentPlayer = "A";
let score = { A: 0, B: 0 };

document.getElementById("turn").textContent = `Turno: Jugador ${currentPlayer}`;

// Dibujar puntos
for (let i = 1; i <= size; i++) {
  for (let j = 1; j <= size; j++) {
    const x = i * spacing;
    const y = j * spacing;
    dots.push({ x, y });
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
  }
}

// Detectar clics
canvas.addEventListener("click", e => {
  const { offsetX, offsetY } = e;
  const threshold = 20;

  for (let a of dots) {
    for (let b of dots) {
      if (a === b) continue;

      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      const dist = Math.hypot(a.x - b.x, a.y - b.y);

      if ((dx === spacing && dy === 0) || (dy === spacing && dx === 0)) {
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;

        if (Math.abs(offsetX - midX) < threshold && Math.abs(offsetY - midY) < threshold) {
          const key = `${a.x},${a.y}-${b.x},${b.y}`;
          const revKey = `${b.x},${b.y}-${a.x},${a.y}`;
          if (!lines[key] && !lines[revKey]) {
            lines[key] = currentPlayer;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = currentPlayer === "A" ? "red" : "blue";
            ctx.lineWidth = 3;
            ctx.stroke();

            const completed = checkSquares();
            if (completed === 0) {
              currentPlayer = currentPlayer === "A" ? "B" : "A";
              document.getElementById("turn").textContent = `Turno: Jugador ${currentPlayer}`;
            } else {
              score[currentPlayer] += completed;
              document.getElementById("score").textContent = `A: ${score.A} | B: ${score.B}`;
            }
            return;
          }
        }
      }
    }
  }
});

function checkSquares() {
  let completed = 0;

  for (let i = 1; i < size; i++) {
    for (let j = 1; j < size; j++) {
      const top = `${i * spacing},${j * spacing}-${(i + 1) * spacing},${j * spacing}`;
      const bottom = `${i * spacing},${(j + 1) * spacing}-${(i + 1) * spacing},${(j + 1) * spacing}`;
      const left = `${i * spacing},${j * spacing}-${i * spacing},${(j + 1) * spacing}`;
      const right = `${(i + 1) * spacing},${j * spacing}-${(i + 1) * spacing},${(j + 1) * spacing}`;
      const squareKey = `${i},${j}`;

      if (!squares[squareKey] &&
          (lines[top] || lines[top.split("-").reverse().join("-")]) &&
          (lines[bottom] || lines[bottom.split("-").reverse().join("-")]) &&
          (lines[left] || lines[left.split("-").reverse().join("-")]) &&
          (lines[right] || lines[right.split("-").reverse().join("-")])) {
        squares[squareKey] = currentPlayer;
        ctx.fillStyle = currentPlayer === "A" ? "rgba(255,0,0,0.3)" : "rgba(0,0,255,0.3)";
        ctx.fillRect(i * spacing + 5, j * spacing + 5, spacing - 10, spacing - 10);
        completed++;
      }
    }
  }

  return completed;
}
