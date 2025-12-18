//=====================================================================================
// For the Sudoku itself
//=====================================================================================

const sudoku = document.getElementById("sudoku-grid");

// Checks number following sudoku rules
function isValidPlacement(cells, index, num) {
  const row = Math.floor(index / 9);
  const col = index % 9;

  // Check duplicate for the row
  for (let c = 0; c < 9; c++) {
    if (c !== col && cells[row * 9 + c]?.value == num) return false;
  }

  // Check duplicate for the column
  for (let r = 0; r < 9; r++) {
    if (r !== row && cells[r * 9 + col]?.value == num) return false;
  }

  // Check duplicate for the 3X3 box
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const checkRow = boxRow + r;
      const checkCol = boxCol + c;
      if ((checkRow !== row || checkCol !== col) && 
          cells[checkRow * 9 + checkCol]?.value == num) return false;
    }
  }

  return true;
}

// Create a complete valid Sudoku grid
function generateCompleteSudoku() {
  const grid = Array(9).fill(0).map(() => Array(9).fill(0));
  
  // Helper
  function isValidForGenerator(grid, row, col, num) {
    for (let x = 0; x < 9; x++) {
      if (grid[row][x] === num) return false;
    }
    for (let x = 0; x < 9; x++) {
      if (grid[x][col] === num) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[boxRow + i][boxCol + j] === num) return false;
      }
    }
    return true;
  }
  
  // Random numbers until solution
  function fillGrid(grid) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5); // /!\
          for (let num of numbers) {
            if (isValidForGenerator(grid, row, col, num)) {
              grid[row][col] = num;
              if (fillGrid(grid)) {
                return true;
              }
              grid[row][col] = 0; // /!\
            }
          }
          return false;
        }
      }
    }
    return true;
  }
  
  fillGrid(grid);
  return grid;
}

// Remove numbers for the puzzle
function createPuzzle(grid, difficulty = 40) {
  const puzzle = grid.map(row => [...row]);
  let cellsToRemove = difficulty;
  
  while (cellsToRemove > 0) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    
    if (puzzle[row][col] !== 0) {
      puzzle[row][col] = 0;
      cellsToRemove--;
    }
  }
  
  return puzzle;
}

// Create the grid with input cells
const cells = [];
const completedGrid = generateCompleteSudoku(); // FULL SOLUTION
const puzzleGrid = createPuzzle(completedGrid, 40); // PUZZLE
let originalPuzzle = puzzleGrid.map(row => [...row]); // ORIGINAL

// Create 9x9 cells so 81
for (let i = 0; i < 81; i++) {
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 1;
  input.className = "cell";

  const row = Math.floor(i / 9);
  const col = i % 9;
  
  // Greyed cells from ORIGINAL puzzle
  if (puzzleGrid[row][col] !== 0) {
    input.value = puzzleGrid[row][col];
    input.disabled = true;
    input.classList.add("prefilled");
  }

  sudoku.appendChild(input);
  cells.push(input);
}

// Overlays
function showOverlay(message) {
  document.getElementById("popup-message").innerText = message;
  document.getElementById("overlay").style.display = "flex";
  
  // Reset popup to auto height when showing new message
  const popup = document.querySelector(".popup");
  popup.style.height = "auto";
}

function closeOverlay() {
  document.getElementById("overlay").style.display = "none";
}

// Validate user's completed grid
function checkSudoku(cells) {
  let allCorrect = true;
  let allFilled = true;

  // Check each cell against the correct solution
  for (let i = 0; i < 81; i++) {
    const cell = cells[i];
    
    if (cell.value === "") {
      allFilled = false;
      continue;
    }

    const row = Math.floor(i / 9);
    const col = i % 9;
    
    const userValue = parseInt(cell.value);
    const correctValue = completedGrid[row][col];

    // Incorrect cells put to red color
    if (userValue !== correctValue) {
      cell.classList.add("error");
      allCorrect = false;
    } else {
      cell.classList.remove("error");
    }
  }

  // Results and Messages
  if (!allFilled) {
    showOverlay("Il faut compléter la grille");
  } else if (allCorrect) {
    transitionToSunrise();
    // Delay
    setTimeout(() => {
      closeOverlay();
    }, 1000);
  } else {
    showOverlay("Réessaye bozo");
  }
}



