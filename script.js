const rows = 30;
const cols = 50;
let mode = "wall";

let grid = [];
let startCell = null;
let endCell = null;

const gridDiv = document.getElementById("grid");

// -----------------------
// Create Grid
// -----------------------
for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");

        cell.dataset.row = r;
        cell.dataset.col = c;

        cell.addEventListener("click", () => handleCellClick(cell));

        grid[r][c] = cell;
        gridDiv.appendChild(cell);
    }
}

// -----------------------
// Modes
// -----------------------
function setMode(m) {
    mode = m;
}

function handleCellClick(cell) {
    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);

    if (mode === "wall") {
        cell.classList.toggle("wall");

    } else if (mode === "start") {
        if (startCell) startCell.classList.remove("start");
        startCell = cell;
        cell.classList.add("start");

    } else if (mode === "end") {
        if (endCell) endCell.classList.remove("end");
        endCell = cell;
        cell.classList.add("end");
    }
}

// -----------------------
// Dijkstra Algorithm
// -----------------------
function runDijkstra() {
    if (!startCell || !endCell) {
        alert("Please set both start and end.");
        return;
    }

    const start = [
        parseInt(startCell.dataset.row),
        parseInt(startCell.dataset.col)
    ];

    const end = [
        parseInt(endCell.dataset.row),
        parseInt(endCell.dataset.col)
    ];

    const result = dijkstra(start, end);
    animate(result.visited, result.path);
}

function neighbors(r, c) {
    const dirs = [
        [1, 0], [-1, 0], [0, 1], [0, -1]
    ];

    const result = [];
    for (let [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;

        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            if (!grid[nr][nc].classList.contains("wall")) {
                result.push([nr, nc]);
            }
        }
    }
    return result;
}

function dijkstra(start, end) {
    const dist = {};
    const prev = {};
    const visited = [];

    const pq = [[0, start]];
    dist[start] = 0;

    while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [d, [r, c]] = pq.shift();

        const key = `${r},${c}`;
        if (visited.includes(key)) continue;
        visited.push(key);

        if (r === end[0] && c === end[1]) break;

        for (let [nr, nc] of neighbors(r, c)) {
            const nk = `${nr},${nc}`;
            const nd = d + 1;

            if (dist[nk] === undefined || nd < dist[nk]) {
                dist[nk] = nd;
                prev[nk] = key;
                pq.push([nd, [nr, nc]]);
            }
        }
    }

    // Build path
    let path = [];
    let cur = `${end[0]},${end[1]}`;
    while (cur in prev) {
        path.push(cur);
        cur = prev[cur];
    }
    path.push(cur);
    path.reverse();

    return { visited, path };
}

// -----------------------
// Animation
// -----------------------
function animate(visited, path) {
    let i = 0;

    function visitStep() {
        if (i < visited.length) {
            const [r, c] = visited[i].split(",").map(Number);
            const cell = grid[r][c];
            if (!cell.classList.contains("start") && !cell.classList.contains("end"))
                cell.classList.add("visited");
            i++;
            setTimeout(visitStep, 10);
        } else {
            drawPath(path);
        }
    }
    visitStep();
}

function drawPath(path) {
    let i = 0;
    function pathStep() {
        if (i < path.length) {
            const [r, c] = path[i].split(",").map(Number);
            const cell = grid[r][c];
            if (!cell.classList.contains("start") && !cell.classList.contains("end"))
                cell.classList.add("path");
            i++;
            setTimeout(pathStep, 20);
        }
    }
    pathStep();
}

function resetGrid() {
    location.reload();
}
