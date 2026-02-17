// Wordle Stats Tracker - Content Script
// Monitors Wordle gameplay and tracks statistics

(function() {
    'use strict';

    let gameState = {
        guesses: [],
        currentGuess: '',
        gameComplete: false,
        gameWon: false,
        targetWord: null,
        gameId: null,
        startTime: null
    };

    // Detect which Wordle site we're on
    const isNYTimes = window.location.hostname.includes('nytimes.com');
    const isWordleUnlimited = window.location.hostname.includes('wordleunlimited.org');

    // Initialize game tracking
    function initGameTracking() {
        // Generate unique game ID
        gameState.gameId = Date.now().toString();
        gameState.startTime = Date.now();
        gameState.guesses = [];
        gameState.currentGuess = '';
        gameState.gameComplete = false;
        gameState.gameWon = false;

        if (isNYTimes) {
            setupNYTimesTracking();
        } else if (isWordleUnlimited) {
            setupWordleUnlimitedTracking();
        }
    }

    // Setup tracking for NYTimes Wordle
    function setupNYTimesTracking() {
        // Monitor game board changes
        const observer = new MutationObserver((mutations) => {
            checkGameState();
        });

        // Find the game board
        const gameBoard = document.querySelector('game-app')?.shadowRoot?.querySelector('#board');
        if (gameBoard) {
            observer.observe(gameBoard, { childList: true, subtree: true, attributes: true });
        }

        // Also check periodically
        setInterval(checkGameState, 1000);
    }

    // Setup tracking for Wordle Unlimited
    function setupWordleUnlimitedTracking() {
        // Monitor game board changes
        const observer = new MutationObserver((mutations) => {
            checkGameState();
        });

        const gameBoard = document.querySelector('.game-board') || document.querySelector('#board');
        if (gameBoard) {
            observer.observe(gameBoard, { childList: true, subtree: true, attributes: true });
        }

        // Listen for keyboard input
        document.addEventListener('keydown', handleKeyPress);
        
        setInterval(checkGameState, 1000);
    }

    function handleKeyPress(e) {
        if (e.key === 'Enter' && gameState.currentGuess.length === 5) {
            setTimeout(() => {
                recordGuess(gameState.currentGuess);
                gameState.currentGuess = '';
            }, 500);
        } else if (e.key === 'Backspace') {
            if (gameState.currentGuess.length > 0) {
                gameState.currentGuess = gameState.currentGuess.slice(0, -1);
            }
        } else if (e.key.match(/^[a-zA-Z]$/) && gameState.currentGuess.length < 5) {
            gameState.currentGuess += e.key.toLowerCase();
        }
    }

    function checkGameState() {
        if (isNYTimes) {
            checkNYTimesState();
        } else if (isWordleUnlimited) {
            checkWordleUnlimitedState();
        }
    }

    function checkNYTimesState() {
        try {
            const gameApp = document.querySelector('game-app');
            if (!gameApp) return;

            const shadowRoot = gameApp.shadowRoot;
            if (!shadowRoot) return;

            // Get game state from the app
            const gameStateObj = gameApp.gameState;
            if (gameStateObj) {
                // Extract guesses from board (more reliable)
                const board = shadowRoot.querySelector('#board');
                if (board) {
                    const rows = board.querySelectorAll('game-row');
                    const currentGuesses = [];
                    
                    rows.forEach((row) => {
                        const rowShadow = row.shadowRoot;
                        if (rowShadow) {
                            const tiles = rowShadow.querySelectorAll('game-tile');
                            if (tiles && tiles.length === 5) {
                                const word = Array.from(tiles)
                                    .map(tile => {
                                        const tileShadow = tile.shadowRoot;
                                        if (tileShadow) {
                                            const letter = tileShadow.querySelector('.letter')?.textContent || '';
                                            return letter.toLowerCase();
                                        }
                                        return '';
                                    })
                                    .join('');
                                
                                if (word.length === 5 && word.match(/^[a-z]{5}$/)) {
                                    currentGuesses.push(word);
                                }
                            }
                        }
                    });
                    
                    // Update guesses if we found new ones
                    if (currentGuesses.length > gameState.guesses.length) {
                        gameState.guesses = currentGuesses;
                    }
                }

                // Check if game is complete
                if (gameStateObj.gameStatus !== 'IN_PROGRESS' && !gameState.gameComplete) {
                    gameState.gameComplete = true;
                    gameState.gameWon = gameStateObj.gameStatus === 'WIN';
                    
                    // Get target word
                    if (gameStateObj.solution) {
                        gameState.targetWord = gameStateObj.solution.toLowerCase();
                    }

                    // Ensure we have all guesses
                    if (gameState.guesses.length === 0 && gameStateObj.evaluations) {
                        // Fallback: try to extract from evaluations
                        const board = shadowRoot.querySelector('#board');
                        if (board) {
                            const rows = board.querySelectorAll('game-row');
                            gameState.guesses = [];
                            
                            rows.forEach((row) => {
                                const rowShadow = row.shadowRoot;
                                if (rowShadow) {
                                    const tiles = rowShadow.querySelectorAll('game-tile');
                                    if (tiles && tiles.length === 5) {
                                        const word = Array.from(tiles)
                                            .map(tile => {
                                                const tileShadow = tile.shadowRoot;
                                                if (tileShadow) {
                                                    return (tileShadow.querySelector('.letter')?.textContent || '').toLowerCase();
                                                }
                                                return '';
                                            })
                                            .join('');
                                        
                                        if (word.length === 5 && word.match(/^[a-z]{5}$/)) {
                                            gameState.guesses.push(word);
                                        }
                                    }
                                }
                            });
                        }
                    }

                    if (gameState.guesses.length > 0) {
                        saveGameData();
                    }
                }
            }
        } catch (e) {
            // Silently handle errors - NYTimes structure may vary
        }
    }

    function checkWordleUnlimitedState() {
        try {
            // Extract guesses continuously
            extractGuesses();
            
            // Check for game completion indicators
            const gameBoard = document.querySelector('.game-board') || document.querySelector('#board');
            if (!gameBoard) return;

            // Check if all tiles in a row are correct (game won)
            const rows = gameBoard.querySelectorAll('div[class*="row"], .row, > div');
            let foundComplete = false;

            rows.forEach((row, rowIdx) => {
                const rowTiles = row.querySelectorAll('.tile') || 
                                Array.from(row.children).filter(el => 
                                    el.classList.contains('tile') || 
                                    (el.textContent.trim().length === 1 && el.classList.length > 0)
                                );
                
                if (rowTiles.length === 5) {
                    const allCorrect = Array.from(rowTiles).every(tile => 
                        tile.classList.contains('correct') || 
                        tile.style.backgroundColor === 'rgb(106, 170, 100)' ||
                        getComputedStyle(tile).backgroundColor === 'rgb(106, 170, 100)'
                    );
                    
                    if (allCorrect && !gameState.gameComplete && gameState.guesses.length > 0) {
                        gameState.gameComplete = true;
                        gameState.gameWon = true;
                        foundComplete = true;
                        
                        // Try to get target word from the winning row
                        const winningWord = Array.from(rowTiles)
                            .map(tile => tile.textContent.trim().toLowerCase())
                            .join('');
                        if (winningWord.length === 5) {
                            gameState.targetWord = winningWord;
                        }
                        
                        saveGameData();
                    }
                }
            });

            // Check for game lost (6 guesses, last row filled but not all correct)
            if (!foundComplete && rows.length >= 6 && gameState.guesses.length >= 6) {
                const lastRow = rows[rows.length - 1];
                const lastRowTiles = lastRow.querySelectorAll('.tile') || 
                                    Array.from(lastRow.children).filter(el => 
                                        el.classList.contains('tile') || 
                                        (el.textContent.trim().length === 1 && el.classList.length > 0)
                                    );
                
                if (lastRowTiles.length === 5) {
                    const allCorrect = Array.from(lastRowTiles).every(tile => 
                        tile.classList.contains('correct') ||
                        tile.style.backgroundColor === 'rgb(106, 170, 100)' ||
                        getComputedStyle(tile).backgroundColor === 'rgb(106, 170, 100)'
                    );
                    
                    if (!allCorrect && !gameState.gameComplete) {
                        gameState.gameComplete = true;
                        gameState.gameWon = false;
                        saveGameData();
                    }
                }
            }
        } catch (e) {
            // Silently handle errors
        }
    }

    function extractGuesses() {
        const gameBoard = document.querySelector('.game-board') || document.querySelector('#board');
        if (!gameBoard) return;

        const rows = gameBoard.querySelectorAll('div[class*="row"], .row, > div');
        const newGuesses = [];

        rows.forEach((row) => {
            const tiles = row.querySelectorAll('.tile') || 
                         Array.from(row.children).filter(el => {
                             const text = el.textContent.trim();
                             return el.classList.contains('tile') || 
                                    (text.length === 1 && text.match(/[a-z]/i) && el.classList.length > 0);
                         });
            
            if (tiles.length === 5) {
                const word = Array.from(tiles)
                    .map(tile => {
                        const letter = tile.textContent.trim().toLowerCase();
                        return letter.match(/[a-z]/) ? letter : '';
                    })
                    .join('');
                
                if (word.length === 5 && word.match(/^[a-z]{5}$/)) {
                    newGuesses.push(word);
                }
            }
        });

        // Update guesses if we found new ones
        if (newGuesses.length > gameState.guesses.length) {
            gameState.guesses = newGuesses;
        }
    }

    function recordGuess(guess) {
        if (guess.length === 5 && guess.match(/^[a-z]{5}$/)) {
            if (!gameState.guesses.includes(guess)) {
                gameState.guesses.push(guess);
            }
        }
    }

    async function saveGameData() {
        if (gameState.guesses.length === 0) return;

        try {
            // Get current stats
            const result = await chrome.storage.local.get(['wordleStats']);
            const stats = result.wordleStats || {
                gamesPlayed: 0,
                gamesWon: 0,
                games: [],
                letterStats: {},
                guessStats: {},
                streaks: { current: 0, max: 0 },
                lastGameDate: null
            };

            // Update stats
            stats.gamesPlayed++;
            if (gameState.gameWon) {
                stats.gamesWon++;
            }

            // Calculate completion rate
            stats.completionRate = stats.gamesPlayed > 0 
                ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) 
                : 0;

            // Track letter usage
            gameState.guesses.forEach(guess => {
                const letters = guess.split('');
                letters.forEach(letter => {
                    stats.letterStats[letter] = (stats.letterStats[letter] || 0) + 1;
                });
            });

            // Track guess performance
            gameState.guesses.forEach((guess, idx) => {
                if (!stats.guessStats[guess]) {
                    stats.guessStats[guess] = {
                        count: 0,
                        positions: [],
                        wins: 0
                    };
                }
                stats.guessStats[guess].count++;
                stats.guessStats[guess].positions.push(idx + 1);
                if (gameState.gameWon && idx === gameState.guesses.length - 1) {
                    stats.guessStats[guess].wins++;
                }
            });

            // Update streaks
            const today = new Date().toDateString();
            if (stats.lastGameDate !== today) {
                if (gameState.gameWon) {
                    stats.streaks.current = (stats.lastGameDate === new Date(Date.now() - 86400000).toDateString()) 
                        ? stats.streaks.current + 1 
                        : 1;
                    if (stats.streaks.current > stats.streaks.max) {
                        stats.streaks.max = stats.streaks.current;
                    }
                } else {
                    stats.streaks.current = 0;
                }
                stats.lastGameDate = today;
            }

            // Save game record
            const gameRecord = {
                id: gameState.gameId,
                date: new Date().toISOString(),
                won: gameState.gameWon,
                guesses: gameState.guesses.length,
                words: gameState.guesses,
                targetWord: gameState.targetWord,
                duration: Date.now() - gameState.startTime
            };

            stats.games.push(gameRecord);
            
            // Keep only last 100 games
            if (stats.games.length > 100) {
                stats.games = stats.games.slice(-100);
            }

            // Calculate average guesses
            const wonGames = stats.games.filter(g => g.won);
            stats.avgGuesses = wonGames.length > 0
                ? (wonGames.reduce((sum, g) => sum + g.guesses, 0) / wonGames.length).toFixed(2)
                : 0;

            // Save to storage
            await chrome.storage.local.set({ wordleStats: stats });

            // Notify background script
            chrome.runtime.sendMessage({
                type: 'GAME_COMPLETE',
                data: gameRecord
            });

        } catch (error) {
            console.error('Error saving game data:', error);
        }
    }

    // Initialize when page loads
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGameTracking);
    } else {
        initGameTracking();
    }

    // Reinitialize if navigating within SPA
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            setTimeout(initGameTracking, 1000);
        }
    }).observe(document, { subtree: true, childList: true });

})();
