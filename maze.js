const invertDirection = { 1: 2, 2: 1, 4: 8, 8: 4 };

function choice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateMaze(x, y) {
  document.getElementById("win").setAttribute("hidden", "");
  document.body.setAttribute("style", `--width: ${x}; --height: ${y};`);

  solvePath = [0];
  maze = new Array(x * y);
  maze[Math.floor(Math.random() * x * y)] = 0;

  while (maze.includes(undefined)) {
    let path = [choice([...maze.keys()].filter(i => !maze.hasOwnProperty(i)))];
    let previous = -1;
    let current = path[0];

    while (maze[current] === undefined) {
      let adjacent = [];

      if (current % x !== 0) { adjacent.push(current - 1); }
      if (current % x !== x - 1) { adjacent.push(current + 1); }
      if (Math.floor(current / x) !== 0) { adjacent.push(current - x); }
      if (Math.floor(current / x) !== y - 1) { adjacent.push(current + x); }

      let newPosition = previous;
      while (newPosition === previous) {
        newPosition = choice(adjacent);
      }

      previous = newPosition;

      if (path.includes(newPosition)) {
        path = path.slice(0, path.indexOf(newPosition) + 1);
      } else {
        path.push(newPosition);
      }

      current = path[path.length - 1];
    }

    previous = -1;
    for (const i of path) {
      if (maze[i] === undefined) {
        maze[i] = 0;
      }

      if (previous === -1) {
        previous = i;
        continue;
      }

      let dir = 0;
      if (previous - 1 === i) {
        dir = 8;
      } else if (previous + 1 === i) {
        dir = 4;
      } else if (previous > i) {
        dir = 2;
      } else {
        dir = 1;
      }

      maze[i] |= dir;
      maze[previous] |= invertDirection[dir];

      previous = i;
    }
  }
  
  maze[0] |= 4;
  maze[maze.length - 1] |= 8;
  
  let cellGrid = "";
  let solveGrid = "";
  let first = false;

  for (let i = 0; i < y; i++) {
    if (i == 0) {
      cellGrid += "<div class=\"maze-row\"><div class=\"maze-cell maze-cell-12\"></div>";
      solveGrid += "<div class=\"solve-row\"><div class=\"solve-cell solve-cell-12\"></div>";
    } else {
      cellGrid += "<div class=\"maze-row\"><div class=\"maze-cell maze-cell-empty\"></div>";
      solveGrid += "<div class=\"solve-row\"><div class=\"solve-cell solve-cell-empty\"></div>";
    }

    for (let o = 0; o < x; o++) {
      cellGrid += `<div data-cell-id="${i * x + o}" class="maze-cell maze-cell-${maze[i * x + o]}"></div>`;

      if (i === 0 && o === 0) {
        solveGrid += "<div data-cell-id=\"0\" class=\"solve-cell solve-cell-4\"></div>";
      } else {
        solveGrid += `<div data-cell-id="${i * x + o}" class="solve-cell solve-cell-empty"></div>`;
      }
    }

    if (i + 1 == y) {
      cellGrid += "<div class=\"maze-cell maze-cell-12\"></div><div>";
    } else {
      cellGrid += "<div class=\"maze-cell maze-cell-empty\"></div></div>";
    }

    if (i + 1 === y) {
      solveGrid += `<div data-cell-id=\"${x * y}\" class=\"solve-cell solve-cell-empty\"></div></div>`;      
    } else {
      solveGrid += "<div class=\"solve-cell solve-cell-empty\"></div></div>";
    }
  }

  document.getElementById("cell-grid").innerHTML = cellGrid;
  document.getElementById("solve-grid").innerHTML = solveGrid;
}

