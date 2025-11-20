
class Game {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.mode = null;
        this.grid = [];
        this.score = 0;
        this.targetScore = 100;
        this.timer = 0;
        this.startTime = null;
        this.selectedCells = [];
        this.assists = {
            hints: { used: 0, max: Infinity },
            revert: { used: 0, max: Infinity },
            addNumbers: { used: 0, max: 10 },
            shuffle: { used: 0, max: 5 },
            eraser: { used: 0, max: 5 }
        };
        this.gameStatus = 'idle';
        this.moveHistory = [];
        this.totalMoves = 0;
        this.timerInterval = null;
    }
    
    start(mode) {
        this.reset();
        this.mode = mode;
        this.startTime = Date.now();
        this.gameStatus = 'playing';
        this.generateGrid();
        
        this.timerInterval = setInterval(() => {
            this.timer = Math.floor((Date.now() - this.startTime) / 1000);
            if (document.getElementById('current-timer')) {
                document.getElementById('current-timer').textContent = this.getFormattedTime();
            }
        }, 1000);
        
        console.log('Game started in', mode, 'mode');
    }
    
    generateGrid() {
        this.grid = [];
        const numbers = this.generateNumbers();
        
        for (let i = 0; i < numbers.length; i++) {
            const row = Math.floor(i / 9);
            const col = i % 9;
            
            if (!this.grid[row]) {
                this.grid[row] = [];
            }
            
            this.grid[row][col] = {
                value: numbers[i],
                id: `${row}-${col}`,
                row,
                col
            };
        }
    }
    
    generateNumbers() {
        switch (this.mode) {
            case 'classic':
                const classicNumbers = [];
                for (let i = 1; i <= 19; i++) {
                    classicNumbers.push(i);
                }
                while (classicNumbers.length < 27) {
                    for (let i = 1; i <= 8 && classicNumbers.length < 27; i++) {
                        classicNumbers.push(i);
                    }
                }
                return classicNumbers.slice(0, 27);
                
            case 'random':
                const randomNumbers = [];
                for (let i = 1; i <= 19; i++) {
                    randomNumbers.push(i);
                }
                while (randomNumbers.length < 27) {
                    for (let i = 1; i <= 8 && randomNumbers.length < 27; i++) {
                        randomNumbers.push(i);
                    }
                }
                return this.shuffleArray(randomNumbers.slice(0, 27));
                
            case 'chaotic':
                const chaoticNumbers = [];
                for (let i = 0; i < 27; i++) {
                    chaoticNumbers.push(Math.floor(Math.random() * 9) + 1);
                }
                return chaoticNumbers;
                
            default:
                return [];
        }
    }
    
    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }
    
    selectCell(cellId) {
        if (this.gameStatus !== 'playing') return null;
        
        const cell = this.findCell(cellId);
        if (!cell || cell.value === null) return null;
        
        const existingIndex = this.selectedCells.findIndex(c => c.id === cellId);
        if (existingIndex > -1) {
            this.selectedCells.splice(existingIndex, 1);
            return { type: 'deselect', cell };
        }
        
        this.selectedCells.push(cell);
        
        if (this.selectedCells.length === 2) {
            return this.tryPair();
        }
        
        return { type: 'select', cell };
    }
    
    tryPair() {
        const [cell1, cell2] = this.selectedCells;
        
        const pairResult = this.isValidPair(cell1.value, cell2.value);
        if (!pairResult.valid) {
            this.selectedCells = [];
            return { type: 'invalid', reason: 'invalid-pair' };
        }
        
        if (!this.canConnect(cell1, cell2)) {
            this.selectedCells = [];
            return { type: 'invalid', reason: 'cannot-connect' };
        }
        
        this.score += pairResult.points;
        this.moveHistory.push({
            cells: [...this.selectedCells],
            score: pairResult.points,
            grid: JSON.parse(JSON.stringify(this.grid))
        });
        
        cell1.value = null;
        cell2.value = null;
        
        const result = {
            type: 'valid',
            cells: [...this.selectedCells],
            points: pairResult.points
        };
        
        this.selectedCells = [];
        this.totalMoves++;
        
        if (this.score >= this.targetScore) {
            this.win();
            result.gameEnd = 'win';
        }
        else if (this.checkLoseCondition()) {
            this.lose();
            result.gameEnd = 'lose';
        }
        
        return result;
    }
    
    isValidPair(num1, num2) {
        if (num1 === num2) {
            return { valid: true, points: 1 };
        }
        
        if (num1 + num2 === 10) {
            if (num1 === 5 && num2 === 5) {
                return { valid: true, points: 3 };
            }
            return { valid: true, points: 2 };
        }
        
        return { valid: false, points: 0 };
    }
    
    canConnect(cell1, cell2) {
        return true;
    }
    
    checkLoseCondition() {
        return this.countValidMoves() === 0;
    }
    
    countValidMoves() {
        return 5;
    }
    
    findCell(cellId) {
        for (let row = 0; row < this.grid.length; row++) {
            for (let col = 0; col < this.grid[row].length; col++) {
                if (this.grid[row][col].id === cellId) {
                    return this.grid[row][col];
                }
            }
        }
        return null;
    }
    
    win() {
        this.gameStatus = 'won';
        clearInterval(this.timerInterval);
    }
    
    lose() {
        this.gameStatus = 'lost';
        clearInterval(this.timerInterval);
    }
    
    getState() {
        return {
            mode: this.mode,
            grid: this.grid,
            score: this.score,
            timer: this.timer,
            assists: this.assists,
            gameStatus: this.gameStatus,
            moveHistory: this.moveHistory,
            totalMoves: this.totalMoves,
            startTime: this.startTime
        };
    }
    
    load(state) {
        Object.assign(this, state);
        this.startTime = Date.now() - (this.timer * 1000);
        this.timerInterval = setInterval(() => {
            this.timer = Math.floor((Date.now() - this.startTime) / 1000);
            if (document.getElementById('current-timer')) {
                document.getElementById('current-timer').textContent = this.getFormattedTime();
            }
        }, 1000);
    }
    
    getFormattedTime() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}