// Solver and overlay
function solveSudoku(cells) {
  // Before solving
  showOverlay("T'abandonnes vraiment bozo ?");
  
  // Temporary buttons 
  const popup = document.querySelector(".popup");
  
  // Hide the default OK button
  const defaultOkBtn = popup.querySelector("#OK");
  if (defaultOkBtn) {
    defaultOkBtn.style.display = "none";
  }
  
  // Create button container
  let buttonContainer = document.getElementById("overlay-buttons");
  if (!buttonContainer) {
    buttonContainer = document.createElement("div");
    buttonContainer.id = "overlay-buttons";
    buttonContainer.style.marginTop = "20px";
    buttonContainer.style.display = "flex";
    buttonContainer.style.gap = "10px";
    buttonContainer.style.justifyContent = "center";
    popup.appendChild(buttonContainer);
  }
  
  // Clear previous buttons
  buttonContainer.innerHTML = "";
  
  // Yes button
  const yesBtn = document.createElement("button");
  yesBtn.textContent = "Oui, abandonner";
  yesBtn.className = "btn btn-danger";
  yesBtn.onclick = () => {
    // Put in the answer
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const index = i * 9 + j;
        if (!cells[index].disabled) {
          cells[index].value = completedGrid[i][j];
          cells[index].classList.remove("error");
        }
      }
    }
    
    // Clear temps
    buttonContainer.remove();
    
    // Show success message
    showOverlay("Sudoku Résolu");
    
    // Auto-close overlay after showing solution message
    setTimeout(() => {
      closeOverlay();
    }, 2000);
  };
  
  // No button
  const noBtn = document.createElement("button");
  noBtn.textContent = "Non, continuer";
  noBtn.className = "btn btn-light";
  noBtn.onclick = () => {
    // Clear + show OK
    buttonContainer.remove();
    if (defaultOkBtn) defaultOkBtn.style.display = "block";
    closeOverlay();
  };
  
  buttonContainer.appendChild(yesBtn);
  buttonContainer.appendChild(noBtn);
}

// Real time validation
function validateCell(cells, index) {
  const val = cells[index].value;
  if (!val) {
    cells[index].classList.remove("error");
    return;
  }

  // Check if it's a valid number 1-9
  const num = parseInt(val);
  if (isNaN(num) || num < 1 || num > 9) {
    cells[index].classList.add("error");
    return;
  }

  // Check if placement isn't following rules
  if (!isValidPlacement(cells, index, val)) {
    cells[index].classList.add("error");
  } else {
    cells[index].classList.remove("error");
  }
}

cells.forEach((cell, i) => {
  if (!cell.disabled) {
    cell.addEventListener("input", () => validateCell(cells, i));
  }
});

const checkBtn = document.getElementById("check");
checkBtn.addEventListener("click", () => checkSudoku(cells));

const solveBtn = document.getElementById("solve");
solveBtn.addEventListener("click", () => solveSudoku(cells));


//=====================================================================================
// End of Sudoku 
//=====================================================================================

//-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

//=====================================================================================
// Animations & Styling
//=====================================================================================

// Sunrise
function transitionToSunrise() {
  // Stop stars
  if (window.starsAnimationId) {
    cancelAnimationFrame(window.starsAnimationId);
  }
  
  // Collects elements
  const elementsToHide = [
    document.getElementById("sudoku-grid"),
    document.querySelector("nav"),     
    document.querySelector(".navbar"), 
    document.getElementById("check"),  
    document.getElementById("solve"),  
    document.getElementById("cmt"),    
    document.getElementById("main-title"), 
    document.querySelector("h1")       
  ];

  elementsToHide.forEach(el => {
    if (el) el.classList.add("fade-out");
  });

  // Nouvelle partie button
  const btnNewGame = document.getElementById("newG");
  if (btnNewGame) {
    btnNewGame.classList.add("center-win-button");
  }

  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  
  document.body.style.background = "linear-gradient(to top, #ffd89b, #19547b)";
  document.body.style.transition = "background 2s ease-in-out";
  
  let sunY = canvas.height * 0.9; 
  const targetSunY = canvas.height * 0.3; 
  
  // Sunrise
  function drawSunrise() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const sunX = canvas.width / 2;
    const sunRadius = 80;
    
    // Sun glow
    const gradient = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.5, sunX, sunY, sunRadius * 2);
    gradient.addColorStop(0, "rgba(255, 200, 100, 0.8)");
    gradient.addColorStop(0.5, "rgba(255, 150, 80, 0.4)");
    gradient.addColorStop(1, "rgba(255, 100, 50, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(sunX - sunRadius * 2, sunY - sunRadius * 2, sunRadius * 4, sunRadius * 4);
    
    // Sun
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#FFD700";
    ctx.fill();
    
    // Mountain 1
    ctx.fillStyle = "#2d1b4e";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.quadraticCurveTo(canvas.width * 0.3, canvas.height * 0.5, canvas.width * 0.7, canvas.height * 0.7);
    ctx.quadraticCurveTo(canvas.width * 0.85, canvas.height * 0.75, canvas.width, canvas.height * 0.8);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
    
    // Mountain 2
    ctx.fillStyle = "#1a0f2e";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.quadraticCurveTo(canvas.width * 0.25, canvas.height * 0.65, canvas.width * 0.5, canvas.height * 0.75);
    ctx.quadraticCurveTo(canvas.width * 0.75, canvas.height * 0.85, canvas.width, canvas.height * 0.9);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
    
    // Animate rising
    if (sunY > targetSunY) {
      sunY -= 1;
      requestAnimationFrame(drawSunrise);
    }
  }
  
  drawSunrise();
}

// Animated stars background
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

window.starsAnimationId = null;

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
  window.starsAnimationId = requestAnimationFrame(drawStars);
}
drawStars();