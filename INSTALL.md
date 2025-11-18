# Quick Installation Guide

## Load Extension in Chrome

1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable **"Developer mode"** (toggle switch in top-right corner)
4. Click **"Load unpacked"**
5. Browse to the `dist` folder in this project
6. Click **"Select Folder"**

The extension is now installed!

## Setup GitHub Token

1. Go to any GitHub PR page (e.g., https://github.com/facebook/react/pull/1)
2. Click the **blue floating button** in the bottom-right corner
3. Click the **"Settings"** tab
4. Create a GitHub Personal Access Token:
   - Visit: https://github.com/settings/tokens/new
   - Name: "PR Review Accelerator"
   - Scope: `repo` (full control)
   - Generate and copy the token
5. Paste the token in Settings and click **"Save Token"**

## Usage

Navigate to any GitHub PR page and click the floating blue button to:
- Get smart reviewer suggestions
- View team metrics
- See your personal review stats

## Troubleshooting

**Extension not appearing?**
- Make sure you're on a GitHub PR page (URL must match: github.com/*/pull/*)
- Refresh the page after installation

**No data showing?**
- Ensure you've configured your GitHub token in Settings
- Check that the token has `repo` scope
- Verify you have access to the repository

**Rate limit errors?**
- GitHub API has a limit of 5000 requests/hour for authenticated users
- Wait an hour or use a different token
