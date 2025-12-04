

const grilleInitiale = [[5,3,0,0,7,0,0,0,0], [1,0,0,1,9,5,0,0,0],
 [4,0,0,1,9,5,0,0,0], [4,0,0,1,9,5,0,0,0], 
 [4,0,0,1,9,5,0,0,0], [4,0,0,1,9,5,0,0,0],
 [4,0,0,1,9,5,0,0,0], [4,0,0,1,9,5,0,0,0], [4,0,0,1,9,5,0,0,0]]


const sudoku = document.getElementById("sudoku-grid");

//Check if cell is valid
function isValidPlacement(cells, index, num) {
  const row = Math.floor(index / 9);
  const col = index % 9;

  for (let c = 0; c < 9; c++) {
    if (cells[row * 9 + c]?.value == num) return false;
  }

  for (let r = 0; r < 9; r++) {
    if (cells[r * 9 + col]?.value == num) return false;
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (cells[(boxRow + r) * 9 + (boxCol + c)]?.value == num) return false;
    }
  }

  return true;
}

//Build
const cells = [];
for (let i = 0; i < 81; i++) {
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 1;
  input.className = "cell";

  if (Math.random() < 0.2) {
    let validNums = [];
    for (let n = 1; n <= 9; n++) {
      if (isValidPlacement(cells, i, n)) {
        validNums.push(n);
      }
    }

    if (validNums.length > 0) {
      const randomNum = validNums[Math.floor(Math.random() * validNums.length)];
      input.value = randomNum;
      input.disabled = true;
      input.classList.add("prefilled");
    }
  }

  sudoku.appendChild(input);
  cells.push(input);
}


//Animated stars background
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const stars = [];
const numStars = 200;

for (let i = 0; i < numStars; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.5,
    alpha: Math.random(),
    delta: Math.random() * 0.02 + 0.01
  });
}

function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let star of stars) {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
    ctx.fill();
    star.alpha += star.delta;
    if (star.alpha <= 0 || star.alpha >= 1) star.delta = -star.delta;
  }
  requestAnimationFrame(drawStars);
}
drawStars();