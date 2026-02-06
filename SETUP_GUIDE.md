# Prompt Cache Extension - Setup & Installation Guide

## Quick Start (5 Minutes)

### Step 1: Load the Extension in Chrome
1. Open Chrome and go to **`chrome://extensions/`**
2. Enable **"Developer mode"** (toggle in the top right corner)
3. Click **"Load unpacked"**
4. Navigate to and select the **`prompt-cache-extension`** folder
5. The extension should now appear in your toolbar!

### Step 2: Test It Out
1. Click the Prompt Cache icon in your Chrome toolbar
2. Enter this test prompt:
   ```
   You are an expert [USER_PROMPT: "Programming language"] programmer.
   Debug this code: [USER_PROMPT: "Code snippet"]
   ```
3. Click "Add Prompt"
4. Click on the prompt you just added
5. Fill in the fields and click "Copy Completed Prompt"
6. Paste it somewhere to verify it worked!

## Project Architecture Overview

### Two Main Views

**List View** (Default)
- Shows all your saved prompts
- Input area to create new prompts
- Click any prompt to fill it out

**Form View** (When you click a prompt)
- Displays input fields for each placeholder
- Pre-filled with the prompt template preview
- Copy button to copy the completed prompt

### How Placeholders Work

Use this exact syntax to create placeholders:
```
[USER_PROMPT: "Your Label Here"]
```

When you click the prompt, the extension automatically:
1. Finds all `[USER_PROMPT: "label"]` patterns
2. Creates input fields for each one
3. Lets you fill them in
4. Replaces them with your input when you copy

### Storage & Data

All prompts are saved in **Chrome's local storage** using:
```javascript
chrome.storage.local
```

This means:
- Your prompts persist between browser sessions
- No data is sent anywhere (it's all local)
- Data is encrypted by Chrome
- Clear browser data will delete your prompts

## File Structure Explained

```
prompt-cache-extension/
├── manifest.json          ← Tells Chrome what this is
├── package.json           ← Project metadata
├── tsconfig.json          ← TypeScript config (not actively used)
│
├── src/
│   ├── popup/
│   │   ├── popup.html     ← The UI (HTML structure)
│   │   ├── popup.js       ← The logic (JavaScript functionality)
│   │   └── popup.css      ← The styling (modern gradient design)
│   │
│   ├── types/
│   │   └── index.ts       ← TypeScript type definitions
│   │
│   ├── background/        ← For future background processing
│   │   └── background.js
│   │
│   └── content/           ← For future webpage integration
│       └── content.js
│
├── public/
│   └── icons/             ← Extension icons (16px, 48px, 128px)
│
└── README.md              ← Full documentation
```

## Core Functionality

### popup.js Main Functions

| Function | Purpose |
|----------|---------|
| `addPrompt()` | Saves a new prompt template to storage |
| `loadPrompts()` | Loads and displays all saved prompts |
| `showFormView(prompt)` | Extracts placeholders and creates form |
| `copyCompletedPrompt()` | Replaces placeholders and copies to clipboard |
| `deletePrompt(id)` | Removes a prompt from storage |

### Placeholder Extraction

Uses regex to find all placeholders:
```javascript
const PLACEHOLDER_REGEX = /\[USER_PROMPT:\s*"([^"]+)"\]/g;
```

This regex:
- Finds `[USER_PROMPT: "anything"]`
- Extracts the "anything" part as the label
- Handles extra spaces around the colon
- Matches globally (finds all occurrences)

### Prompt Replacement Logic

When copying:
1. Takes the original template
2. For each filled input field
3. Creates a regex for that specific placeholder
4. Replaces all occurrences with the user's input
5. Copies the result to clipboard

## Example Use Cases

### 1. Code Review Prompt
```
Review this [USER_PROMPT: "programming language"] code for bugs and performance issues:

Code:
[USER_PROMPT: "Code to review"]

Focus on: [USER_PROMPT: "Specific areas to check"]
```

### 2. Content Writing
```
Write a [USER_PROMPT: "Content type"] about [USER_PROMPT: "Topic"] 
in the style of [USER_PROMPT: "Style/Tone"].
Target audience: [USER_PROMPT: "Audience"]
```

### 3. Bug Fixing
```
You are an expert [USER_PROMPT: "Programming language"] debugger.
Here's the error:
[USER_PROMPT: "Error message"]

Stack trace:
[USER_PROMPT: "Stack trace"]

Suggest the 3 most likely causes and how to fix them.
```

## Permissions Explained

The extension only needs:
- **`storage`** - To save your prompts to Chrome storage

That's it! No internet access, no other permissions needed.

## Troubleshooting

### Extension won't load
- Make sure you're selecting the `prompt-cache-extension` folder
- Check that `manifest.json` is in the root of that folder
- Try right-clicking the extension and clicking "Reload"

### Prompts disappear when I close Chrome
- This shouldn't happen - they should persist
- Try checking `chrome://extensions/` to see if the extension is still enabled
- You may have cleared browser data - this deletes extension storage

### Form doesn't show when I click a prompt
- Check that your placeholders exactly match: `[USER_PROMPT: "label"]`
- The quotes are required
- Extra spaces are OK: `[USER_PROMPT:   "label"]` works

### Copy button doesn't work
- Try refreshing the popup (close and reopen it)
- Check browser permissions - make sure the extension has permission to access clipboard
- Look at browser console for error messages (F12 → Console)

## Next Steps

You can extend this extension with:
- **Categories** - Organize prompts by type
- **Search** - Find prompts quickly
- **Import/Export** - Backup your prompts
- **Context Menu** - Use prompts from any webpage
- **Cloud Sync** - Sync prompts across devices
- **Keyboard Shortcuts** - Quick access to favorite prompts

## Need Help?

1. Check the [README.md](prompt-cache-extension/README.md) for more details
2. Review the code comments in [popup.js](prompt-cache-extension/src/popup/popup.js)
3. Check Chrome's extension API docs: https://developer.chrome.com/docs/extensions/
