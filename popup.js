// StyleGuard — Popup Logic

const extpay = ExtPay('styleguard');

document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  setupListeners();
  await loadLastStats();
});

// --- Settings ---
async function loadSettings() {
  const data = await chrome.storage.local.get(['sg_enabled', 'sg_mode', 'sg_rules', 'sg_terms', 'sg_pro']);
  
  document.getElementById('toggleEnabled').checked = data.sg_enabled !== false;
  
  const mode = data.sg_mode || 'auto';
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  if (data.sg_rules) {
    document.querySelectorAll('[data-rule]').forEach(cb => {
      if (!cb.disabled) {
        cb.checked = data.sg_rules[cb.dataset.rule] !== false;
      }
    });
  }

  if (data.sg_terms) {
    document.getElementById('customTerms').value = data.sg_terms;
  }

  let isPro = false;
  try {
    const user = await extpay.getUser();
    isPro = user.paid;
  } catch (e) {
    isPro = !!data.sg_pro;
  }
  document.getElementById('premiumBanner').classList.toggle('hidden', isPro);
  if (isPro) {
    document.querySelectorAll('.rule-item.premium input').forEach(cb => {
      cb.disabled = false;
    });
    document.querySelectorAll('.rule-item.premium').forEach(el => {
      el.style.opacity = '1';
    });
    document.getElementById('btnExport').disabled = false;
  }
}

async function saveSettings() {
  const rules = {};
  document.querySelectorAll('[data-rule]').forEach(cb => {
    rules[cb.dataset.rule] = cb.checked;
  });

  const mode = document.querySelector('.mode-btn.active')?.dataset.mode || 'auto';
  
  await chrome.storage.local.set({
    sg_enabled: document.getElementById('toggleEnabled').checked,
    sg_mode: mode,
    sg_rules: rules,
    sg_terms: document.getElementById('customTerms').value
  });

  // Notify content script
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'sg_settings_updated' }).catch(() => {});
  }
}

// --- Stats ---
async function loadLastStats() {
  const data = await chrome.storage.local.get('sg_last_stats');
  if (data.sg_last_stats) {
    const s = data.sg_last_stats;
    document.getElementById('issueCount').textContent = s.issues;
    document.getElementById('wordCount').textContent = s.words;
    document.getElementById('scoreValue').textContent = s.score + '%';
  }
}

// --- Analyze ---
async function triggerAnalysis() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'sg_analyze_page' });
    if (response) {
      document.getElementById('issueCount').textContent = response.issues;
      document.getElementById('wordCount').textContent = response.words;
      document.getElementById('scoreValue').textContent = response.score + '%';
      
      await chrome.storage.local.set({ sg_last_stats: response });
    }
  } catch (e) {
    console.warn('Could not analyze page:', e);
  }
}

// --- Listeners ---
function setupListeners() {
  document.getElementById('toggleEnabled').addEventListener('change', saveSettings);

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      saveSettings();
    });
  });

  document.querySelectorAll('[data-rule]').forEach(cb => {
    cb.addEventListener('change', saveSettings);
  });

  document.getElementById('btnSaveTerms').addEventListener('click', async () => {
    await saveSettings();
    const btn = document.getElementById('btnSaveTerms');
    btn.textContent = '✓ Saved!';
    setTimeout(() => { btn.textContent = 'Save Rules'; }, 1500);
  });

  document.getElementById('btnAnalyze').addEventListener('click', triggerAnalysis);

  document.getElementById('btnUpgrade').addEventListener('click', () => {
    extpay.openPaymentPage();
  });
}
