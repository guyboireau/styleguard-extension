// StyleGuard — Content Script (Analysis Engine)

(() => {
  let enabled = true;
  let settings = { mode: 'auto', rules: {}, terms: '' };
  let highlights = [];

  // --- Init ---
  loadSettings();

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'sg_analyze_page') {
      const result = analyzePage();
      sendResponse(result);
    }
    if (msg.type === 'sg_settings_updated') {
      loadSettings();
    }
    return true;
  });

  async function loadSettings() {
    const data = await chrome.storage.local.get(['sg_enabled', 'sg_mode', 'sg_rules', 'sg_terms']);
    enabled = data.sg_enabled !== false;
    settings.mode = data.sg_mode || 'auto';
    settings.rules = data.sg_rules || {};
    settings.terms = data.sg_terms || '';

    if (enabled && settings.mode === 'auto') {
      observeInputs();
    }
  }

  // --- Analysis Engine ---
  function analyzePage() {
    clearHighlights();
    const text = getPageText();
    if (!text.trim()) return { issues: 0, words: 0, score: 100 };

    const words = text.split(/\s+/).filter(Boolean);
    const issues = [];

    if (settings.rules.tense !== false) {
      issues.push(...checkTenseConsistency(text));
    }
    if (settings.rules.tone !== false) {
      issues.push(...checkToneConsistency(text));
    }
    if (settings.rules.terminology !== false) {
      issues.push(...checkTerminology(text));
    }
    if (settings.rules.punctuation !== false) {
      issues.push(...checkPunctuation(text));
    }
    if (settings.rules.capitalization !== false) {
      issues.push(...checkCapitalization(text));
    }
    if (settings.rules.repetition !== false) {
      issues.push(...checkRepetition(text));
    }

    highlightIssues(issues);

    const score = Math.max(0, Math.round(100 - (issues.length / Math.max(1, words.length)) * 500));

    return {
      issues: issues.length,
      words: words.length,
      score
    };
  }

  // --- Rule: Tense Consistency ---
  function checkTenseConsistency(text) {
    const issues = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 5);
    
    // Count past vs present tense indicators
    const pastPatterns = /\b(was|were|had|did|went|came|said|made|took|gave|found|knew|thought|got|used|worked|called|tried|asked|needed|looked|played|moved|lived|started|turned|showed|heard|wanted|happened)\b/gi;
    const presentPatterns = /\b(is|are|has|does|goes|comes|says|makes|takes|gives|finds|knows|thinks|gets|uses|works|calls|tries|asks|needs|looks|plays|moves|lives|starts|turns|shows|hears|wants|happens)\b/gi;

    const pastCount = (text.match(pastPatterns) || []).length;
    const presentCount = (text.match(presentPatterns) || []).length;
    const dominantTense = pastCount > presentCount ? 'past' : 'present';

    // Find sentences that violate the dominant tense
    const minorityPattern = dominantTense === 'past' ? presentPatterns : pastPatterns;
    const minorityLabel = dominantTense === 'past' ? 'present' : 'past';

    if (pastCount > 3 && presentCount > 3) {
      for (const sentence of sentences) {
        const matches = sentence.match(minorityPattern);
        if (matches && matches.length > 0) {
          const totalVerbs = (sentence.match(pastPatterns) || []).length + (sentence.match(presentPatterns) || []).length;
          if (totalVerbs > 0 && matches.length / totalVerbs > 0.5) {
            issues.push({
              type: 'tense',
              text: sentence.trim().substring(0, 80),
              message: `Tense shift: this sentence uses ${minorityLabel} tense while the text is predominantly ${dominantTense} tense`
            });
          }
        }
      }
    }
    return issues;
  }

  // --- Rule: Tone Consistency ---
  function checkToneConsistency(text) {
    const issues = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 5);

    // Informal markers
    const informalPatterns = /\b(gonna|wanna|gotta|kinda|sorta|dunno|ain't|y'all|lol|omg|btw|tbh|imo|idk|ngl|bruh|dude|stuff|things|like really|pretty much|super|awesome|cool|crap|sucks|freaking)\b/gi;
    // Formal markers
    const formalPatterns = /\b(furthermore|moreover|nevertheless|notwithstanding|henceforth|whereby|thereof|herein|pursuant|consequently|accordingly|thus|hence|therefore|subsequently|aforementioned|shall|ought)\b/gi;

    const informalCount = (text.match(informalPatterns) || []).length;
    const formalCount = (text.match(formalPatterns) || []).length;

    if (informalCount > 0 && formalCount > 0) {
      const dominant = informalCount > formalCount ? 'informal' : 'formal';
      const minorityPat = dominant === 'informal' ? formalPatterns : informalPatterns;
      const label = dominant === 'informal' ? 'formal' : 'informal';

      for (const sentence of sentences) {
        const matches = sentence.match(minorityPat);
        if (matches) {
          issues.push({
            type: 'tone',
            text: matches[0],
            message: `Tone inconsistency: "${matches[0]}" sounds ${label} in an otherwise ${dominant} text`
          });
        }
      }
    }
    return issues;
  }

  // --- Rule: Terminology ---
  function checkTerminology(text) {
    const issues = [];

    // Built-in inconsistency pairs
    const termPairs = [
      ['e-mail', 'email'],
      ['web site', 'website'],
      ['on-line', 'online'],
      ['log-in', 'login'],
      ['set-up', 'setup'],
      ['data base', 'database'],
      ['front-end', 'frontend'],
      ['back-end', 'backend'],
      ['user name', 'username'],
      ['home page', 'homepage'],
      ['drop-down', 'dropdown'],
      ['check-box', 'checkbox'],
      ['pop-up', 'popup'],
      ['sign-up', 'signup'],
      ['sign-in', 'signin'],
      ['OK', 'okay'],
      ['per cent', 'percent'],
      ['grey', 'gray'],
      ['colour', 'color'],
      ['analyse', 'analyze'],
      ['organisation', 'organization'],
      ['centre', 'center'],
      ['licence', 'license'],
    ];

    // Check each pair: if both variants exist, flag inconsistency
    for (const [v1, v2] of termPairs) {
      const re1 = new RegExp('\\b' + escapeRegex(v1) + '\\b', 'gi');
      const re2 = new RegExp('\\b' + escapeRegex(v2) + '\\b', 'gi');
      const m1 = text.match(re1) || [];
      const m2 = text.match(re2) || [];
      if (m1.length > 0 && m2.length > 0) {
        const preferred = m1.length >= m2.length ? v1 : v2;
        const inconsistent = m1.length >= m2.length ? v2 : v1;
        issues.push({
          type: 'terminology',
          text: inconsistent,
          message: `Inconsistent terminology: using both "${v1}" and "${v2}". Prefer "${preferred}" throughout.`
        });
      }
    }

    // Custom terms from settings
    if (settings.terms) {
      const lines = settings.terms.split('\n').filter(Boolean);
      for (const line of lines) {
        const parts = line.split('→').map(s => s.trim());
        if (parts.length === 2) {
          const [wrong, right] = parts;
          const re = new RegExp('\\b' + escapeRegex(wrong) + '\\b', 'gi');
          const matches = text.match(re);
          if (matches) {
            issues.push({
              type: 'terminology',
              text: wrong,
              message: `Custom rule: use "${right}" instead of "${wrong}" (found ${matches.length}×)`
            });
          }
        }
      }
    }
    return issues;
  }

  // --- Rule: Punctuation ---
  function checkPunctuation(text) {
    const issues = [];

    // Oxford comma inconsistency
    const withOxford = (text.match(/,\s*\w+,\s*and\s/gi) || []).length;
    const withoutOxford = (text.match(/,\s*\w+\s+and\s/gi) || []).length;
    if (withOxford > 0 && withoutOxford > 0) {
      issues.push({
        type: 'punctuation',
        text: 'Oxford comma',
        message: `Inconsistent Oxford comma usage: found ${withOxford} with and ${withoutOxford} without`
      });
    }

    // Inconsistent list separators (semicolons vs commas in lists)
    const semicolonLists = (text.match(/;\s*\w+;\s*/g) || []).length;
    const commaLists = (text.match(/,\s*\w+,\s*/g) || []).length;
    if (semicolonLists > 2 && commaLists > 2) {
      issues.push({
        type: 'punctuation',
        text: 'List separators',
        message: 'Inconsistent list separators: mixing semicolons and commas'
      });
    }

    // Straight vs curly quotes
    const straight = (text.match(/["']/g) || []).length;
    const curly = (text.match(/[\u201C\u201D\u2018\u2019]/g) || []).length;
    if (straight > 0 && curly > 0) {
      issues.push({
        type: 'punctuation',
        text: 'Quote marks',
        message: `Inconsistent quote marks: mixing straight (${straight}) and curly (${curly}) quotes`
      });
    }

    // Double spaces
    const doubleSpaces = (text.match(/  +/g) || []).length;
    if (doubleSpaces > 2) {
      issues.push({
        type: 'punctuation',
        text: 'Double spaces',
        message: `Found ${doubleSpaces} instances of double spacing`
      });
    }

    return issues;
  }

  // --- Rule: Capitalization ---
  function checkCapitalization(text) {
    const issues = [];
    
    // Check heading-like lines for inconsistent capitalization
    const lines = text.split('\n').filter(l => l.trim().length > 2 && l.trim().length < 80);
    let titleCase = 0;
    let sentenceCase = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      // Detect "heading-like" content (short, no period)
      if (trimmed.length < 60 && !trimmed.endsWith('.')) {
        const words = trimmed.split(/\s+/);
        if (words.length >= 2 && words.length <= 10) {
          const allCapWords = words.filter(w => w[0] && w[0] === w[0].toUpperCase()).length;
          if (allCapWords === words.length) {
            titleCase++;
          } else if (allCapWords === 1 && words[0][0] === words[0][0].toUpperCase()) {
            sentenceCase++;
          }
        }
      }
    }

    if (titleCase > 1 && sentenceCase > 1) {
      issues.push({
        type: 'capitalization',
        text: 'Heading style',
        message: `Inconsistent heading capitalization: ${titleCase} Title Case vs ${sentenceCase} Sentence case`
      });
    }

    return issues;
  }

  // --- Rule: Repetition ---
  function checkRepetition(text) {
    const issues = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);

    // Word-level repetition (same word used >3x in a paragraph)
    const paragraphs = text.split(/\n\n+/);
    const stopWords = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'and', 'but', 'or', 'nor', 'not', 'so', 'yet', 'both', 'either', 'neither', 'each', 'every', 'all', 'any', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'only', 'own', 'same', 'than', 'too', 'very', 'just', 'because', 'if', 'when', 'that', 'this', 'these', 'those', 'it', 'its', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'they', 'them', 'their', 'him', 'her', 'what', 'which', 'who', 'whom', 'how', 'where', 'there', 'here', 'also', 'then', 'about']);

    for (const para of paragraphs) {
      if (para.trim().length < 50) continue;
      const words = para.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
      const freq = {};
      for (const w of words) {
        if (stopWords.has(w)) continue;
        freq[w] = (freq[w] || 0) + 1;
      }
      for (const [word, count] of Object.entries(freq)) {
        if (count >= 4 && words.length > 20) {
          issues.push({
            type: 'repetition',
            text: word,
            message: `"${word}" appears ${count} times in one paragraph`
          });
        }
      }
    }

    // Consecutive sentence starts
    for (let i = 1; i < sentences.length; i++) {
      const prev = sentences[i - 1].trim().split(/\s+/)[0]?.toLowerCase();
      const curr = sentences[i].trim().split(/\s+/)[0]?.toLowerCase();
      if (prev && curr && prev === curr && prev.length > 2) {
        issues.push({
          type: 'repetition',
          text: curr,
          message: `Consecutive sentences start with "${curr}"`
        });
      }
    }

    return issues;
  }

  // --- Text Extraction ---
  function getPageText() {
    if (settings.mode === 'selection') {
      return window.getSelection()?.toString() || '';
    }

    // For editable elements
    const active = document.activeElement;
    if (active && (active.tagName === 'TEXTAREA' || (active.tagName === 'INPUT' && active.type === 'text'))) {
      return active.value;
    }
    if (active && active.isContentEditable) {
      return active.innerText;
    }

    // Full page text
    const main = document.querySelector('main, article, [role="main"]');
    if (main) {
      return main.innerText;
    }
    return document.body.innerText;
  }

  // --- Highlighting ---
  function highlightIssues(issues) {
    clearHighlights();
    
    for (const issue of issues.slice(0, 50)) { // limit to 50 highlights
      const tooltip = document.createElement('div');
      tooltip.className = 'sg-tooltip';
      tooltip.setAttribute('data-sg', 'true');
      
      const typeColors = {
        tense: '#f59e0b',
        tone: '#8b5cf6',
        terminology: '#ef4444',
        punctuation: '#3b82f6',
        capitalization: '#10b981',
        repetition: '#f97316'
      };
      
      tooltip.style.cssText = `
        position: fixed;
        top: ${8 + highlights.length * 36}px;
        right: 8px;
        background: #18181b;
        border: 1px solid ${typeColors[issue.type] || '#71717a'};
        border-left: 3px solid ${typeColors[issue.type] || '#71717a'};
        border-radius: 6px;
        padding: 6px 10px;
        font-size: 12px;
        color: #e4e4e7;
        z-index: 2147483647;
        max-width: 340px;
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        line-height: 1.4;
      `;
      
      const typeLabel = issue.type.charAt(0).toUpperCase() + issue.type.slice(1);
      tooltip.innerHTML = `<strong style="color:${typeColors[issue.type]}">${escapeHtml(typeLabel)}</strong>: ${escapeHtml(issue.message)}`;
      
      // Close button
      const close = document.createElement('span');
      close.textContent = ' ✕';
      close.style.cssText = 'cursor:pointer;opacity:0.5;margin-left:6px;';
      close.addEventListener('click', () => tooltip.remove());
      tooltip.appendChild(close);
      
      document.body.appendChild(tooltip);
      highlights.push(tooltip);
    }

    // Auto-dismiss after 15 seconds
    setTimeout(clearHighlights, 15000);
  }

  function clearHighlights() {
    for (const el of highlights) {
      el.remove();
    }
    highlights = [];
    document.querySelectorAll('[data-sg="true"]').forEach(el => el.remove());
  }

  // --- Auto Mode: Observe Text Inputs ---
  function observeInputs() {
    let debounceTimer = null;
    const handler = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const active = document.activeElement;
        if (active && (active.tagName === 'TEXTAREA' || active.isContentEditable)) {
          const text = active.value || active.innerText || '';
          if (text.split(/\s+/).length > 20) {
            const result = analyzePage();
            chrome.storage.local.set({ sg_last_stats: result });
          }
        }
      }, 2000);
    };

    document.addEventListener('input', handler, true);
  }

  // --- Helpers ---
  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
})();
