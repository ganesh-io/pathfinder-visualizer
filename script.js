const ROWS = 20;
const COLS = 25; 
const gridElement = document.getElementById('grid');
const statusText = document.getElementById('status-text');
let gridData = [];
let isRunning = false; 
let pathExists = false; 

let isMousePressed = false;
let drawMode = true; 
let isDraggingStart = false;
let isDraggingEnd = false;

let startNode = { r: 9, c: 4 };
let endNode = { r: 9, c: 20 };

document.addEventListener('mouseup', () => {
    isMousePressed = false;
    isDraggingStart = false;
    isDraggingEnd = false;
});

function createGrid() {
    if (isRunning) return;
    gridElement.innerHTML = '';
    gridData = [];
    pathExists = false;
    updateStatus("Ready. Draw walls or move nodes!", "#ffffff");

    for (let r = 0; r < ROWS; r++) {
        let row = [];
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.id = `cell-${r}-${c}`;

            if (r === startNode.r && c === startNode.c) cell.classList.add('start');
            if (r === endNode.r && c === endNode.c) cell.classList.add('end');

            cell.addEventListener('mousedown', (e) => {
                e.preventDefault(); 
                if (isRunning) return;
                if (pathExists) clearPaths(); 

                isMousePressed = true;
                
                if (r === startNode.r && c === startNode.c) {
                    isDraggingStart = true;
                } else if (r === endNode.r && c === endNode.c) {
                    isDraggingEnd = true;
                } else {
                    drawMode = !gridData[r][c].isWall; 
                    updateWall(r, c, drawMode);
                }
            });

            cell.addEventListener('mouseenter', () => {
                if (isRunning || !isMousePressed) return;
                if (pathExists) clearPaths(); 

                if (isDraggingStart) {
                    if (!gridData[r][c].isWall && !(r === endNode.r && c === endNode.c)) {
                        document.getElementById(`cell-${startNode.r}-${startNode.c}`).classList.remove('start');
                        startNode.r = r; startNode.c = c;
                        cell.classList.add('start');
                    }
                } 
                else if (isDraggingEnd) {
                    if (!gridData[r][c].isWall && !(r === startNode.r && c === startNode.c)) {
                        document.getElementById(`cell-${endNode.r}-${endNode.c}`).classList.remove('end');
                        endNode.r = r; endNode.c = c;
                        cell.classList.add('end');
                    }
                } 
                else {
                    updateWall(r, c, drawMode);
                }
            });

            gridElement.appendChild(cell);
            row.push({ r, c, isWall: false });
        }
        gridData.push(row);
    }
}

function updateWall(r, c, makeWall) {
    if (isRunning) return;
    if ((r === startNode.r && c === startNode.c) || (r === endNode.r && c === endNode.c)) return;
    
    gridData[r][c].isWall = makeWall;
    const cell = document.getElementById(`cell-${r}-${c}`);
    if (makeWall) cell.classList.add('wall');
    else cell.classList.remove('wall');
}

function clearPaths() {
    if (isRunning) return;
    pathExists = false;
    updateStatus("Board ready. Select an algorithm.", "#ffffff");
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.getElementById(`cell-${r}-${c}`);
            cell.classList.remove('visited', 'path');
        }
    }
}

function updateStatus(message, color) {
    statusText.innerText = message;
    statusText.style.color = color;
    statusText.style.textShadow = `0 0 10px ${color}80`;
}

function toggleButtons(disabled) {
    isRunning = disabled;
    document.querySelectorAll('button').forEach(btn => btn.disabled = disabled);
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const dr = [-1, 0, 1, 0];
const dc = [0, 1, 0, -1];

async function startAlgorithm(algoName) {
    if (isRunning) return;
    clearPaths();
    toggleButtons(true);
    
    let result = false;
    
    if (algoName === 'BFS') {
        updateStatus("Running Breadth-First Search...", "#00f0ff");
        result = await runBFS();
    } else if (algoName === 'DFS') {
        updateStatus("Running Depth-First Search...", "#00f0ff");
        result = await runDFS();
    } else if (algoName === 'Dijkstra') {
        updateStatus("Running Dijkstra's Algorithm...", "#00f0ff");
        result = await runDijkstra();
    } else if (algoName === 'AStar') {
        updateStatus("Running A* Search...", "#00f0ff");
        result = await runAStar();
    }

    if (!result) {
        updateStatus("Target Blocked! No valid path exists.", "#ff0055");
    }
    pathExists = true; 
    toggleButtons(false);
}

// --- ALGORITHMS ---

async function runBFS() {
    let queue = [{ r: startNode.r, c: startNode.c }];
    let visited = new Set([`${startNode.r}-${startNode.c}`]);
    let parent = {}; 

    while (queue.length > 0) {
        let curr = queue.shift();
        
        if (curr.r === endNode.r && curr.c === endNode.c) {
            await drawPath(parent);
            return true;
        }

        for (let i = 0; i < 4; i++) {
            let nr = curr.r + dr[i], nc = curr.c + dc[i];
            let key = `${nr}-${nc}`;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !gridData[nr][nc].isWall && !visited.has(key)) {
                visited.add(key);
                parent[key] = curr;
                queue.push({ r: nr, c: nc });

                if (!(nr === endNode.r && nc === endNode.c)) {
                    document.getElementById(`cell-${nr}-${nc}`).classList.add('visited');
                    await sleep(8);
                }
            }
        }
    }
    return false;
}

