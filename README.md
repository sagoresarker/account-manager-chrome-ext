# Account Manager - Chrome Extension

A Chrome extension to manage and quickly access credentials for multiple service accounts — AWS, ArgoCD, Datadog, and more.

## Features

- Store credentials (username, password, login URL) for any service
- **Platform tags** — AWS, ArgoCD, Datadog, or custom, each with its own color
- **Environment badges** — Production (red) / Non-Production (blue)
- One-click login URL opening in a new tab
- Copy username or password to clipboard
- Search/filter across all accounts
- Credentials hidden on main view — only visible in Edit mode
- Password masked in Edit mode with show/hide toggle

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select this project folder
5. Pin the extension icon for quick access

## Usage

1. Click the extension icon in your toolbar
2. Click the **+** button or edit a pre-configured account
3. Fill in the account details:
   - **Account Name** — e.g., `example-prod`, `staging-argocd`
   - **Platform** — AWS, ArgoCD, Datadog, or Other
   - **Environment** — Production or Non-Production
   - **User Name** — Your login username or email
   - **Password** — Your password (stored locally, never sent anywhere)
   - **Login URL** — The sign-in page URL
4. Click **Open** to go to the login page, then use copy buttons for credentials

## Security Note

Credentials are stored in Chrome's local storage (`chrome.storage.local`). This is not encrypted — it's equivalent to storing passwords in a text file on your machine. No data is ever sent to any external server.

## File Structure

```
├── manifest.json      # Extension configuration
├── popup.html         # Extension popup UI
├── popup.css          # Styles
├── popup.js           # Logic and account management
├── icons/             # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```
