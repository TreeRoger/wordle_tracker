# Wordle Stats Tracker

A browser extension that automatically tracks your Wordle statistics while you play on NYTimes Wordle or Wordle Unlimited.

## Features

- **Automatic Tracking**: Tracks your games automatically as you play
- **Completion Rate**: See your win percentage
- **Streaks**: Track current and maximum win streaks
- **Favorite Letters**: See which letters you use most often
- **Best & Worst Guesses**: Discover your most and least effective starting words
- **Guess Distribution**: Visualize how many guesses it takes you to solve puzzles
- **Recent Games**: View your last 5 games
- **Export Stats**: Download your statistics as JSON

## Installation

### Chrome / Edge / Brave

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `own_wordle` folder
5. The extension is now installed!

### Firefox

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox"
3. Click "Load Temporary Add-on"
4. Navigate to the `own_wordle` folder and select `manifest.json`
5. The extension is now installed!

## Usage

1. Play Wordle on either:
   - [NYTimes Wordle](https://www.nytimes.com/games/wordle/index.html)
   - [Wordle Unlimited](https://wordleunlimited.org/)

2. The extension automatically tracks your games as you play

3. Click the extension icon in your browser toolbar to view your statistics

## Statistics Tracked

- **Games Played**: Total number of games
- **Games Won**: Number of successful games
- **Win Rate**: Percentage of games won
- **Current Streak**: Consecutive wins
- **Max Streak**: Longest win streak
- **Average Guesses**: Average number of guesses for won games
- **Guess Distribution**: Breakdown of guesses per game (1-6)
- **Favorite Letters**: Most frequently used letters
- **Best Guess**: Your most effective starting word
- **Worst Guess**: Your least effective starting word
- **Recent Games**: Last 5 games with results

## Privacy

All statistics are stored locally in your browser. No data is sent to any external servers.

## Troubleshooting

If statistics aren't being tracked:

1. Make sure you're playing on a supported site (NYTimes or Wordle Unlimited)
2. Refresh the Wordle page after installing the extension
3. Check that the extension is enabled in your browser's extension settings
4. Try playing a game and check if it appears in the stats after completion

## Notes

- The extension works best when you complete games (win or lose)
- Statistics are stored locally and persist across browser sessions
- You can reset statistics at any time from the popup
- Export your stats to keep a backup

## Support

If you encounter any issues, check the browser console for error messages.
