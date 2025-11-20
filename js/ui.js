
class UI {
    constructor(gameManager) {
        this.gameManager = gameManager;
        this.app = document.getElementById('app');
        this.currentScreen = 'start';
        
        this.init();
    }
    
    init() {
        this.createStartScreen();
        this.createGameScreen();
        this.showScreen('start');
    }
    
    createStartScreen() {
        const screen = document.createElement('div');
        screen.className = 'screen start-screen active';
        screen.innerHTML = `
            <h1 class="game-title">Pair 'em Up</h1>
            <div class="author-credit">
                by <a href="https://github.com/your-username" target="_blank">your-username</a>
            </div>
            
            <div class="mode-selection">
                <h2>Select Game Mode</h2>
                <div class="mode-buttons">
                    <button class="mode-btn" data-mode="classic">
                        <span class="mode-name">Classic</span>
                        <span class="mode-desc">Sequential numbers 1-19</span>
                    </button>
                    <button class="mode-btn" data-mode="random">
                        <span class="mode-name">Random</span>
                        <span class="mode-desc">Random placement</span>
                    </button>
                    <button class="mode-btn" data-mode="chaotic">
                        <span class="mode-name">Chaotic</span>
                        <span class="mode-desc">Only numbers 1-9</span>
                    </button>
                </div>
            </div>
            
            <div class="action-buttons">
                <button class="btn continue-btn" style="display: none;">Continue Game</button>
                <button class="btn settings-btn">Settings</button>
                <button class="btn results-btn">Results</button>
            </div>
        `;
        
        this.app.appendChild(screen);
        this.attachStartScreenEvents(screen);
    }
    
    createGameScreen() {
        const screen = document.createElement('div');
        screen.className = 'screen game-screen';
        screen.innerHTML = `
            <div class="game-header">
                <div class="game-info">
                    <div class="mode-info">Mode: <span id="current-mode">Classic</span></div>
                    <div class="score-info">Score: <span id="current-score">0</span>/100</div>
                    <div class="timer-info">Time: <span id="current-timer">00:00</span></div>
                </div>
                
                <div class="game-controls">
                    <button class="btn reset-btn">Reset</button>
                    <button class="btn save-btn">Save Game</button>
                    <button class="btn menu-btn">Main Menu</button>
                </div>
            </div>
            
            <div class="game-grid-container">
                <div class="game-grid" id="game-grid"></div>
            </div>
            
            <div class="assist-tools">
                <div class="assist-group">
                    <button class="assist-btn hints" data-assist="hints">
                        <span class="assist-name">Hints</span>
                        <span class="assist-counter" data-assist="hints">∞</span>
                    </button>
                    <button class="assist-btn revert" data-assist="revert">
                        <span class="assist-name">Revert</span>
                        <span class="assist-counter" data-assist="revert">∞</span>
                    </button>
                </div>
                
                <div class="assist-group">
                    <button class="assist-btn add-numbers" data-assist="addNumbers">
                        <span class="assist-name">Add Numbers</span>
                        <span class="assist-counter" data-assist="addNumbers">10</span>
                    </button>
                    <button class="assist-btn shuffle" data-assist="shuffle">
                        <span class="assist-name">Shuffle</span>
                        <span class="assist-counter" data-assist="shuffle">5</span>
                    </button>
                    <button class="assist-btn eraser" data-assist="eraser">
                        <span class="assist-name">Eraser</span>
                        <span class="assist-counter" data-assist="eraser">5</span>
                    </button>
                </div>
            </div>
        `;
        
        this.app.appendChild(screen);
        this.attachGameScreenEvents(screen);
    }
    
    attachStartScreenEvents(screen) {
        screen.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.gameManager.startGame(mode);
            });
        });
        
        screen.querySelector('.settings-btn').addEventListener('click', () => {
            alert('Settings will be implemented soon!');
        });
        
        screen.querySelector('.results-btn').addEventListener('click', () => {
            alert('Results will be implemented soon!');
        });
    }
    
    attachGameScreenEvents(screen) {
        screen.querySelector('.reset-btn').addEventListener('click', () => {
            this.gameManager.resetGame();
        });
        
        screen.querySelector('.save-btn').addEventListener('click', () => {
            this.gameManager.saveGame();
        });
        
        screen.querySelector('.menu-btn').addEventListener('click', () => {
            this.showScreen('start');
        });
        
        screen.querySelectorAll('.assist-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const assistType = e.currentTarget.dataset.assist;
                alert(assistType + ' assist will be implemented soon!');
            });
        });
    }
    
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = document.querySelector(`.${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
        this.currentScreen = screenName;
    }
    
    updateGameScreen() {
        const game = this.gameManager.game;
        
        
        if (document.getElementById('current-mode')) {
            document.getElementById('current-mode').textContent = 
                game.mode.charAt(0).toUpperCase() + game.mode.slice(1);
        }
        if (document.getElementById('current-score')) {
            document.getElementById('current-score').textContent = game.score;
        }
        if (document.getElementById('current-timer')) {
            document.getElementById('current-timer').textContent = game.getFormattedTime();
        }
        
        this.renderGrid();
    }
    
    renderGrid() {
        const gridElement = document.getElementById('game-grid');
        if (!gridElement) return;
        
        const game = this.gameManager.game;
        gridElement.innerHTML = '';
        
        game.grid.forEach(row => {
            const rowElement = document.createElement('div');
            rowElement.className = 'grid-row';
            
            row.forEach(cell => {
                const cellElement = document.createElement('div');
                cellElement.className = 'grid-cell';
                cellElement.dataset.cellId = cell.id;
                
                if (cell.value !== null) {
                    cellElement.textContent = cell.value;
                    cellElement.classList.add('has-number');
                } else {
                    cellElement.classList.add('empty');
                }
                
                if (game.selectedCells.some(selected => selected.id === cell.id)) {
                    cellElement.classList.add('selected');
                }
                
                cellElement.addEventListener('click', () => {
                    this.handleCellClick(cell.id);
                });
                
                rowElement.appendChild(cellElement);
            });
            
            gridElement.appendChild(rowElement);
        });
    }
    
    handleCellClick(cellId) {
        const result = this.gameManager.game.selectCell(cellId);
        
        if (result) {
            switch (result.type) {
                case 'select':
                case 'deselect':
                    this.updateGameScreen();
                    break;
                case 'valid':
                    this.updateGameScreen();
                    this.showPairAnimation(result.cells, result.points);
                    break;
                case 'invalid':
                    this.showInvalidFeedback();
                    break;
            }
            
            if (result.gameEnd) {
                this.showEndScreen(result.gameEnd);
            }
        }
    }
    
    showPairAnimation(cells, points) {
        console.log(`Matched pair! +${points} points`);
    }
    
    showInvalidFeedback() {
        const grid = document.getElementById('game-grid');
        grid.classList.add('invalid-shake');
        setTimeout(() => {
            grid.classList.remove('invalid-shake');
        }, 500);
    }
    
    showEndScreen(result) {
        const game = this.gameManager.game;
        const message = result === 'win' ? 
            `Congratulations! You won with ${game.score} points!` :
            `Game Over! Final score: ${game.score}`;
        
        alert(message);
        this.showScreen('start');
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4caf50;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            z-index: 1000;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
    
    showContinueButton() {
        const continueBtn = document.querySelector('.continue-btn');
        if (continueBtn) {
            continueBtn.style.display = 'block';
            continueBtn.addEventListener('click', () => {
                this.gameManager.continueGame();
            });
        }
    }
}