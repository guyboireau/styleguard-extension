// StyleGuard — Background Service Worker
import ExtPay from './ExtPay.js';

const extpay = ExtPay('styleguard');
extpay.startBackground();

// Context menu: analyze selected text
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'sg-analyze-selection',
    title: 'Check style consistency',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'sg-analyze-selection' && tab?.id) {
    // Set mode to selection temporarily and trigger analysis
    await chrome.storage.local.set({ sg_mode: 'selection' });
    chrome.tabs.sendMessage(tab.id, { type: 'sg_analyze_page' }).catch(() => {});
  }
});
