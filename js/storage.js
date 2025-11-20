
class Storage {
    constructor() {
        this.storageKey = 'pairEmUp';
    }

    saveGame(gameState) {
        try {
            const data = {
                ...gameState,
                saveTime: Date.now()
            };
            localStorage.setItem(`${this.storageKey}_game`, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    }

    loadGame() {
        try {
            const data = localStorage.getItem(`${this.storageKey}_game`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load game:', error);
            return null;
        }
    }

    saveSettings(settings) {
        try {
            localStorage.setItem(`${this.storageKey}_settings`, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Failed to save settings:', error);
            return false;
        }
    }

    loadSettings() {
        try {
            const data = localStorage.getItem(`${this.storageKey}_settings`);
            return data ? JSON.parse(data) : { audioEnabled: true, theme: 'light' };
        } catch (error) {
            console.error('Failed to load settings:', error);
            return { audioEnabled: true, theme: 'light' };
        }
    }

    saveResult(result) {
        try {
            const results = this.loadResults();
            results.unshift(result);
            
            const limitedResults = results.slice(0, 5);
            localStorage.setItem(`${this.storageKey}_results`, JSON.stringify(limitedResults));
            return true;
        } catch (error) {
            console.error('Failed to save result:', error);
            return false;
        }
    }

    loadResults() {
        try {
            const data = localStorage.getItem(`${this.storageKey}_results`);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Failed to load results:', error);
            return [];
        }
    }

    clearGame() {
        try {
            localStorage.removeItem(`${this.storageKey}_game`);
            return true;
        } catch (error) {
            console.error('Failed to clear game:', error);
            return false;
        }
    }
}