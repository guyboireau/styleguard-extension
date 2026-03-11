# ✍️ StyleGuard — Writing Style Consistency Checker

> Catch tone shifts, tense inconsistencies, and terminology mismatches in real-time. Your writing style cop.

![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Problem

Inconsistent writing kills credibility. One paragraph uses "e-mail," the next says "email." You switch between past and present tense. Your blog post starts formal and ends casual. **StyleGuard catches these issues instantly** — on any webpage or text field.

## ✨ Features

### Free Tier
| Feature | Description |
|---------|-------------|
| ⏰ **Tense Consistency** | Detects shifts between past and present tense |
| 🎭 **Tone & Formality** | Flags informal words in formal text (and vice versa) |
| 📖 **Terminology** | Catches "e-mail" vs "email", "web site" vs "website", etc. (23 built-in pairs) |
| ❗ **Punctuation Style** | Oxford comma consistency, quote mark types, double spaces |
| 🔠 **Capitalization** | Title Case vs Sentence case inconsistency detection |
| 🔁 **Word Repetition** | Flags words used 4+ times in one paragraph |
| ✏️ **Custom Rules** | Define your own terminology rules (wrong → right) |
| 🔄 **Auto Mode** | Analyzes text fields in real-time as you type |
| 📄 **Full Page Mode** | Analyze any webpage's content |
| ✂️ **Selection Mode** | Analyze selected text only |
| 🖱️ **Context Menu** | Right-click → "Check style consistency" |

### Pro Tier — €7/month
| Feature | Description |
|---------|-------------|
| 🚫 **Passive Voice** | Detect and suggest active voice alternatives |
| 🧪 **Jargon & Complexity** | Flag overly complex or jargon-heavy sentences |
| 📊 **Export Reports** | Export analysis results as a report |
| 📋 **Custom Style Guides** | Create reusable style guide profiles |

## 📸 Screenshot

```
┌─────────────────────────────────┐
│ ✍️ StyleGuard              [ON] │
│ Real-time writing consistency   │
│                                 │
│ Analysis Mode                   │
│ [🔄 Auto] [✂️ Selection] [📄 Page] │
│                                 │
│ Active Rules                    │
│ ✓ ⏰ Tense consistency          │
│ ✓ 🎭 Tone & formality           │
│ ✓ 📖 Terminology consistency     │
│ ✓ ❗ Punctuation style           │
│ ✓ 🔠 Capitalization patterns     │
│ ✓ 🔁 Word repetition            │
│ 🔒 🚫 Passive voice        PRO  │
│ 🔒 🧪 Jargon & complexity  PRO  │
│                                 │
│ Custom Terminology              │
│ ┌─────────────────────────────┐ │
│ │ e-mail → email              │ │
│ │ web site → website          │ │
│ └─────────────────────────────┘ │
│                                 │
│ Last Analysis                   │
│ ┌──────┐ ┌──────┐ ┌──────┐    │
│ │  7   │ │ 1,240│ │  94% │    │
│ │Issues│ │Words │ │Score │    │
│ └──────┘ └──────┘ └──────┘    │
│                                 │
│ [▶ Analyze Current Page]        │
└─────────────────────────────────┘
```

## 🚀 Installation

### From Chrome Web Store
*(Coming soon)*

### Local Development
```bash
git clone https://github.com/YOUR_USERNAME/styleguard-extension.git
cd styleguard-extension
```
1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `styleguard-extension/` folder

## 🔍 What StyleGuard Detects

### Tense Consistency
Analyzes verb usage across the entire text. If 70%+ of verbs are past tense but a sentence uses present tense, it flags the inconsistency.

### Tone & Formality
Detects informal markers (`gonna`, `kinda`, `lol`, `awesome`) mixed with formal language (`furthermore`, `notwithstanding`, `pursuant`).

### Terminology (23 built-in pairs)
| Variant A | Variant B |
|-----------|-----------|
| e-mail | email |
| web site | website |
| front-end | frontend |
| log-in | login |
| grey | gray |
| colour | color |
| analyse | analyze |
| ... | *(23 pairs total)* |

When both variants appear in the same text, StyleGuard flags the inconsistency and recommends the more frequent one.

### Punctuation
- Oxford comma inconsistency
- Mixed straight and curly quotes
- Double spaces
- Mixed list separators (semicolons vs commas)

### Custom Rules
Define your own rules in the format:
```
wrong term → correct term
```
Example:
```
e-mail → email
web site → website
login → log in
```

## 🏗️ Tech Stack

- **Manifest V3** — Latest Chrome extension API
- **Pure HTML/CSS/JS** — Zero dependencies
- **Content Script** — Runs on any page for real-time analysis
- **ExtensionPay** — Stripe-based subscriptions

## 📁 Project Structure

```
styleguard-extension/
├── manifest.json       # Extension configuration
├── background.js       # Service worker (context menu, ExtPay)
├── content.js          # Analysis engine (runs on pages)
├── content.css         # Minimal page overlay styles
├── popup.html          # Settings & analysis UI
├── popup.css           # Dark theme styles
├── popup.js            # Popup logic
├── ExtPay.js           # ExtensionPay SDK
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 💰 Monetization

| Plan | Price | Features |
|------|-------|----------|
| Free | €0 | 6 rule types, custom terms, auto/selection/page modes |
| Pro | €7/month | Passive voice, jargon detection, export reports, style guides |

### Setup ExtensionPay
1. Create an account at [extensionpay.com](https://extensionpay.com/)
2. Register extension ID: `styleguard`
3. Set your price (€7/month recommended)

## 🔒 Permissions

| Permission | Why |
|------------|-----|
| `activeTab` | Analyze the current page's content |
| `storage` | Save rules, settings, and analysis stats |
| `contextMenus` | Right-click "Check style consistency" |

## 📊 Target Audience

- **Content writers & bloggers** — Maintain consistent voice
- **Technical writers** — Enforce terminology standards
- **Marketing teams** — Brand voice consistency
- **Students & academics** — Academic writing style compliance
- **Non-native English speakers** — Catch subtle inconsistencies

## 🗺️ Roadmap

- [ ] Multi-language support (French, Spanish, German)
- [ ] Google Docs integration
- [ ] Notion integration
- [ ] AI-powered suggestions (Pro)
- [ ] Team shared style guides (Pro)
- [ ] VS Code extension port
- [ ] Firefox & Edge ports

## 📄 License

MIT — Free to use, modify, and distribute.

---

**Built by [Guy Boireau](https://github.com/YOUR_USERNAME)** — Solo developer, indie maker.
