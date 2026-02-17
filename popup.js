// Popup script for displaying statistics

document.addEventListener('DOMContentLoaded', async () => {
    await loadStats();
    
    document.getElementById('resetStatsBtn').addEventListener('click', resetStats);
    document.getElementById('exportStatsBtn').addEventListener('click', exportStats);
});

async function loadStats() {
    try {
        const result = await chrome.storage.local.get(['wordleStats']);
        const stats = result.wordleStats || getDefaultStats();

        // Update main stats
        document.getElementById('gamesPlayed').textContent = stats.gamesPlayed || 0;
        document.getElementById('gamesWon').textContent = stats.gamesWon || 0;
        document.getElementById('completionRate').textContent = (stats.completionRate || 0) + '%';
        document.getElementById('currentStreak').textContent = stats.streaks?.current || 0;
        document.getElementById('maxStreak').textContent = stats.streaks?.max || 0;
        document.getElementById('avgGuesses').textContent = stats.avgGuesses || '-';

        // Display guess distribution
        displayGuessDistribution(stats);

        // Display letter stats
        displayLetterStats(stats.letterStats || {});

        // Display best/worst guesses
        displayBestWorstGuesses(stats.guessStats || {});

        // Display recent games
        displayRecentGames(stats.games || []);

    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function getDefaultStats() {
    return {
        gamesPlayed: 0,
        gamesWon: 0,
        completionRate: 0,
        games: [],
        letterStats: {},
        guessStats: {},
        streaks: { current: 0, max: 0 },
        avgGuesses: 0
    };
}

function displayGuessDistribution(stats) {
    const container = document.getElementById('guessDistribution');
    container.innerHTML = '';

    // Count guesses per game
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    
    stats.games?.forEach(game => {
        if (game.won && game.guesses >= 1 && game.guesses <= 6) {
            distribution[game.guesses]++;
        }
    });

    const maxCount = Math.max(...Object.values(distribution), 1);

    for (let i = 1; i <= 6; i++) {
        const count = distribution[i];
        const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;

        const bar = document.createElement('div');
        bar.className = 'dist-bar';
        
        const label = document.createElement('div');
        label.className = 'dist-label';
        label.textContent = i;
        
        const fill = document.createElement('div');
        fill.className = 'dist-bar-fill';
        fill.style.width = percentage + '%';
        fill.textContent = count > 0 ? count : '';
        
        bar.appendChild(label);
        bar.appendChild(fill);
        container.appendChild(bar);
    }
}

function displayLetterStats(letterStats) {
    const container = document.getElementById('letterStats');
    container.innerHTML = '';

    // Sort letters by frequency
    const sortedLetters = Object.entries(letterStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10); // Top 10 letters

    if (sortedLetters.length === 0) {
        container.innerHTML = '<div style="color: #999; font-size: 0.85em;">No data yet</div>';
        return;
    }

    sortedLetters.forEach(([letter, count]) => {
        const stat = document.createElement('div');
        stat.className = 'letter-stat';
        
        const letterEl = document.createElement('div');
        letterEl.className = 'letter';
        letterEl.textContent = letter.toUpperCase();
        
        const countEl = document.createElement('div');
        countEl.className = 'count';
        countEl.textContent = count;
        
        stat.appendChild(letterEl);
        stat.appendChild(countEl);
        container.appendChild(stat);
    });
}

function displayBestWorstGuesses(guessStats) {
    if (Object.keys(guessStats).length === 0) {
        document.getElementById('bestGuess').textContent = '-';
        document.getElementById('worstGuess').textContent = '-';
        return;
    }

    // Find best guess (highest win rate with at least 2 uses)
    let bestGuess = null;
    let bestWinRate = 0;

    // Find worst guess (lowest win rate with at least 2 uses)
    let worstGuess = null;
    let worstWinRate = 1;

    Object.entries(guessStats).forEach(([guess, data]) => {
        if (data.count >= 2) {
            const winRate = data.wins / data.count;
            const avgPosition = data.positions.reduce((a, b) => a + b, 0) / data.positions.length;

            // Best: high win rate and low average position
            const bestScore = winRate * (1 / avgPosition);
            if (bestScore > bestWinRate) {
                bestWinRate = bestScore;
                bestGuess = { word: guess, ...data, winRate, avgPosition };
            }

            // Worst: low win rate
            if (winRate < worstWinRate) {
                worstWinRate = winRate;
                worstGuess = { word: guess, ...data, winRate, avgPosition };
            }
        }
    });

    if (bestGuess) {
        document.getElementById('bestGuess').textContent = bestGuess.word.toUpperCase();
        document.getElementById('bestGuessStats').textContent = 
            `${Math.round(bestGuess.winRate * 100)}% win rate, used ${bestGuess.count}x`;
    } else {
        document.getElementById('bestGuess').textContent = '-';
        document.getElementById('bestGuessStats').textContent = '';
    }

    if (worstGuess) {
        document.getElementById('worstGuess').textContent = worstGuess.word.toUpperCase();
        document.getElementById('worstGuessStats').textContent = 
            `${Math.round(worstGuess.winRate * 100)}% win rate, used ${worstGuess.count}x`;
    } else {
        document.getElementById('worstGuess').textContent = '-';
        document.getElementById('worstGuessStats').textContent = '';
    }
}

function displayRecentGames(games) {
    const container = document.getElementById('recentGames');
    container.innerHTML = '';

    if (games.length === 0) {
        container.innerHTML = '<div style="color: #999; font-size: 0.85em; text-align: center; padding: 10px;">No games played yet</div>';
        return;
    }

    // Show last 5 games
    const recentGames = games.slice(-5).reverse();

    recentGames.forEach(game => {
        const gameEl = document.createElement('div');
        gameEl.className = `recent-game ${game.won ? 'won' : 'lost'}`;
        
        const info = document.createElement('div');
        info.className = 'recent-game-info';
        
        const word = document.createElement('div');
        word.className = 'recent-game-word';
        word.textContent = game.targetWord ? game.targetWord.toUpperCase() : 'Unknown';
        
        const meta = document.createElement('div');
        meta.className = 'recent-game-meta';
        const date = new Date(game.date);
        meta.textContent = `${date.toLocaleDateString()} • ${game.guesses} guesses`;
        
        info.appendChild(word);
        info.appendChild(meta);
        
        const result = document.createElement('div');
        result.className = `recent-game-result ${game.won ? 'won' : 'lost'}`;
        result.textContent = game.won ? '✓' : '✗';
        
        gameEl.appendChild(info);
        gameEl.appendChild(result);
        container.appendChild(gameEl);
    });
}

async function resetStats() {
    if (confirm('Are you sure you want to reset all statistics? This cannot be undone.')) {
        await chrome.storage.local.set({ wordleStats: getDefaultStats() });
        await loadStats();
    }
}

async function exportStats() {
    try {
        const result = await chrome.storage.local.get(['wordleStats']);
        const stats = result.wordleStats || getDefaultStats();
        
        const dataStr = JSON.stringify(stats, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `wordle-stats-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error exporting stats:', error);
        alert('Error exporting statistics');
    }
}
