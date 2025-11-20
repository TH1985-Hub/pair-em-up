
class PairEmUp {
    constructor() {
        this.game = new Game();
        this.ui = new UI(this);
        this.storage = new Storage();
        
        this.init();
    }
    
    init() {
        console.log('Pair Em Up initialized!');
        this.ui.showScreen('start');
    }
    
    startGame(mode) {
        console.log('Starting game in mode:', mode);
        this.game.start(mode);
        this.ui.updateGameScreen();
        this.ui.showScreen('game');
    }
    
    continueGame() {
        const savedGame = this.storage.loadGame();
        if (savedGame) {
            this.game.load(savedGame);
            this.ui.updateGameScreen();
            this.ui.showScreen('game');
        }
    }
    
    saveGame() {
        this.storage.saveGame(this.game.getState());
        this.ui.showNotification('Game saved!');
    }
    
    resetGame() {
        if (this.game.mode) {
            this.game.start(this.game.mode);
            this.ui.updateGameScreen();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.gameApp = new PairEmUp();
});