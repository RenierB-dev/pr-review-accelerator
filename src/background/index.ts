// Background service worker for PR Review Accelerator
chrome.runtime.onInstalled.addListener(() => {
  console.log('PR Review Accelerator installed');

  // Initialize default settings
  chrome.storage.sync.get(['githubToken'], (result) => {
    if (!result.githubToken) {
      chrome.storage.sync.set({
        githubToken: '',
        settings: {
          enableAutoSuggest: true,
          showMetrics: true,
          refreshInterval: 300000, // 5 minutes
        }
      });
    }
  });
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_TOKEN') {
    chrome.storage.sync.get(['githubToken'], (result) => {
      sendResponse({ token: result.githubToken });
    });
    return true; // Keep message channel open for async response
  }
});