async function runDFS() {
    let stack = [{ r: startNode.r, c: startNode.c }];
    let visited = new Set();
    let parent = {};

    while (stack.length > 0) {
        let curr = stack.pop();
        let key = `${curr.r}-${curr.c}`;

        if (visited.has(key)) continue;
        visited.add(key);

        if (curr.r === endNode.r && curr.c === endNode.c) {
            await drawPath(parent);
            return true;
        }

        if (!(curr.r === startNode.r && curr.c === startNode.c)) {
            document.getElementById(`cell-${curr.r}-${curr.c}`).classList.add('visited');
            await sleep(15);
        }

        for (let i = 3; i >= 0; i--) {
            let nr = curr.r + dr[i], nc = curr.c + dc[i];
            let nKey = `${nr}-${nc}`;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !gridData[nr][nc].isWall && !visited.has(nKey)) {
                parent[nKey] = curr;
                stack.push({ r: nr, c: nc });
            }
        }
    }
    return false;
}

async function runDijkstra() {
    let pq = [{ r: startNode.r, c: startNode.c, cost: 0 }];
    let costMap = { [`${startNode.r}-${startNode.c}`]: 0 };
    let parent = {};
    let closedSet = new Set(); // Added Memory Lock to prevent lag

    while (pq.length > 0) {
        pq.sort((a, b) => a.cost - b.cost); 
        let curr = pq.shift();
        let key = `${curr.r}-${curr.c}`;

        if (closedSet.has(key)) continue; // Skip if already checked
        closedSet.add(key);

        if (curr.r === endNode.r && curr.c === endNode.c) {
            await drawPath(parent);
            return true;
        }

        if (!(curr.r === startNode.r && curr.c === startNode.c)) {
            document.getElementById(`cell-${curr.r}-${curr.c}`).classList.add('visited');
            await sleep(10);
        }

        for (let i = 0; i < 4; i++) {
            let nr = curr.r + dr[i], nc = curr.c + dc[i];
            let nKey = `${nr}-${nc}`;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !gridData[nr][nc].isWall && !closedSet.has(nKey)) {
                let newCost = curr.cost + 1;
                if (newCost < (costMap[nKey] || Infinity)) {
                    costMap[nKey] = newCost;
                    parent[nKey] = curr;
                    pq.push({ r: nr, c: nc, cost: newCost });
                }
            }
        }
    }
    return false;
}

async function runAStar() {
    const heuristic = (r, c) => Math.abs(r - endNode.r) + Math.abs(c - endNode.c);
    
    let pq = [{ r: startNode.r, c: startNode.c, f: 0, g: 0 }];
    let gScore = { [`${startNode.r}-${startNode.c}`]: 0 };
    let parent = {};
    let closedSet = new Set(); // Added Memory Lock to prevent lag

    while (pq.length > 0) {
        pq.sort((a, b) => a.f - b.f); 
        let curr = pq.shift();
        let key = `${curr.r}-${curr.c}`;

        if (closedSet.has(key)) continue; // Skip if already checked
        closedSet.add(key);

        if (curr.r === endNode.r && curr.c === endNode.c) {
            await drawPath(parent);
            return true;
        }

        if (!(curr.r === startNode.r && curr.c === startNode.c)) {
            document.getElementById(`cell-${curr.r}-${curr.c}`).classList.add('visited');
            // Deliberately slowed down so you can see A* actually working
            await sleep(15); 
        }

        for (let i = 0; i < 4; i++) {
            let nr = curr.r + dr[i], nc = curr.c + dc[i];
            let nKey = `${nr}-${nc}`;

            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !gridData[nr][nc].isWall && !closedSet.has(nKey)) {
                let tentativeG = gScore[key] + 1;
                if (tentativeG < (gScore[nKey] || Infinity)) {
                    parent[nKey] = curr;
                    gScore[nKey] = tentativeG;
                    let fScore = tentativeG + heuristic(nr, nc);
                    pq.push({ r: nr, c: nc, f: fScore, g: tentativeG });
                }
            }
        }
    }
    return false;
}

async function drawPath(parent) {
    updateStatus("Tracing optimal path...", "#fde047");
    let currKey = `${endNode.r}-${endNode.c}`;
    let path = [];
    
    while (parent[currKey]) {
        let p = parent[currKey];
        path.push(p);
        currKey = `${p.r}-${p.c}`;
    }

    path.reverse(); 

    for (let node of path) {
        if (!(node.r === startNode.r && node.c === startNode.c)) {
            document.getElementById(`cell-${node.r}-${node.c}`).classList.add('path');
            await sleep(30);
        }
    }
    updateStatus(`SUCCESS! Optimal path length: ${path.length + 1} steps.`, "#00ff88");
}

createGrid();