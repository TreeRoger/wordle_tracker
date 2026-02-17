// Background service worker for Wordle Stats Tracker

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GAME_COMPLETE') {
        // Game completion is already handled in content script
        // This is here for potential future features
        console.log('Game completed:', message.data);
    }
    return true;
});

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
    console.log('Wordle Stats Tracker installed');
});
