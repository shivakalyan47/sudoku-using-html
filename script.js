/* ==========================================================================
   INTELLIGENT SUDOKU SOLVER AGENT - FRONTLINE SCRIPT
   Handles board rendering, validation, API requests, and playback engine.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // DOM ELEMENTS
    const boardElement = document.getElementById('sudoku-board');
    const btnPlay = document.getElementById('btn-play');
    const btnPause = document.getElementById('btn-pause');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnGenerate = document.getElementById('btn-generate');
    const btnClear = document.getElementById('btn-clear');
    const difficultySelect = document.getElementById('difficulty-select');
    const statusBanner = document.getElementById('status-banner');
    const statusText = document.getElementById('status-text');
    const speedSlider = document.getElementById('speed-slider');
    const speedValDisplay = document.getElementById('speed-val');
    
    // Performance metrics elements
    const metricTime = document.getElementById('metric-time');
    const metricStates = document.getElementById('metric-states');
    const metricSteps = document.getElementById('metric-steps');
    const metricF = document.getElementById('metric-f');
    const metricFCalc = document.getElementById('metric-f-calc');
    
    // Tab switching elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // SOLVER & PLAYBACK STATE
    let initialPuzzleBoard = Array(9).fill().map(() => Array(9).fill(0));
    let playbackSteps = [];
    let currentStepIndex = -1;
    let isPlaying = false;
    let playbackSpeed = 100; // in milliseconds
    let playbackTimer = null;
    let solverMetrics = { time_ms: 0, states_explored: 0 };
    let totalPresetCount = 0;
    let activeAgentMode = "Python FastAPI Server"; // Visual label for presentations

    // LOCAL DATASET FALLBACK (For GitHub Pages/Offline deployment)
    const LOCAL_PUZZLES = {
        "easy": [
            [
                [5, 3, 0, 0, 7, 0, 0, 0, 0],
                [6, 0, 0, 1, 9, 5, 0, 0, 0],
                [0, 9, 8, 0, 0, 0, 0, 6, 0],
                [8, 0, 0, 0, 6, 0, 0, 0, 3],
                [4, 0, 0, 8, 0, 3, 0, 0, 1],
                [7, 0, 0, 0, 2, 0, 0, 0, 6],
                [0, 6, 0, 0, 0, 0, 2, 8, 0],
                [0, 0, 0, 4, 1, 9, 0, 0, 5],
                [0, 0, 0, 0, 8, 0, 0, 7, 9]
            ],
            [
                [0, 0, 0, 2, 6, 0, 7, 0, 1],
                [6, 8, 0, 0, 7, 0, 0, 9, 0],
                [1, 9, 0, 0, 0, 4, 5, 0, 0],
                [8, 2, 0, 1, 0, 0, 0, 4, 0],
                [0, 0, 4, 6, 0, 2, 9, 0, 0],
                [0, 5, 0, 0, 0, 3, 0, 2, 8],
                [0, 0, 9, 3, 0, 0, 0, 7, 4],
                [0, 4, 0, 0, 5, 0, 0, 3, 6],
                [7, 0, 3, 0, 1, 8, 0, 0, 0]
            ]
        ],
        "medium": [
            [
                [0, 2, 0, 6, 0, 8, 0, 0, 0],
                [5, 8, 0, 0, 0, 9, 7, 0, 0],
                [0, 0, 0, 0, 4, 0, 0, 0, 0],
                [3, 7, 0, 0, 0, 0, 5, 0, 0],
                [6, 0, 0, 0, 0, 0, 0, 0, 4],
                [0, 0, 8, 0, 0, 0, 0, 1, 3],
                [0, 0, 0, 0, 2, 0, 0, 0, 0],
                [0, 0, 9, 8, 0, 0, 0, 3, 6],
                [0, 0, 0, 3, 0, 6, 0, 9, 0]
            ],
            [
                [0, 0, 0, 6, 0, 0, 4, 0, 0],
                [7, 0, 0, 0, 0, 3, 6, 0, 0],
                [0, 0, 0, 0, 9, 1, 0, 8, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 5, 0, 1, 8, 0, 0, 0, 3],
                [0, 0, 0, 3, 0, 6, 0, 4, 5],
                [0, 4, 0, 2, 0, 0, 0, 6, 0],
                [9, 0, 3, 0, 0, 0, 0, 0, 0],
                [0, 2, 0, 0, 0, 0, 1, 0, 0]
            ]
        ],
        "hard": [
            [
                [0, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 3, 0, 8, 5],
                [0, 0, 1, 0, 2, 0, 0, 0, 0],
                [0, 0, 0, 5, 0, 7, 0, 0, 0],
                [0, 0, 4, 0, 0, 0, 1, 0, 0],
                [0, 9, 0, 0, 0, 0, 0, 0, 0],
                [5, 0, 0, 0, 0, 0, 0, 7, 3],
                [0, 0, 2, 0, 1, 0, 0, 0, 0],
                [0, 0, 0, 0, 4, 0, 0, 0, 9]
            ],
            [
                [8, 0, 0, 0, 0, 0, 0, 0, 0],
                [0, 0, 3, 6, 0, 0, 0, 0, 0],
                [0, 7, 0, 0, 9, 0, 2, 0, 0],
                [0, 5, 0, 0, 0, 7, 0, 0, 0],
                [0, 0, 0, 0, 4, 5, 7, 0, 0],
                [0, 0, 0, 1, 0, 0, 0, 3, 0],
                [0, 0, 1, 0, 0, 0, 0, 6, 8],
                [0, 0, 8, 5, 0, 0, 0, 1, 0],
                [0, 9, 0, 0, 0, 0, 4, 0, 0]
            ]
        ],
        "impossible": [
            [
                [5, 1, 6, 7, 2, 4, 8, 9, 3],
                [2, 7, 8, 1, 3, 9, 6, 4, 5],
                [3, 4, 9, 5, 6, 8, 2, 7, 1],
                [8, 5, 2, 4, 9, 7, 3, 1, 6],
                [9, 6, 1, 3, 8, 2, 5, 4, 7],
                [7, 3, 4, 6, 1, 5, 9, 2, 8],
                [4, 8, 5, 9, 7, 6, 1, 3, 2],
                [1, 9, 3, 8, 5, 2, 4, 6, 7],
                [6, 2, 7, 4, 9, 3, 5, 8, 9] // Bottom-right duplicate 9
            ]
        ]
    };

    // ==========================================================================
    // 1. BOARD INITIALIZATION & RENDER
    // ==========================================================================
    
    // Create and inject the 9x9 cells dynamically
    function createBoard() {
        boardElement.innerHTML = '';
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cellInput = document.createElement('input');
                cellInput.type = 'text';
                cellInput.classList.add('sudoku-cell');
                cellInput.id = `cell-${r}-${c}`;
                cellInput.dataset.row = r;
                cellInput.dataset.col = c;
                cellInput.setAttribute('inputmode', 'numeric');
                cellInput.setAttribute('maxlength', '1');
                
                // Add key event listener for navigation and numbers restriction
                cellInput.addEventListener('keydown', handleCellNavigation);
                cellInput.addEventListener('input', handleCellInput);
                
                boardElement.appendChild(cellInput);
            }
        }
    }

    // ARROW NAVIGATION & KEYBOARD CONTROLS
    function handleCellNavigation(e) {
        const row = parseInt(this.dataset.row);
        const col = parseInt(this.dataset.col);
        let nextRow = row;
        let nextCol = col;

        switch (e.key) {
            case 'ArrowUp':
                nextRow = (row > 0) ? row - 1 : 8;
                e.preventDefault();
                break;
            case 'ArrowDown':
                nextRow = (row < 8) ? row + 1 : 0;
                e.preventDefault();
                break;
            case 'ArrowLeft':
                nextCol = (col > 0) ? col - 1 : 8;
                e.preventDefault();
                break;
            case 'ArrowRight':
                nextCol = (col < 8) ? col + 1 : 0;
                e.preventDefault();
                break;
            case 'Backspace':
            case 'Delete':
                // Let Backspace/Delete execute, it will be validated in 'input' event
                return;
            default:
                // Only allow numbers 1-9
                if (e.key >= '1' && e.key <= '9') {
                    // Allowed
                    return;
                }
                // Disallow anything else (letters, symbols)
                if (!e.ctrlKey && !e.altKey && e.key.length === 1) {
                    e.preventDefault();
                }
        }

        if (nextRow !== row || nextCol !== col) {
            document.getElementById(`cell-${nextRow}-${nextCol}`).focus();
        }
    }

    // INPUT SANITIZATION & MARKING MANUAL INPUTS
    function handleCellInput(e) {
        // Enforce single digit 1-9
        let val = this.value;
        
        // Remove non-digit and 0
        val = val.replace(/[^1-9]/g, '');
        
        if (val.length > 0) {
            // Keep only the last character entered
            val = val.substring(val.length - 1);
            this.value = val;
            this.classList.add('manual');
        } else {
            this.value = '';
            this.classList.remove('manual');
        }
        
        // Reset solver visualization states if they edited board
        resetPlaybackState();
        
        // Validate board
        validateBoard();
    }

    // ==========================================================================
    // 2. REAL-TIME MANUAL INPUT VALIDATION
    // ==========================================================================
    
    function validateBoard() {
        // Clear previous error styles
        const cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach(cell => cell.classList.remove('error-cell'));
        
        let hasConflict = false;
        let conflicts = new Set();

        // Retrieve current grid values
        const grid = Array(9).fill().map(() => Array(9).fill(0));
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const val = document.getElementById(`cell-${r}-${c}`).value;
                grid[r][c] = val ? parseInt(val) : 0;
            }
        }

        // 1. Check rows for duplicates
        for (let r = 0; r < 9; r++) {
            const seen = {};
            for (let c = 0; c < 9; c++) {
                const val = grid[r][c];
                if (val !== 0) {
                    if (seen[val] !== undefined) {
                        conflicts.add(`${r}-${c}`);
                        conflicts.add(`${r}-${seen[val]}`);
                        hasConflict = true;
                    }
                    seen[val] = c;
                }
            }
        }

        // 2. Check columns for duplicates
        for (let c = 0; c < 9; c++) {
            const seen = {};
            for (let r = 0; r < 9; r++) {
                const val = grid[r][c];
                if (val !== 0) {
                    if (seen[val] !== undefined) {
                        conflicts.add(`${r}-${c}`);
                        conflicts.add(`${seen[val]}-${c}`);
                        hasConflict = true;
                    }
                    seen[val] = r;
                }
            }
        }

        // 3. Check 3x3 grids for duplicates
        for (let boxRow = 0; boxRow < 3; boxRow++) {
            for (let boxCol = 0; boxCol < 3; boxCol++) {
                const seen = {};
                for (let r = boxRow * 3; r < boxRow * 3 + 3; r++) {
                    for (let c = boxCol * 3; c < boxCol * 3 + 3; c++) {
                        const val = grid[r][c];
                        if (val !== 0) {
                            if (seen[val] !== undefined) {
                                conflicts.add(`${r}-${c}`);
                                conflicts.add(`${seen[val].r}-${seen[val].c}`);
                                hasConflict = true;
                            }
                            seen[val] = { r, c };
                        }
                    }
                }
            }
        }

        // Highlight conflicting cells
        conflicts.forEach(coord => {
            document.getElementById(`cell-${coord}`).classList.add('error-cell');
        });

        // Update status banner
        if (hasConflict) {
            updateStatusBanner('warning', 'Duplicate numbers detected! Fix conflicting cells (glowing red) before solving.');
            btnPlay.disabled = true;
            return false;
        } else {
            updateStatusBanner('info', 'Board valid! Click "Solve" to run the A* Agent solver.');
            btnPlay.disabled = false;
            return true;
        }
    }

    function updateStatusBanner(type, message) {
        statusBanner.className = `status-banner ${type}`;
        statusText.innerText = message;
        
        let iconClass = 'fa-circle-info';
        if (type === 'success') iconClass = 'fa-circle-check';
        if (type === 'warning') iconClass = 'fa-circle-exclamation';
        if (type === 'active') iconClass = 'fa-spinner fa-spin';
        
        const icon = statusBanner.querySelector('.banner-icon');
        if (icon) {
            icon.className = `fa-solid ${iconClass} banner-icon`;
        }
    }

    // ==========================================================================
    // 3. PUZZLE LOADING & RETRIEVAL (WITH OFFLINE FALLBACK)
    // ==========================================================================
    
    async function loadPuzzle(difficulty) {
        pausePlayback();
        resetPlaybackState();
        updateStatusBanner('active', 'Connecting to backend A* agent...');
        
        try {
            const response = await fetch(`/api/generate?difficulty=${difficulty}`);
            if (!response.ok) throw new Error('Failed to load puzzle');
            const data = await response.json();
            
            initialPuzzleBoard = data.board;
            activeAgentMode = "Python FastAPI Server";
            renderPuzzleToGrid(initialPuzzleBoard);
            updateStatusBanner('info', `[${activeAgentMode}] Loaded ${difficulty.toUpperCase()} puzzle! Ready to solve.`);
            
        } catch (error) {
            console.log('API server offline, falling back to browser-side local dataset...');
            
            // Fallback to local javascript puzzle deck
            const list = LOCAL_PUZZLES[difficulty];
            const randomIndex = Math.floor(Math.random() * list.length);
            initialPuzzleBoard = list[randomIndex];
            activeAgentMode = "Browser Client Edge (GitHub Pages)";
            
            renderPuzzleToGrid(initialPuzzleBoard);
            updateStatusBanner('info', `[${activeAgentMode}] Loaded ${difficulty.toUpperCase()} puzzle from local index! Ready.`);
        }
        
        validateBoard();
    }

    function renderPuzzleToGrid(board) {
        totalPresetCount = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.getElementById(`cell-${r}-${c}`);
                const val = board[r][c];
                
                // Clear all cell classes
                cell.className = 'sudoku-cell';
                
                if (val !== 0) {
                    cell.value = val;
                    cell.classList.add('preset');
                    cell.readOnly = true;
                    totalPresetCount++;
                } else {
                    cell.value = '';
                    cell.readOnly = false;
                }
            }
        }
    }

    // ==========================================================================
    // 4. BACKEND INTEGRATION (WITH LOCAL JS A* SOLVER FALLBACK)
    // ==========================================================================
    
    async function triggerSolve() {
        if (!validateBoard()) return;
        
        // If we already have steps loaded and we were just paused, resume playback
        if (playbackSteps.length > 0 && currentStepIndex < playbackSteps.length - 1) {
            startPlayback();
            return;
        }

        // Collect board state from grid
        const board = Array(9).fill().map(() => Array(9).fill(0));
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const val = document.getElementById(`cell-${r}-${c}`).value;
                board[r][c] = val ? parseInt(val) : 0;
            }
        }

        updateStatusBanner('active', 'A* Agent exploring search states...');
        lockBoardInputs(true);
        disableActionButtons(true);

        try {
            // Attempt to solve via FastAPI Python server
            const response = await fetch('/api/solve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ board })
            });

            if (!response.ok) throw new Error('API server returned error');
            const data = await response.json();

            if (data.success) {
                playbackSteps = data.metrics.steps;
                solverMetrics = {
                    time_ms: data.metrics.time_ms,
                    states_explored: data.metrics.states_explored
                };
                activeAgentMode = "Python FastAPI Server";
                
                metricTime.innerText = `${solverMetrics.time_ms.toFixed(2)} ms`;
                metricStates.innerText = solverMetrics.states_explored;
                
                updateStatusBanner('active', `[${activeAgentMode}] Explored ${solverMetrics.states_explored} states. Running visualizer...`);
                
                currentStepIndex = 0;
                startPlayback();
            } else {
                updateStatusBanner('warning', data.metrics.error || 'This Sudoku is unsolvable!');
                lockBoardInputs(false);
                disableActionButtons(false);
                
                metricTime.innerText = `${data.metrics.time_ms.toFixed(2)} ms`;
                metricStates.innerText = data.metrics.states_explored;
            }

        } catch (error) {
            console.log('FastAPI server offline. Activating browser-side JS A* solver engine...');
            
            // Server down or hosted on GitHub Pages: Execute local browser-side A* Solver
            activeAgentMode = "Browser Client Edge (GitHub Pages)";
            
            // Execute JavaScript A* Search implementation
            const result = solveLocalAStar(board);
            
            if (result.success) {
                playbackSteps = result.metrics.steps;
                solverMetrics = {
                    time_ms: result.metrics.time_ms,
                    states_explored: result.metrics.states_explored
                };
                
                metricTime.innerText = `${solverMetrics.time_ms.toFixed(2)} ms`;
                metricStates.innerText = solverMetrics.states_explored;
                
                updateStatusBanner('active', `[${activeAgentMode}] Explored ${solverMetrics.states_explored} states in browser! Playback running...`);
                
                currentStepIndex = 0;
                startPlayback();
            } else {
                updateStatusBanner('warning', result.metrics.error || 'Unsolvable Sudoku detected by browser A*!');
                lockBoardInputs(false);
                disableActionButtons(false);
                
                metricTime.innerText = `${result.metrics.time_ms.toFixed(2)} ms`;
                metricStates.innerText = result.metrics.states_explored;
            }
        }
    }

    // ==========================================================================
    // 5. BROWSER CLIENT-SIDE A* SOLVER ENGINE (REPLICAS solver.py 1:1)
    // ==========================================================================
    
    function getValidCandidatesJS(grid, row, col) {
        const used = new Set();
        // Row
        for (let c = 0; c < 9; c++) {
            if (grid[row][c] !== 0) used.add(grid[row][c]);
        }
        // Column
        for (let r = 0; r < 9; r++) {
            if (grid[r][col] !== 0) used.add(grid[r][col]);
        }
        // 3x3 Box
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        for (let r = startRow; r < startRow + 3; r++) {
            for (let c = startCol; c < startCol + 3; c++) {
                if (grid[r][c] !== 0) used.add(grid[r][c]);
            }
        }
        const candidates = [];
        for (let val = 1; val <= 9; val++) {
            if (!used.has(val)) candidates.push(val);
        }
        return candidates;
    }

    function findMrvCellJS(grid) {
        let minCandidates = 10;
        let bestCell = null;
        let bestCandidates = [];

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (grid[r][c] === 0) {
                    const candidates = getValidCandidatesJS(grid, r, c);
                    const numCandidates = candidates.length;
                    
                    if (numCandidates === 0) {
                        return { row: r, col: c, candidates: [] };
                    }
                    if (numCandidates < minCandidates) {
                        minCandidates = numCandidates;
                        bestCell = { row: r, col: c };
                        bestCandidates = candidates;
                    }
                }
            }
        }

        if (bestCell === null) return null;
        return { row: bestCell.row, col: bestCell.col, candidates: bestCandidates };
    }

    function solveLocalAStar(initialGrid) {
        const startTime = performance.now();
        const steps = [];
        let exploredStates = 0;

        // Count initial empty cells
        let initialEmpty = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (initialGrid[r][c] === 0) initialEmpty++;
            }
        }

        if (initialEmpty === 0) {
            return {
                success: true,
                solution: initialGrid,
                metrics: { time_ms: performance.now() - startTime, states_explored: 0, steps: [] }
            };
        }

        // Priority queue contains items: { f_score, h_score, board, g_score }
        // To prioritize deeper nodes when f is equal, sort such that states with smaller h_score are popped first.
        const pq = [];
        pq.push({
            f: initialEmpty,
            h: initialEmpty,
            board: initialGrid.map(row => [...row]),
            g: 0
        });

        const visited = new Set();
        const boardKey = b => b.map(row => row.join('')).join('');
        visited.add(boardKey(initialGrid));

        let lastBoardState = initialGrid.map(row => [...row]);

        while (pq.length > 0) {
            // Sort to simulate heapq. Minimal f first, then minimal h (go deep)
            pq.sort((a, b) => {
                if (a.f !== b.f) return a.f - b.f;
                return a.h - b.h;
            });

            const currNode = pq.shift();
            exploredStates++;

            const currBoard = currNode.board;
            const gScore = currNode.g;
            const hScore = currNode.h;
            const fScore = currNode.f;

            // Detect backtracks
            const backtrackedCells = [];
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (lastBoardState[r][c] !== 0 && currBoard[r][c] === 0) {
                        backtrackedCells.push([r, c]);
                    }
                }
            }

            if (backtrackedCells.length > 0) {
                steps.push({
                    board: currBoard.map(row => [...row]),
                    action: 'backtrack',
                    backtracks: backtrackedCells,
                    row: backtrackedCells[0][0],
                    col: backtrackedCells[0][1],
                    val: 0,
                    g: gScore,
                    h: hScore,
                    f: fScore
                });
            }

            // Find MRV cell
            const mrv = findMrvCellJS(currBoard);

            if (mrv === null) {
                // Board solved successfully!
                steps.push({
                    board: currBoard.map(row => [...row]),
                    action: 'success',
                    row: -1,
                    col: -1,
                    val: -1,
                    g: 81 - initialEmpty + gScore,
                    h: 0,
                    f: 81
                });
                
                return {
                    success: true,
                    solution: currBoard,
                    metrics: {
                        time_ms: performance.now() - startTime,
                        states_explored: exploredStates,
                        steps: steps
                    }
                };
            }

            const r = mrv.row;
            const c = mrv.col;
            const candidates = mrv.candidates;

            if (candidates.length === 0) {
                // Dead end
                steps.push({
                    board: currBoard.map(row => [...row]),
                    action: 'deadend',
                    row: r,
                    col: c,
                    val: 0,
                    g: gScore,
                    h: hScore,
                    f: fScore
                });
                continue;
            }

            lastBoardState = currBoard.map(row => [...row]);

            for (const val of candidates) {
                const nextBoard = currBoard.map(row => [...row]);
                nextBoard[r][c] = val;
                const key = boardKey(nextBoard);

                if (!visited.has(key)) {
                    visited.add(key);

                    const nextG = gScore + 1;
                    const nextH = hScore - 1;
                    const nextF = nextG + nextH;

                    steps.push({
                        board: nextBoard.map(row => [...row]),
                        action: 'examine',
                        row: r,
                        col: c,
                        val: val,
                        g: nextG,
                        h: nextH,
                        f: nextF,
                        candidates: candidates
                    });

                    pq.push({
                        f: nextF,
                        h: nextH,
                        board: nextBoard,
                        g: nextG
                    });
                }
            }
        }

        // Search complete, no solution found
        steps.push({
            board: initialGrid.map(row => [...row]),
            action: 'fail',
            row: -1,
            col: -1,
            val: -1,
            g: 0,
            h: initialEmpty,
            f: initialEmpty
        });

        return {
            success: false,
            solution: null,
            metrics: {
                time_ms: performance.now() - startTime,
                states_explored: exploredStates,
                steps: steps,
                error: "This Sudoku puzzle is unsolvable. Please check the inputs."
            }
        };
    }

    // ==========================================================================
    // 6. VISUAL STEP-BY-STEP PLAYBACK ENGINE (CORE A* VISUALIZATION)
    // ==========================================================================
    
    function startPlayback() {
        if (playbackSteps.length === 0) return;
        
        isPlaying = true;
        btnPlay.classList.add('hidden');
        btnPause.classList.remove('hidden');
        
        // Disable next/prev during autoplay
        btnPrev.disabled = true;
        btnNext.disabled = true;
        
        playNextStep();
    }

    function pausePlayback() {
        isPlaying = false;
        btnPause.classList.add('hidden');
        btnPlay.classList.remove('hidden');
        
        if (playbackTimer) {
            clearTimeout(playbackTimer);
            playbackTimer = null;
        }

        // Enable next/prev when paused
        updateNavigationButtons();
    }

    function playNextStep() {
        if (!isPlaying) return;

        if (currentStepIndex < playbackSteps.length) {
            renderStep(currentStepIndex);
            
            const currentStep = playbackSteps[currentStepIndex];
            if (currentStep.action === 'success' || currentStep.action === 'fail') {
                pausePlayback();
                return;
            }
            
            currentStepIndex++;
            playbackTimer = setTimeout(playNextStep, playbackSpeed);
        } else {
            pausePlayback();
        }
    }

    function renderStep(index) {
        if (index < 0 || index >= playbackSteps.length) return;
        const step = playbackSteps[index];

        // 1. Render cell values from the step's board configuration
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.getElementById(`cell-${r}-${c}`);
                const val = step.board[r][c];
                
                cell.value = val !== 0 ? val : '';

                // Reset step styling classes (keep only preset/manual)
                cell.classList.remove('active-cell', 'examine-cell', 'success-cell', 'backtrack-cell');
            }
        }

        // 2. Apply action-specific highlighting
        if (step.action === 'examine') {
            const activeCell = document.getElementById(`cell-${step.row}-${step.col}`);
            if (activeCell) {
                activeCell.classList.add('active-cell', 'examine-cell');
            }
        } else if (step.action === 'backtrack') {
            // Apply red backtracking flash to cleared cells
            if (step.backtracks) {
                step.backtracks.forEach(([r, c]) => {
                    const cell = document.getElementById(`cell-${r}-${c}`);
                    if (cell) cell.classList.add('backtrack-cell');
                });
            }
            // Update status text showing backtrack
            updateStatusBanner('active', `[${activeAgentMode}] Backtracked cell (${step.row + 1}, ${step.col + 1}) due to constraint violation.`);
        } else if (step.action === 'deadend') {
            const cell = document.getElementById(`cell-${step.row}-${step.col}`);
            if (cell) cell.classList.add('backtrack-cell');
            updateStatusBanner('active', `[${activeAgentMode}] Dead end reached at cell (${step.row + 1}, ${step.col + 1}) - pruning state space.`);
        } else if (step.action === 'success') {
            // Highlight all calculated solved cells in emerald
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    const cell = document.getElementById(`cell-${r}-${c}`);
                    if (!cell.classList.contains('preset') && !cell.classList.contains('manual')) {
                        cell.classList.add('success-cell');
                    }
                }
            }
            updateStatusBanner('success', `Solved in browser! [${activeAgentMode}] Popped ${solverMetrics.states_explored} A* nodes in ${solverMetrics.time_ms.toFixed(2)} ms!`);
            
            // Re-enable actions
            disableActionButtons(false);
            lockBoardInputs(false);
        } else if (step.action === 'fail') {
            // Highlight all cells in red error state
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    const cell = document.getElementById(`cell-${r}-${c}`);
                    cell.classList.add('error-cell');
                }
            }
            updateStatusBanner('warning', 'Failed! This Sudoku board has no valid mathematical solution.');
            disableActionButtons(false);
            lockBoardInputs(false);
        }

        // 3. Update dashboard performance metrics
        metricSteps.innerText = `${index + 1} / ${playbackSteps.length}`;
        
        // Update Search Cost f(n) = g(n) + h(n) visualization
        const g = step.g;
        const h = step.h;
        const f = step.f;
        metricF.innerText = `f(n) = ${f}`;
        metricFCalc.innerHTML = `<span style="color:#fb7185">g(n) depth: ${g}</span> + <span style="color:#38bdf8">h(n) empty: ${h}</span>`;

        // Update button states
        updateNavigationButtons();
    }

    function stepForward() {
        pausePlayback();
        if (currentStepIndex < playbackSteps.length - 1) {
            currentStepIndex++;
            renderStep(currentStepIndex);
        }
    }

    function stepBackward() {
        pausePlayback();
        if (currentStepIndex > 0) {
            currentStepIndex--;
            renderStep(currentStepIndex);
        }
    }

    function updateNavigationButtons() {
        if (playbackSteps.length === 0) {
            btnPrev.disabled = true;
            btnNext.disabled = true;
            return;
        }
        btnPrev.disabled = (currentStepIndex <= 0);
        btnNext.disabled = (currentStepIndex >= playbackSteps.length - 1);
    }

    // ==========================================================================
    // 7. UTILITY INTERACTION FUNCTIONS (RESET, CLEAR, BUTTON LOCKS)
    // ==========================================================================
    
    function resetPlaybackState() {
        playbackSteps = [];
        currentStepIndex = -1;
        isPlaying = false;
        if (playbackTimer) {
            clearTimeout(playbackTimer);
            playbackTimer = null;
        }
        
        // Reset buttons
        btnPlay.classList.remove('hidden');
        btnPause.classList.add('hidden');
        updateNavigationButtons();
        
        // Reset metrics
        metricTime.innerText = '-- ms';
        metricStates.innerText = '--';
        metricSteps.innerText = '0 / 0';
        metricF.innerText = 'g(n) + h(n)';
        metricFCalc.innerText = '-- + -- = --';
        
        disableActionButtons(false);
    }

    function clearBoard() {
        pausePlayback();
        resetPlaybackState();
        
        // Clear all input text, presets, manuals, error cells
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.getElementById(`cell-${r}-${c}`);
                cell.value = '';
                cell.className = 'sudoku-cell';
                cell.readOnly = false;
            }
        }
        
        initialPuzzleBoard = Array(9).fill().map(() => Array(9).fill(0));
        updateStatusBanner('info', 'Board cleared! Fill numbers manually or select a preloaded puzzle.');
        validateBoard();
    }

    function lockBoardInputs(lock) {
        const cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach(cell => {
            // Keep preset cells readOnly, toggle others
            if (!cell.classList.contains('preset')) {
                cell.readOnly = lock;
            }
        });
    }

    function disableActionButtons(disabled) {
        btnGenerate.disabled = disabled;
        btnClear.disabled = disabled;
        difficultySelect.disabled = disabled;
    }

    // ==========================================================================
    // 8. EVENT LISTENERS & USER CONTROLS
    // ==========================================================================
    
    // Playback buttons
    btnPlay.addEventListener('click', triggerSolve);
    btnPause.addEventListener('click', pausePlayback);
    btnPrev.addEventListener('click', stepBackward);
    btnNext.addEventListener('click', stepForward);

    // Settings actions
    btnGenerate.addEventListener('click', () => {
        const diff = difficultySelect.value;
        loadPuzzle(diff);
    });
    
    btnClear.addEventListener('click', clearBoard);

    // Speed slider changes
    speedSlider.addEventListener('input', function() {
        playbackSpeed = parseInt(this.value);
        speedValDisplay.innerText = `${playbackSpeed} ms`;
    });

    // TAB SWITCHING LOGIC
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active classes
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hidden'));

            // Add active classes to current selection
            this.classList.add('active');
            const targetTab = this.dataset.tab;
            document.getElementById(targetTab).classList.remove('hidden');
        });
    });

    // ==========================================================================
    // 9. ON PAGE LOAD
    // ==========================================================================
    createBoard();
    loadPuzzle('easy'); // Load standard easy puzzle initially
});
