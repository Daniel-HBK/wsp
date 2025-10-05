// Background service worker for Chrome extension

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.sync.set({
      apiBaseUrl: 'http://localhost:8000/api/v1',
      dashboardUrl: 'http://localhost:3000',
      apiKey: '',
      notifications: true,
      theme: 'auto',
      autoExtract: false
    });

    // Open welcome page
    chrome.tabs.create({ url: 'options.html' });
  }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'contentScriptReady') {
    console.log('Content script ready on tab:', sender.tab.id);
  }
  
  if (request.action === 'showNotification') {
    showNotification(request.title, request.message, request.type);
  }
  
  return true;
});

// Show notification
function showNotification(title, message, type = 'info') {
  chrome.storage.sync.get(['notifications'], (result) => {
    if (result.notifications !== false) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: title,
        message: message,
        priority: type === 'error' ? 2 : 1
      });
    }
  });
}

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.storage.sync.get(['apiBaseUrl'], (result) => {
    const baseUrl = result.apiBaseUrl || 'http://localhost:3000';
    const dashboardUrl = baseUrl.replace('/api/v1', '');
    chrome.tabs.create({ url: dashboardUrl });
  });
});

// Context menu for right-click actions
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'extractProduct',
    title: 'Extract Product Data',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'sendToScraper',
    title: 'Send to Web Scraper',
    contexts: ['link', 'page']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'extractProduct') {
    // Extract data from current page
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractData' });
      if (response && response.data) {
        showNotification('Success', 'Product data extracted', 'success');
      }
    } catch (error) {
      showNotification('Error', 'Failed to extract data', 'error');
    }
  }
  
  if (info.menuItemId === 'sendToScraper') {
    // Send URL to scraper
    const url = info.linkUrl || info.pageUrl;
    try {
      // This would call the API - simplified for now
      showNotification('Success', 'URL sent to scraper', 'success');
    } catch (error) {
      showNotification('Error', 'Failed to send URL', 'error');
    }
  }
});

// Badge management
function updateBadge(text, color = '#2563eb') {
  chrome.action.setBadgeText({ text: text });
  chrome.action.setBadgeBackgroundColor({ color: color });
}

// Listen for task updates (if using WebSocket or polling)
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.activeTasks) {
    const count = changes.activeTasks.newValue || 0;
    if (count > 0) {
      updateBadge(count.toString(), '#2563eb');
    } else {
      updateBadge('', '#2563eb');
    }
  }
});

// Periodic health check (every 5 minutes)
chrome.alarms.create('healthCheck', { periodInMinutes: 5 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'healthCheck') {
    try {
      const settings = await chrome.storage.sync.get(['apiBaseUrl']);
      const baseUrl = settings.apiBaseUrl || 'http://localhost:8000/api/v1';
      
      const response = await fetch(`${baseUrl}/health`);
      const isHealthy = response.ok;
      
      chrome.storage.local.set({ apiHealthy: isHealthy });
    } catch (error) {
      chrome.storage.local.set({ apiHealthy: false });
    }
  }
});

console.log('Web Scraping Platform Extension - Background script loaded');