function keyHandler(event) {
  const directionCodes = {
    KeyW: 1, ArrowUp:    1,
    KeyS: 2, ArrowDown:  2,
    KeyA: 4, ArrowLeft:  4,
    KeyD: 8, ArrowRight: 8
  };

  if (event.ctrlKey) { return; }

  if (event.code === "KeyR") {
    generateMaze(mazeWidth, mazeHeight);
    event.preventDefault();
  } else if (directionCodes[event.code]) {
    let dir = directionCodes[event.code];
    let latest = solvePath[solvePath.length - 1];
    let newPosition = latest;

    if (latest === 0 && dir === 4 || latest === mazeWidth * mazeHeight) {
      return;
    }

    if (maze[latest] & dir) {
      if (dir === 1) {
        newPosition -= mazeWidth;
      } else if (dir === 2) {
        newPosition += mazeWidth;
      } else if (dir === 4) {
        newPosition--;
      } else {
        newPosition++;
      }

      let backtrack = solvePath.includes(newPosition);

      if (backtrack) {
        solvePath = solvePath.slice(0, solvePath.indexOf(newPosition) + 1);
      } else {
        solvePath.push(newPosition);
      }

      let elLatest = document.querySelector(`.solve-cell[data-cell-id="${latest}"]`);
      let elNew = document.querySelector(`.solve-cell[data-cell-id="${newPosition}"]`);
      let dirLatest = elLatest.classList[1].split("-")[2];
      let dirNew = elNew.classList[1].split("-")[2];

      dirLatest = dirLatest === "empty" ? 0 : +dirLatest;
      dirNew = dirNew === "empty" ? 0 : +dirNew;

      if (backtrack) {
        dirNew &= ~invertDirection[dir];
      } else {
        dirLatest |= dir;
        dirNew |= invertDirection[dir];
      }

      if (newPosition === mazeWidth * mazeHeight) {
        dirNew = 12;
        document.getElementById("win").removeAttribute("hidden");
      }

      elNew.setAttribute("class", `solve-cell solve-cell-${dirNew === 0 ? "empty" : dirNew}`);

      if (backtrack) {
        elLatest.setAttribute("class", "solve-cell solve-cell-empty");
      } else {
        elLatest.setAttribute("class", `solve-cell solve-cell-${dirLatest}`);
      }
    }

    event.preventDefault();
  } else if (event.code === "Minus") {
    mazeWidth--;
    if (mazeWidth < 2) { mazeWidth = 2; }
    generateMaze(mazeWidth, mazeHeight);
    event.preventDefault();
  } else if (event.code === "Equal") {
    mazeWidth++;
    generateMaze(mazeWidth, mazeHeight);
    event.preventDefault();
  } else if (event.code === "BracketLeft") {
    mazeHeight--;
    if (mazeHeight < 2) { mazeHeight = 2; }
    generateMaze(mazeWidth, mazeHeight);
    event.preventDefault();
  } else if (event.code === "BracketRight") {
    mazeHeight++;
    generateMaze(mazeWidth, mazeHeight);
    event.preventDefault();
  } else if (event.code === "Backspace" && solvePath.length > 1 && solvePath[solvePath.length - 1] !== mazeWidth * mazeHeight) {
    let latest = solvePath.pop();
    let current = solvePath[solvePath.length - 1];

    if (latest - 1 === current) {
      dir = 8;
    } else if (latest + 1 === current) {
      dir = 4;
    } else if (latest > current) {
      dir = 2;
    } else {
      dir = 1;
    }

    console.log(dir, current);

    document.querySelector(`.solve-cell[data-cell-id="${latest}"]`).setAttribute("class", "solve-cell solve-cell-empty");
    let elCurrent = document.querySelector(`.solve-cell[data-cell-id="${current}"]`);
    elCurrent.setAttribute("class", `solve-cell solve-cell-${elCurrent.classList[1].split("-")[2] & ~dir}`);

    event.preventDefault();
  }
}

let mazeWidth = 20;
let mazeHeight = 15;
let maze = [];
let solvePath = [];

generateMaze(mazeWidth, mazeHeight);

document.onkeydown = keyHandler;
